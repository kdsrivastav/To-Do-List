import React, { createContext, useContext, useState, useEffect } from "react";
import { todoService } from "../firebase";
import { useAuth } from "./AuthContext";

const TodoContext = createContext();

export const TodoProvider = ({ children }) => {
  const { user } = useAuth();
  const [tasks, setTasks] = useState([]);
  const [loading, setLoading] = useState(true);

  // Filters and Sorting States
  const [statusFilter, setStatusFilter] = useState("all");
  const [selectedTags, setSelectedTags] = useState([]);
  const [sortBy, setSortBy] = useState("priorityDesc");
  const [searchQuery, setSearchQuery] = useState("");

  useEffect(() => {
    if (!user) {
      setTasks([]);
      setLoading(false);
      return;
    }

    setLoading(true);
    const unsubscribe = todoService.subscribeTasks(user.uid, (fetchedTasks) => {
      setTasks(fetchedTasks);
      setLoading(false);
    });

    return unsubscribe;
  }, [user]);

  // CRUD Wrapper Operations
  const addTask = async (taskData) => {
    if (!user) return;
    return await todoService.addTask(user.uid, taskData);
  };

  const updateTask = async (taskId, updateData) => {
    if (!user) return;
    return await todoService.updateTask(user.uid, taskId, updateData);
  };

  const deleteTask = async (taskId) => {
    if (!user) return;
    return await todoService.deleteTask(user.uid, taskId);
  };

  // Subtask Helpers
  const toggleSubTask = async (taskId, subTaskId) => {
    const task = tasks.find(t => t.id === taskId);
    if (!task) return;
    const updatedSubTasks = task.subTasks.map(st => 
      st.id === subTaskId ? { ...st, isCompleted: !st.isCompleted } : st
    );
    // If all subtasks are updated, or to update task status automatically, we can do it, but simple inline change is enough
    await updateTask(taskId, { subTasks: updatedSubTasks });
  };

  const addSubTask = async (taskId, title) => {
    const task = tasks.find(t => t.id === taskId);
    if (!task) return;
    const newSub = {
      id: "sub-" + Math.random().toString(36).substr(2, 9),
      title,
      isCompleted: false
    };
    await updateTask(taskId, { subTasks: [...(task.subTasks || []), newSub] });
  };

  const deleteSubTask = async (taskId, subTaskId) => {
    const task = tasks.find(t => t.id === taskId);
    if (!task) return;
    const updatedSubTasks = task.subTasks.filter(st => st.id !== subTaskId);
    await updateTask(taskId, { subTasks: updatedSubTasks });
  };

  // Get all unique tags across all tasks
  const allTags = React.useMemo(() => {
    const tagsSet = new Set();
    tasks.forEach(task => {
      if (Array.isArray(task.tags)) {
        task.tags.forEach(tag => {
          if (tag) tagsSet.add(tag.toLowerCase().trim());
        });
      }
    });
    return Array.from(tagsSet).sort();
  }, [tasks]);

  // Toggle selection of a tag for filtering
  const toggleTagFilter = (tag) => {
    const normalizedTag = tag.toLowerCase().trim();
    setSelectedTags(prev => 
      prev.includes(normalizedTag)
        ? prev.filter(t => t !== normalizedTag)
        : [...prev, normalizedTag]
    );
  };

  const clearTagFilters = () => setSelectedTags([]);

  // Process filters and sorting
  const processedTasks = React.useMemo(() => {
    let result = [...tasks];

    // 1. Search Query Filter
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase();
      result = result.filter(task => 
        task.title.toLowerCase().includes(q)
      );
    }

    // 2. Status Filter
    if (statusFilter !== "all") {
      result = result.filter(task => task.status === statusFilter);
    }

    // 3. Tags Filter (OR logic: match tasks that have at least one selected tag)
    if (selectedTags.length > 0) {
      result = result.filter(task => 
        Array.isArray(task.tags) && 
        task.tags.some(t => selectedTags.includes(t.toLowerCase().trim()))
      );
    }

    // 4. Sorting
    const priorityWeights = { high: 3, medium: 2, low: 1 };
    
    result.sort((a, b) => {
      if (sortBy === "dueDateAsc") {
        if (!a.dueDate) return 1;
        if (!b.dueDate) return -1;
        return a.dueDate.localeCompare(b.dueDate);
      }
      if (sortBy === "dueDateDesc") {
        if (!a.dueDate) return 1;
        if (!b.dueDate) return -1;
        return b.dueDate.localeCompare(a.dueDate);
      }
      if (sortBy === "priorityDesc") {
        const wA = priorityWeights[a.priority] || 0;
        const wB = priorityWeights[b.priority] || 0;
        if (wA !== wB) return wB - wA;
        return (a.dueDate || "9999-12-31").localeCompare(b.dueDate || "9999-12-31");
      }
      if (sortBy === "priorityAsc") {
        const wA = priorityWeights[a.priority] || 0;
        const wB = priorityWeights[b.priority] || 0;
        if (wA !== wB) return wA - wB;
        return (a.dueDate || "9999-12-31").localeCompare(b.dueDate || "9999-12-31");
      }
      return 0;
    });

    return result;
  }, [tasks, searchQuery, statusFilter, selectedTags, sortBy]);

  return (
    <TodoContext.Provider value={{
      tasks: processedTasks,
      rawTasks: tasks,
      loading,
      statusFilter,
      setStatusFilter,
      selectedTags,
      toggleTagFilter,
      clearTagFilters,
      sortBy,
      setSortBy,
      searchQuery,
      setSearchQuery,
      allTags,
      addTask,
      updateTask,
      deleteTask,
      toggleSubTask,
      addSubTask,
      deleteSubTask
    }}>
      {children}
    </TodoContext.Provider>
  );
};

export const useTodo = () => useContext(TodoContext);
