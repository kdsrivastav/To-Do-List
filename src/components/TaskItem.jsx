import React, { useState } from "react";
import { useTodo } from "../context/TodoContext";
import { 
  Calendar, Tag, Trash2, ChevronDown, ChevronUp, 
  PlusCircle, Trash, AlertTriangle, Clock, CircleCheck 
} from "lucide-react";

export default function TaskItem({ task }) {
  const { 
    updateTask, 
    deleteTask, 
    toggleSubTask, 
    addSubTask, 
    deleteSubTask 
  } = useTodo();
  
  const [isExpanded, setIsExpanded] = useState(false);
  const [newSubTitle, setNewSubTitle] = useState("");

  const todayStr = new Date().toISOString().split("T")[0];
  const isOverdue = task.dueDate && task.dueDate < todayStr && task.status === "active";

  const completedSubCount = task.subTasks ? task.subTasks.filter(s => s.isCompleted).length : 0;
  const totalSubCount = task.subTasks ? task.subTasks.length : 0;

  const handleStatusToggle = async () => {
    const nextStatus = task.status === "active" ? "completed" : "active";
    await updateTask(task.id, { status: nextStatus });
  };

  const handleAddSub = async (e) => {
    e.preventDefault();
    if (newSubTitle.trim()) {
      await addSubTask(task.id, newSubTitle.trim());
      setNewSubTitle("");
    }
  };

  // Priority Badge colors
  const priorityStyles = {
    high: "bg-rose-50 dark:bg-rose-950/20 text-rose-600 dark:text-rose-400 border border-rose-100 dark:border-rose-900/50",
    medium: "bg-amber-50 dark:bg-amber-950/20 text-amber-600 dark:text-amber-400 border border-amber-100 dark:border-amber-900/50",
    low: "bg-teal-50 dark:bg-teal-950/20 text-teal-600 dark:text-teal-400 border border-teal-100 dark:border-teal-900/50"
  };

  return (
    <div 
      className={`glass-card rounded-2xl border transition-all duration-300 overflow-hidden ${
        task.status === "completed" 
          ? "border-slate-200/50 dark:border-slate-800/40 opacity-70"
          : isOverdue
            ? "border-rose-300 dark:border-rose-900/60 shadow-md shadow-rose-500/5"
            : "border-slate-200 dark:border-slate-800/80 shadow-sm hover:shadow-md hover:border-slate-300 dark:hover:border-slate-700"
      }`}
    >
      {/* Card Header (Visible Area) */}
      <div className="p-4 flex items-start gap-3">
        {/* Completion Checkbox */}
        <button
          id={`task-status-btn-${task.id}`}
          onClick={handleStatusToggle}
          className={`h-5 w-5 mt-0.5 rounded-full flex items-center justify-center border transition-all duration-200 ${
            task.status === "completed"
              ? "bg-indigo-600 border-indigo-600 text-white"
              : "border-slate-300 dark:border-slate-700 hover:border-indigo-500 hover:bg-indigo-50/50 dark:hover:bg-indigo-950/20 text-transparent"
          }`}
        >
          <CircleCheck className="h-4 w-4 shrink-0 fill-current" />
        </button>

        {/* Task Details Content */}
        <div className="flex-1 min-w-0 space-y-1.5">
          <div className="flex items-start justify-between gap-2">
            <h4 
              id={`task-title-${task.id}`}
              className={`text-sm font-semibold tracking-tight text-slate-800 dark:text-slate-100 truncate ${
                task.status === "completed" ? "line-through text-slate-400 dark:text-slate-500" : ""
              }`}
            >
              {task.title}
            </h4>
            
            {/* Delete Task Button */}
            <button
              id={`task-delete-btn-${task.id}`}
              onClick={() => deleteTask(task.id)}
              className="p-1 rounded-lg hover:bg-rose-50 dark:hover:bg-rose-950/20 text-slate-400 hover:text-rose-500 shrink-0 transition-colors"
            >
              <Trash2 className="h-4 w-4" />
            </button>
          </div>

          {/* Badges Info Row */}
          <div className="flex flex-wrap items-center gap-2 text-xs">
            {/* Priority Badge */}
            <span className={`px-2 py-0.5 rounded-md text-[10px] font-bold uppercase tracking-wider ${priorityStyles[task.priority]}`}>
              {task.priority}
            </span>

            {/* Due Date Badge */}
            {task.dueDate && (
              <span 
                className={`flex items-center gap-1 px-2 py-0.5 rounded-md ${
                  isOverdue 
                    ? "bg-rose-100 dark:bg-rose-950/30 text-rose-600 dark:text-rose-400 font-medium" 
                    : "bg-slate-100 dark:bg-slate-800 text-slate-500 dark:text-slate-400"
                }`}
              >
                {isOverdue ? <AlertTriangle className="h-3 w-3" /> : <Clock className="h-3 w-3" />}
                <span>{task.dueDate}</span>
                {isOverdue && <span className="text-[10px] uppercase font-bold tracking-wider ml-0.5">Overdue</span>}
              </span>
            )}

            {/* Subtasks Count indicator */}
            {totalSubCount > 0 && (
              <button 
                id={`task-toggle-subtasks-btn-${task.id}`}
                onClick={() => setIsExpanded(!isExpanded)}
                className="flex items-center gap-1 px-2 py-0.5 rounded-md bg-indigo-50 dark:bg-indigo-950/30 text-indigo-600 dark:text-indigo-400 hover:bg-indigo-100 dark:hover:bg-indigo-950/50"
              >
                <span>{completedSubCount}/{totalSubCount} subtasks</span>
              </button>
            )}
          </div>

          {/* Tags List */}
          {task.tags && task.tags.length > 0 && (
            <div className="flex flex-wrap gap-1 pt-0.5">
              {task.tags.map(tag => (
                <span 
                  key={tag}
                  className="inline-flex items-center gap-0.5 px-2 py-0.5 rounded-md bg-slate-100 dark:bg-slate-800/60 border border-slate-200/40 dark:border-slate-800/40 text-[10px] text-slate-500 dark:text-slate-400"
                >
                  <Tag className="h-2.5 w-2.5 opacity-65" />
                  <span>{tag}</span>
                </span>
              ))}
            </div>
          )}
        </div>

        {/* Expand/Collapse Chevron Button */}
        <button
          id={`task-expand-btn-${task.id}`}
          onClick={() => setIsExpanded(!isExpanded)}
          className="p-1 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-400 self-center transition-colors"
        >
          {isExpanded ? <ChevronUp className="h-4 w-4" /> : <ChevronDown className="h-4 w-4" />}
        </button>
      </div>

      {/* Expanded Subtask List Area */}
      {isExpanded && (
        <div className="px-4 pb-4 pt-2 border-t border-slate-100 dark:border-slate-800/60 bg-slate-50/40 dark:bg-slate-900/10 space-y-3 animate-fade-in">
          <div className="space-y-1.5">
            {task.subTasks && task.subTasks.length > 0 ? (
              task.subTasks.map((subTask) => (
                <div 
                  key={subTask.id}
                  className="flex items-center justify-between gap-2 py-1 px-2 rounded-lg hover:bg-slate-100/50 dark:hover:bg-slate-800/20"
                >
                  <div className="flex items-center gap-2">
                    <input
                      id={`subtask-check-${task.id}-${subTask.id}`}
                      type="checkbox"
                      checked={subTask.isCompleted}
                      onChange={() => toggleSubTask(task.id, subTask.id)}
                      className="rounded border-slate-300 dark:border-slate-700 text-indigo-600 focus:ring-indigo-500 h-3.5 w-3.5"
                    />
                    <span 
                      className={`text-xs text-slate-700 dark:text-slate-300 ${
                        subTask.isCompleted ? "line-through text-slate-400 dark:text-slate-500" : ""
                      }`}
                    >
                      {subTask.title}
                    </span>
                  </div>
                  
                  <button
                    id={`subtask-delete-${task.id}-${subTask.id}`}
                    onClick={() => deleteSubTask(task.id, subTask.id)}
                    className="p-0.5 text-slate-400 hover:text-rose-500"
                  >
                    <Trash className="h-3 w-3" />
                  </button>
                </div>
              ))
            ) : (
              <p className="text-xs text-slate-400 italic px-2">No sub-tasks yet.</p>
            )}
          </div>

          {/* Quick Subtask Inline Form */}
          <form onSubmit={handleAddSub} className="flex gap-2">
            <input
              id={`task-add-subtask-input-${task.id}`}
              type="text"
              placeholder="Add inline sub-task..."
              value={newSubTitle}
              onChange={(e) => setNewSubTitle(e.target.value)}
              className="flex-1 bg-white dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-lg px-3 py-1.5 text-xs text-slate-800 dark:text-white placeholder-slate-400 input-glow"
            />
            <button
              id={`task-add-subtask-submit-${task.id}`}
              type="submit"
              className="p-1.5 rounded-lg bg-indigo-600 hover:bg-indigo-500 text-white flex items-center justify-center transition-colors"
            >
              <PlusCircle className="h-3.5 w-3.5" />
            </button>
          </form>
        </div>
      )}
    </div>
  );
}
