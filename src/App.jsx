import React from "react";
import { useAuth } from "./context/AuthContext";
import Auth from "./components/Auth";
import TodoApp from "./components/TodoApp";

export default function App() {
  const { user, loading } = useAuth();

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-950 text-white">
        <div className="h-8 w-8 border-4 border-indigo-500 border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  return user ? <TodoApp /> : <Auth />;
}
