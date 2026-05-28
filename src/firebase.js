import { initializeApp } from "firebase/app";
import { 
  getAuth, 
  signInWithEmailAndPassword, 
  createUserWithEmailAndPassword, 
  signOut, 
  onAuthStateChanged 
} from "firebase/auth";
import { 
  getFirestore, 
  collection, 
  addDoc, 
  updateDoc, 
  deleteDoc, 
  doc, 
  query, 
  where, 
  onSnapshot, 
  serverTimestamp 
} from "firebase/firestore";

const firebaseConfig = {
  apiKey: import.meta.env.VITE_FIREBASE_API_KEY,
  authDomain: import.meta.env.VITE_FIREBASE_AUTH_DOMAIN,
  projectId: import.meta.env.VITE_FIREBASE_PROJECT_ID,
  storageBucket: import.meta.env.VITE_FIREBASE_STORAGE_BUCKET,
  messagingSenderId: import.meta.env.VITE_FIREBASE_MESSAGING_SENDER_ID,
  appId: import.meta.env.VITE_FIREBASE_APP_ID
};

const isFirebaseConfigured = !!(
  firebaseConfig.apiKey && 
  firebaseConfig.apiKey !== "your-api-key"
);

let app, auth, db;
let isMockMode = true;

if (isFirebaseConfigured) {
  try {
    app = initializeApp(firebaseConfig);
    auth = getAuth(app);
    db = getFirestore(app);
    isMockMode = false;
    console.log("Firebase initialized successfully.");
  } catch (error) {
    console.error("Firebase initialization failed, falling back to mock mode:", error);
  }
} else {
  console.log("Firebase API key missing or default. Running in localStorage mock mode.");
}

// --- MOCK DATABASE IMPLEMENTATION (LOCALSTORAGE) ---
const mockAuthListeners = new Set();
const mockTodoListeners = new Set();

const getMockUsers = () => JSON.parse(localStorage.getItem("todo_mock_users") || "[]");
const saveMockUsers = (users) => localStorage.setItem("todo_mock_users", JSON.stringify(users));

const getMockTasks = () => JSON.parse(localStorage.getItem("todo_mock_tasks") || "[]");
const saveMockTasks = (tasks) => localStorage.setItem("todo_mock_tasks", JSON.stringify(tasks));

const getSessionUser = () => JSON.parse(localStorage.getItem("todo_mock_session") || "null");
const saveSessionUser = (user) => {
  if (user) {
    localStorage.setItem("todo_mock_session", JSON.stringify(user));
  } else {
    localStorage.removeItem("todo_mock_session");
  }
  mockAuthListeners.forEach(listener => listener(user));
};

// --- AUTH SERVICE ---
export const authService = {
  signUp: async (email, password) => {
    if (!isMockMode) {
      const cred = await createUserWithEmailAndPassword(auth, email, password);
      return cred.user;
    }
    
    const users = getMockUsers();
    if (users.some(u => u.email === email)) {
      throw new Error("auth/email-already-in-use");
    }
    const newUser = { uid: "mock-uid-" + Math.random().toString(36).substr(2, 9), email };
    users.push({ ...newUser, password });
    saveMockUsers(users);
    saveSessionUser(newUser);
    return newUser;
  },

  login: async (email, password) => {
    if (!isMockMode) {
      const cred = await signInWithEmailAndPassword(auth, email, password);
      return cred.user;
    }

    const users = getMockUsers();
    const user = users.find(u => u.email === email && u.password === password);
    if (!user) {
      throw new Error("auth/invalid-credential");
    }
    const sessionUser = { uid: user.uid, email: user.email };
    saveSessionUser(sessionUser);
    return sessionUser;
  },

  logout: async () => {
    if (!isMockMode) {
      await signOut(auth);
      return;
    }
    saveSessionUser(null);
  },

  onAuthChange: (callback) => {
    if (!isMockMode) {
      return onAuthStateChanged(auth, callback);
    }
    mockAuthListeners.add(callback);
    // Trigger immediately with current state
    callback(getSessionUser());
    return () => {
      mockAuthListeners.delete(callback);
    };
  }
};

// --- TODO SERVICE ---
export const todoService = {
  addTask: async (userId, taskData) => {
    const docData = {
      userId,
      title: taskData.title,
      status: taskData.status || "active",
      priority: taskData.priority || "medium",
      dueDate: taskData.dueDate || "",
      tags: taskData.tags || [],
      subTasks: taskData.subTasks || []
    };

    if (!isMockMode) {
      const docRef = await addDoc(collection(db, "tasks"), {
        ...docData,
        createdAt: serverTimestamp()
      });
      return docRef.id;
    }

    const tasks = getMockTasks();
    const newTask = {
      id: "mock-task-" + Math.random().toString(36).substr(2, 9),
      ...docData,
      createdAt: new Date().toISOString()
    };
    tasks.push(newTask);
    saveMockTasks(tasks);
    
    // Notify local subscribers
    mockTodoListeners.forEach(listener => {
      if (listener.userId === userId) {
        listener.callback(tasks.filter(t => t.userId === userId));
      }
    });
    return newTask.id;
  },

  updateTask: async (userId, taskId, updateData) => {
    if (!isMockMode) {
      const docRef = doc(db, "tasks", taskId);
      await updateDoc(docRef, updateData);
      return;
    }

    const tasks = getMockTasks();
    const idx = tasks.findIndex(t => t.id === taskId);
    if (idx !== -1) {
      tasks[idx] = { ...tasks[idx], ...updateData };
      saveMockTasks(tasks);
      mockTodoListeners.forEach(listener => {
        if (listener.userId === userId) {
          listener.callback(tasks.filter(t => t.userId === userId));
        }
      });
    }
  },

  deleteTask: async (userId, taskId) => {
    if (!isMockMode) {
      const docRef = doc(db, "tasks", taskId);
      await deleteDoc(docRef);
      return;
    }

    let tasks = getMockTasks();
    tasks = tasks.filter(t => t.id !== taskId);
    saveMockTasks(tasks);
    mockTodoListeners.forEach(listener => {
      if (listener.userId === userId) {
        listener.callback(tasks.filter(t => t.userId === userId));
      }
    });
  },

  subscribeTasks: (userId, callback) => {
    if (!isMockMode) {
      const q = query(
        collection(db, "tasks"),
        where("userId", "==", userId)
      );
      return onSnapshot(q, (snapshot) => {
        const tasks = snapshot.docs.map(doc => ({
          id: doc.id,
          ...doc.data(),
          createdAt: doc.data().createdAt?.toDate?.()?.toISOString() || new Date().toISOString()
        }));
        callback(tasks);
      });
    }

    const listenerObj = { userId, callback };
    mockTodoListeners.add(listenerObj);
    
    // Trigger immediately with filtered current tasks
    const userTasks = getMockTasks().filter(t => t.userId === userId);
    callback(userTasks);

    return () => {
      mockTodoListeners.delete(listenerObj);
    };
  }
};

export { isMockMode };
