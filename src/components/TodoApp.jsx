import React, { useState } from "react";
import { useTodo } from "../context/TodoContext";
import Sidebar from "./Sidebar";
import TaskForm from "./TaskForm";
import TaskItem from "./TaskItem";
import { 
  Search, SlidersHorizontal, Menu, CheckSquare, 
  FolderMinus, ArrowUpDown, ChevronDown, ListFilter 
} from "lucide-react";

export default function TodoApp() {
  const { 
    tasks, 
    statusFilter, 
    setStatusFilter, 
    sortBy, 
    setSortBy, 
    searchQuery, 
    setSearchQuery 
  } = useTodo();
  
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const activeCount = tasks.filter(t => t.status === "active").length;

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-950 transition-colors duration-300 lg:pl-64">
      {/* Sidebar Navigation */}
      <Sidebar isOpen={sidebarOpen} toggleSidebar={() => setSidebarOpen(!sidebarOpen)} />

      {/* Main Panel Content */}
      <main className="p-4 sm:p-6 lg:p-8 max-w-4xl mx-auto space-y-6">
        
        {/* Top Header bar */}
        <header className="flex items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            {/* Mobile Menu Toggle Button */}
            <button
              id="sidebar-toggle-btn"
              onClick={() => setSidebarOpen(true)}
              className="lg:hidden p-2 rounded-xl border border-slate-200 dark:border-slate-800 bg-white/80 dark:bg-slate-900/80 hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-500 transition-colors"
            >
              <Menu className="h-5 w-5" />
            </button>
            <div className="flex flex-col text-left">
              <h2 className="text-xl sm:text-2xl font-bold text-slate-800 dark:text-white tracking-tight font-sans">
                My Space
              </h2>
              <p className="text-xs text-slate-500">
                You have {activeCount} active tasks remaining
              </p>
            </div>
          </div>

          {/* Search bar input container */}
          <div className="relative w-44 sm:w-64">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
            <input
              id="task-search-input"
              type="text"
              placeholder="Search tasks..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full bg-white/70 dark:bg-slate-900/60 border border-slate-200 dark:border-slate-800/80 rounded-xl py-2 pl-9 pr-4 text-xs text-slate-800 dark:text-slate-200 placeholder-slate-400 input-glow transition-all"
            />
          </div>
        </header>

        {/* Task Form Addition block */}
        <TaskForm />

        {/* Navigation Filters & Sorters row */}
        <section className="flex flex-col sm:flex-row gap-3 items-stretch sm:items-center justify-between border-b border-slate-200 dark:border-slate-900 pb-3">
          {/* Status Tabs (All, Active, Completed) */}
          <div className="flex bg-slate-100 dark:bg-slate-900/80 p-0.5 rounded-xl border border-slate-200/40 dark:border-slate-800/40 self-start">
            {["all", "active", "completed"].map((tab) => (
              <button
                id={`task-filter-tab-${tab}`}
                key={tab}
                onClick={() => setStatusFilter(tab)}
                className={`px-3 py-1.5 text-xs font-semibold uppercase tracking-wider rounded-lg transition-all duration-200 ${
                  statusFilter === tab
                    ? "bg-white dark:bg-slate-800 text-indigo-600 dark:text-white shadow-sm"
                    : "text-slate-500 hover:text-slate-700 dark:hover:text-slate-300"
                }`}
              >
                {tab}
              </button>
            ))}
          </div>

          {/* Sorting selection dropdown */}
          <div className="flex items-center gap-2">
            <div className="flex items-center gap-1 text-xs text-slate-500">
              <ArrowUpDown className="h-3.5 w-3.5" />
              <span>Sort by:</span>
            </div>
            <div className="relative">
              <select
                id="task-sort-select"
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value)}
                className="appearance-none bg-white/70 dark:bg-slate-900/60 border border-slate-200 dark:border-slate-800 rounded-xl py-1.5 pl-3 pr-8 text-xs font-medium text-slate-700 dark:text-slate-300 cursor-pointer focus:outline-none focus:ring-1 focus:ring-indigo-500 input-glow"
              >
                <option value="priorityDesc">Priority: High to Low</option>
                <option value="priorityAsc">Priority: Low to High</option>
                <option value="dueDateAsc">Due Date: Ascending</option>
                <option value="dueDateDesc">Due Date: Descending</option>
              </select>
              <ChevronDown className="absolute right-2.5 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-slate-400 pointer-events-none" />
            </div>
          </div>
        </section>

        {/* Task Feed Cards List */}
        <section className="space-y-3">
          {tasks.length === 0 ? (
            <div className="flex flex-col items-center justify-center p-12 text-center border border-dashed border-slate-200 dark:border-slate-800 rounded-2xl bg-white/30 dark:bg-slate-900/10 animate-fade-in">
              <FolderMinus className="h-10 w-10 text-slate-300 dark:text-slate-700 mb-3" />
              <h3 className="text-sm font-semibold text-slate-700 dark:text-slate-300">No tasks found</h3>
              <p className="text-xs text-slate-400 mt-1 max-w-[240px]">
                Try changing your selected tags filter or create a new task to get started!
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-1 gap-3">
              {tasks.map(task => (
                <TaskItem key={task.id} task={task} />
              ))}
            </div>
          )}
        </section>
      </main>
    </div>
  );
}
