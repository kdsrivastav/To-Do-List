import React, { createContext, useContext, useState, useEffect } from "react";
import { authService } from "../firebase";

const AuthContext = createContext();

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const unsubscribe = authService.onAuthChange((currentUser) => {
      setUser(currentUser);
      setLoading(false);
    });
    return unsubscribe;
  }, []);

  const signUp = (email, password) => authService.signUp(email, password);
  const login = (email, password) => authService.login(email, password);
  const logout = () => authService.logout();

  return (
    <AuthContext.Provider value={{ user, loading, signUp, login, logout }}>
      {!loading && children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => useContext(AuthContext);
