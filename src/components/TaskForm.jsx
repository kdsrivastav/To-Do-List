import React, { useState } from "react";
import { useTodo } from "../context/TodoContext";
import { Calendar, Tag, Plus, PlusCircle, Check, X, AlertTriangle } from "lucide-react";

export default function TaskForm() {
  const { addTask } = useTodo();
  const [isOpen, setIsOpen] = useState(false);
  const [title, setTitle] = useState("");
  const [priority, setPriority] = useState("medium");
  const [dueDate, setDueDate] = useState("");
  const [tagInput, setTagInput] = useState("");
  const [tags, setTags] = useState([]);
  
  // Pending subtasks before task is created
  const [subTaskInput, setSubTaskInput] = useState("");
  const [subTasks, setSubTasks] = useState([]);

  const handleAddTag = (e) => {
    if (e.key === "Enter" || e.key === ",") {
      e.preventDefault();
      const val = tagInput.trim().toLowerCase();
      if (val && !tags.includes(val)) {
        setTags([...tags, val]);
      }
      setTagInput("");
    }
  };

  const handleRemoveTag = (indexToRemove) => {
    setTags(tags.filter((_, idx) => idx !== indexToRemove));
  };

  const handleAddSubTask = () => {
    const val = subTaskInput.trim();
    if (val) {
      setSubTasks([
        ...subTasks,
        { id: "pre-sub-" + Math.random().toString(36).substr(2, 9), title: val, isCompleted: false }
      ]);
      setSubTaskInput("");
    }
  };

  const handleRemoveSubTask = (idToRemove) => {
    setSubTasks(subTasks.filter(st => st.id !== idToRemove));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!title.trim()) return;

    await addTask({
      title: title.trim(),
      status: "active",
      priority,
      dueDate,
      tags,
      subTasks
    });

    // Reset Form
    setTitle("");
    setPriority("medium");
    setDueDate("");
    setTags([]);
    setSubTasks([]);
    setIsOpen(false);
  };

  return (
    <div className="w-full mb-6">
      {!isOpen ? (
        <button
          id="task-form-open-btn"
          onClick={() => setIsOpen(true)}
          className="w-full flex items-center justify-between p-4 rounded-2xl border border-dashed border-slate-300 dark:border-slate-800 hover:border-indigo-500 dark:hover:border-indigo-600 bg-white/40 dark:bg-slate-900/30 text-slate-500 dark:text-slate-400 hover:text-indigo-600 dark:hover:text-indigo-400 transition-all duration-300 shadow-sm"
        >
          <div className="flex items-center gap-2.5">
            <Plus className="h-5 w-5" />
            <span className="text-sm font-semibold">Create a new task...</span>
          </div>
          <span className="text-xs bg-slate-100 dark:bg-slate-800 px-2 py-1 rounded-md">New</span>
        </button>
      ) : (
        <form 
          onSubmit={handleSubmit}
          className="glass-card rounded-2xl p-5 border border-slate-200 dark:border-slate-800/80 shadow-lg animate-fade-in space-y-4"
        >
          {/* Header */}
          <div className="flex items-center justify-between pb-2 border-b border-slate-100 dark:border-slate-800/60">
            <h3 className="text-sm font-bold text-slate-800 dark:text-white">New Task</h3>
            <button 
              type="button" 
              onClick={() => setIsOpen(false)}
              className="p-1 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-400"
            >
              <X className="h-4 w-4" />
            </button>
          </div>

          {/* Title */}
          <div>
            <label className="block text-xs font-semibold text-slate-400 uppercase tracking-wider mb-1">Task Title</label>
            <input
              id="task-title-input"
              type="text"
              required
              placeholder="What needs to be done?"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              className="w-full bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl px-4 py-2.5 text-sm text-slate-800 dark:text-white placeholder-slate-400 dark:placeholder-slate-600 input-glow"
            />
          </div>

          {/* Grid for Due Date & Priority */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {/* Due Date */}
            <div>
              <label className="block text-xs font-semibold text-slate-400 uppercase tracking-wider mb-1 flex items-center gap-1.5">
                <Calendar className="h-3.5 w-3.5" /> Due Date
              </label>
              <input
                id="task-due-date-input"
                type="date"
                value={dueDate}
                onChange={(e) => setDueDate(e.target.value)}
                className="w-full bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl px-4 py-2 text-sm text-slate-800 dark:text-white input-glow"
              />
            </div>

            {/* Priority */}
            <div>
              <label className="block text-xs font-semibold text-slate-400 uppercase tracking-wider mb-1">Priority</label>
              <div className="grid grid-cols-3 gap-2">
                {["low", "medium", "high"].map((p) => {
                  const isActive = priority === p;
                  let colorClass = "";
                  if (isActive) {
                    if (p === "low") colorClass = "bg-teal-500 border-teal-500 text-white shadow-sm shadow-teal-500/20";
                    if (p === "medium") colorClass = "bg-amber-500 border-amber-500 text-white shadow-sm shadow-amber-500/20";
                    if (p === "high") colorClass = "bg-rose-500 border-rose-500 text-white shadow-sm shadow-rose-500/20";
                  } else {
                    colorClass = "bg-slate-50 dark:bg-slate-950 border-slate-200 dark:border-slate-800 hover:border-slate-300 dark:hover:border-slate-700 text-slate-600 dark:text-slate-400";
                  }

                  return (
                    <button
                      id={`task-priority-${p}-btn`}
                      key={p}
                      type="button"
                      onClick={() => setPriority(p)}
                      className={`py-2 text-xs font-semibold uppercase tracking-wider rounded-xl border transition-all duration-200 ${colorClass}`}
                    >
                      {p}
                    </button>
                  );
                })}
              </div>
            </div>
          </div>

          {/* Tags */}
          <div>
            <label className="block text-xs font-semibold text-slate-400 uppercase tracking-wider mb-1 flex items-center gap-1.5">
              <Tag className="h-3.5 w-3.5" /> Tags
            </label>
            <div className="w-full bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl p-2.5 flex flex-wrap gap-1.5 items-center">
              {tags.map((tag, idx) => (
                <span 
                  key={tag}
                  className="bg-indigo-50 dark:bg-indigo-950/40 text-indigo-600 dark:text-indigo-300 text-xs px-2.5 py-1 rounded-full border border-indigo-100 dark:border-indigo-900/50 flex items-center gap-1"
                >
                  <span>{tag}</span>
                  <button type="button" onClick={() => handleRemoveTag(idx)} className="hover:text-indigo-950 dark:hover:text-indigo-100">
                    <X className="h-3 w-3" />
                  </button>
                </span>
              ))}
              <input
                id="task-tags-input"
                type="text"
                placeholder={tags.length === 0 ? "Add tag and press Enter" : "Add tag..."}
                value={tagInput}
                onChange={(e) => setTagInput(e.target.value)}
                onKeyDown={handleAddTag}
                className="flex-1 min-w-[120px] bg-transparent border-none text-sm text-slate-800 dark:text-white outline-none placeholder-slate-400"
              />
            </div>
          </div>

          {/* Subtasks Pre-Adding */}
          <div>
            <label className="block text-xs font-semibold text-slate-400 uppercase tracking-wider mb-1 flex items-center gap-1.5">
              Sub-tasks
            </label>
            <div className="space-y-2">
              <div className="flex gap-2">
                <input
                  id="task-subtask-input"
                  type="text"
                  placeholder="Add a sub-task..."
                  value={subTaskInput}
                  onChange={(e) => setSubTaskInput(e.target.value)}
                  onKeyDown={(e) => e.key === "Enter" && (e.preventDefault(), handleAddSubTask())}
                  className="flex-1 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl px-4 py-2 text-sm text-slate-800 dark:text-white placeholder-slate-400 input-glow"
                />
                <button
                  id="task-add-subtask-btn"
                  type="button"
                  onClick={handleAddSubTask}
                  className="bg-indigo-100 dark:bg-indigo-950/40 hover:bg-indigo-200 dark:hover:bg-indigo-900/40 border border-indigo-200 dark:border-indigo-900/50 text-indigo-600 dark:text-indigo-400 rounded-xl px-3 flex items-center justify-center transition-colors"
                >
                  <PlusCircle className="h-4 w-4" />
                </button>
              </div>

              {subTasks.length > 0 && (
                <div className="bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl p-2.5 max-h-36 overflow-y-auto space-y-1.5">
                  {subTasks.map((st) => (
                    <div key={st.id} className="flex items-center justify-between bg-white dark:bg-slate-900 px-3 py-1.5 rounded-lg border border-slate-200/50 dark:border-slate-800/50">
                      <span className="text-xs text-slate-700 dark:text-slate-300">{st.title}</span>
                      <button 
                        type="button" 
                        onClick={() => handleRemoveSubTask(st.id)}
                        className="text-slate-400 hover:text-rose-500"
                      >
                        <X className="h-3 w-3" />
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>

          {/* Submit Action */}
          <div className="flex justify-end gap-3 pt-2">
            <button
              id="task-form-cancel-btn"
              type="button"
              onClick={() => setIsOpen(false)}
              className="px-4 py-2 text-xs font-semibold rounded-xl bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-300 transition-colors"
            >
              Cancel
            </button>
            <button
              id="task-form-submit-btn"
              type="submit"
              className="px-4 py-2 text-xs font-semibold rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white transition-colors shadow-md shadow-indigo-600/10"
            >
              Add Task
            </button>
          </div>
        </form>
      )}
    </div>
  );
}
