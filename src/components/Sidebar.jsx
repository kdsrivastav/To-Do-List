import React from "react";
import { useAuth } from "../context/AuthContext";
import { useTodo } from "../context/TodoContext";
import { useTheme } from "../context/ThemeContext";
import { 
  LogOut, Sun, Moon, Hash, CheckSquare, 
  ListTodo, TrendingUp, User, X, ChevronLeft, ChevronRight 
} from "lucide-react";

export default function Sidebar({ isOpen, toggleSidebar }) {
  const { user, logout } = useAuth();
  const { theme, toggleTheme } = useTheme();
  const { 
    rawTasks, 
    allTags, 
    selectedTags, 
    toggleTagFilter, 
    clearTagFilters 
  } = useTodo();

  // Statistics calculation
  const totalCount = rawTasks.length;
  const completedCount = rawTasks.filter(t => t.status === "completed").length;
  const activeCount = totalCount - completedCount;
  const completionPercentage = totalCount > 0 ? Math.round((completedCount / totalCount) * 100) : 0;

  return (
    <>
      {/* Mobile Backdrop Overlay */}
      {isOpen && (
        <div 
          className="fixed inset-0 z-40 bg-slate-950/40 backdrop-blur-sm lg:hidden transition-all duration-300"
          onClick={toggleSidebar}
        />
      )}

      <aside 
        className={`fixed top-0 bottom-0 left-0 z-40 flex flex-col w-64 border-r border-slate-200 dark:border-slate-800 bg-white/70 dark:bg-slate-900/70 backdrop-blur-xl transition-transform duration-300 lg:translate-x-0 ${
          isOpen ? "translate-x-0" : "-translate-x-full"
        }`}
      >
        {/* Sidebar Header */}
        <div className="flex items-center justify-between p-4 border-b border-slate-200 dark:border-slate-800">
          <div className="flex items-center gap-2">
            <div className="p-1.5 rounded-lg bg-indigo-600 text-white shadow-md shadow-indigo-600/20">
              <CheckSquare className="h-5 w-5" />
            </div>
            <span className="font-bold text-lg text-slate-800 dark:text-white tracking-tight">Antigravity Task</span>
          </div>
          <button 
            onClick={toggleSidebar}
            className="p-1 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-500 lg:hidden"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* User Stats/Progress */}
        <div className="p-4 border-b border-slate-200 dark:border-slate-800">
          <div className="flex items-center gap-2 mb-3">
            <TrendingUp className="h-4 w-4 text-indigo-500" />
            <span className="text-xs font-semibold uppercase tracking-wider text-slate-400">Weekly Progress</span>
          </div>
          <div className="space-y-2">
            <div className="flex justify-between items-end">
              <span className="text-sm font-medium text-slate-600 dark:text-slate-300">Completion</span>
              <span className="text-sm font-bold text-slate-800 dark:text-white">{completionPercentage}%</span>
            </div>
            <div className="w-full bg-slate-200 dark:bg-slate-800 h-2 rounded-full overflow-hidden">
              <div 
                className="bg-indigo-600 h-full rounded-full transition-all duration-500 ease-out"
                style={{ width: `${completionPercentage}%` }}
              />
            </div>
            <div className="flex justify-between text-xs text-slate-500 pt-1">
              <span>{activeCount} active</span>
              <span>{completedCount} done</span>
            </div>
          </div>
        </div>

        {/* Tag Filters Section */}
        <div className="flex-1 overflow-y-auto p-4 space-y-4">
          <div>
            <div className="flex items-center justify-between mb-3">
              <span className="text-xs font-semibold uppercase tracking-wider text-slate-400">Filter By Tags</span>
              {selectedTags.length > 0 && (
                <button 
                  onClick={clearTagFilters}
                  className="text-xs text-indigo-500 hover:text-indigo-400 transition-colors"
                >
                  Clear All
                </button>
              )}
            </div>

            {allTags.length === 0 ? (
              <p className="text-xs text-slate-400 italic">No tags created yet.</p>
            ) : (
              <div className="flex flex-wrap gap-1.5">
                {allTags.map(tag => {
                  const isSelected = selectedTags.includes(tag);
                  return (
                    <button
                      key={tag}
                      onClick={() => toggleTagFilter(tag)}
                      className={`flex items-center gap-1 px-2.5 py-1 text-xs rounded-full border transition-all duration-200 ${
                        isSelected
                          ? "bg-indigo-600 border-indigo-600 text-white shadow-sm shadow-indigo-600/20"
                          : "bg-transparent border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-400 hover:border-indigo-400 dark:hover:border-indigo-600"
                      }`}
                    >
                      <Hash className="h-3 w-3 opacity-60" />
                      <span>{tag}</span>
                    </button>
                  );
                })}
              </div>
            )}
          </div>
        </div>

        {/* Footer controls (Theme, User, Logout) */}
        <div className="p-4 border-t border-slate-200 dark:border-slate-800 space-y-4">
          {/* Theme Switcher Toggle */}
          <button
            onClick={toggleTheme}
            className="w-full flex items-center justify-between p-2 rounded-xl bg-slate-100 dark:bg-slate-800/60 hover:bg-slate-200 dark:hover:bg-slate-800 text-slate-700 dark:text-slate-300 transition-all duration-200"
          >
            <span className="text-sm font-medium">Appearance</span>
            {theme === "dark" ? (
              <div className="flex items-center gap-1.5 text-amber-400">
                <Sun className="h-4 w-4" />
                <span className="text-xs">Light</span>
              </div>
            ) : (
              <div className="flex items-center gap-1.5 text-indigo-600 dark:text-indigo-400">
                <Moon className="h-4 w-4" />
                <span className="text-xs">Dark</span>
              </div>
            )}
          </button>

          {/* User profile & signout */}
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2 overflow-hidden max-w-[160px]">
              <div className="h-8 w-8 rounded-full bg-indigo-100 dark:bg-indigo-950 flex items-center justify-center text-indigo-600 dark:text-indigo-300">
                <User className="h-4 w-4" />
              </div>
              <div className="flex flex-col text-left overflow-hidden">
                <span className="text-xs text-slate-400">Signed in as</span>
                <span className="text-xs font-semibold text-slate-800 dark:text-slate-200 truncate leading-none mt-0.5">
                  {user?.email}
                </span>
              </div>
            </div>
            
            <button
              onClick={logout}
              title="Logout"
              className="p-1.5 rounded-lg border border-slate-200 dark:border-slate-800 hover:bg-rose-50 dark:hover:bg-rose-950/20 hover:text-rose-600 dark:hover:text-rose-400 text-slate-500 transition-all duration-200"
            >
              <LogOut className="h-4 w-4" />
            </button>
          </div>
        </div>
      </aside>
    </>
  );
}
