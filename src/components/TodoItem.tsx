import { useState } from "react";
import type { Todo } from "../types/todo.ts";

// ❌ Tanpa useTransition
// Harus pakai useState untuk isToggling/isDeleting manual

interface TodoItemProps {
  todo: Todo;
  onToggle: (id: number) => Promise<void>;
  onDelete: (id: number) => Promise<void>;
}

const priorityStyles = {
  high: "bg-error-container text-on-error-container border-error/20",
  medium: "bg-secondary-container text-secondary border-secondary/30",
  low: "bg-primary-container text-on-primary-container border-primary/20",
} as const;

const priorityLabels = {
  high: "High Priority",
  medium: "Medium Priority",
  low: "Low Priority",
} as const;

export default function TodoItem({ todo, onToggle, onDelete }: TodoItemProps) {
  const [isToggling, setIsToggling] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);

  async function handleToggle() {
    setIsToggling(true);
    try {
      await onToggle(todo.id);
    } finally {
      setIsToggling(false);
    }
  }

  async function handleDelete() {
    setIsDeleting(true);
    try {
      await onDelete(todo.id);
    } finally {
      setIsDeleting(false);
    }
  }

  const isProcessing = isToggling || isDeleting;
  const isCompleted = todo.completed;
  const priority = todo.priority ?? "medium";

  return (
    <div
      className={`flex items-center gap-4 p-4 transition-colors border-b border-outline-variant last:border-b-0 ${
        isCompleted ? "bg-surface-container/30 opacity-70" : "hover:bg-surface-container"
      } ${isProcessing ? "opacity-50" : ""}`}
    >
      {/* Checkbox */}
      <button
        onClick={handleToggle}
        disabled={isProcessing}
        className={`w-6 h-6 rounded flex items-center justify-center shrink-0 transition-all duration-300 disabled:cursor-not-allowed ${
          isCompleted
            ? "bg-primary text-on-primary border-0"
            : "border-2 border-outline hover:border-primary"
        }`}
      >
        {isCompleted && (
          <span className="material-symbols-outlined text-[16px]">check</span>
        )}
      </button>

      {/* Content */}
      <div className="flex-1 min-w-0">
        <div className="flex items-center gap-2 mb-1 flex-wrap">
          <h4
            className={`text-base font-semibold transition-all duration-300 ${
              isCompleted
                ? "text-on-surface-variant line-through"
                : "text-on-surface"
            }`}
          >
            {todo.text}
          </h4>

          {/* Badge */}
          {isToggling ? (
            <span className="font-mono text-[10px] px-2 py-0.5 bg-secondary/10 text-secondary rounded border border-secondary/20 animate-[pulse-saving_1s_ease-in-out_infinite]">
              Loading...
            </span>
          ) : isCompleted ? (
            <span className="font-mono text-[10px] px-2 py-0.5 bg-surface-variant text-on-surface-variant rounded border border-outline-variant">
              Completed
            </span>
          ) : (
            <span className={`font-mono text-[10px] px-2 py-0.5 rounded border ${priorityStyles[priority]}`}>
              {priorityLabels[priority]}
            </span>
          )}
        </div>

        <div className="flex gap-4 font-mono text-[10px] text-on-surface-variant">
          {todo.due && (
            <span className="flex items-center gap-1">
              <span className="material-symbols-outlined text-[14px]">calendar_month</span>
              {isCompleted ? "Done" : todo.due}
            </span>
          )}
          {todo.category && (
            <span className="flex items-center gap-1">
              <span className="material-symbols-outlined text-[14px]">
                {todo.category === "Work" ? "work" : "person"}
              </span>
              {todo.category}
            </span>
          )}
        </div>
      </div>

      {/* Delete */}
      <button
        onClick={handleDelete}
        disabled={isProcessing}
        className="p-2 text-on-surface-variant hover:text-error opacity-0 group-hover:opacity-100 transition-all disabled:cursor-not-allowed hover:opacity-100"
      >
        <span className="material-symbols-outlined">
          {isDeleting ? "hourglass_top" : "delete"}
        </span>
      </button>
    </div>
  );
}
