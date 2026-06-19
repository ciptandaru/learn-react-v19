import { useState, useOptimistic, useTransition } from "react";
import TodoItem from "./TodoItem.tsx";
import TodoForm from "./TodoForm.tsx";
import { addTodo, toggleTodo, deleteTodo } from "../api/todoApi.ts";
import type { Todo, OptimisticAction, Priority } from "../types/todo.ts";

interface TodoListProps {
  initialTodos: Todo[];
}

export default function TodoList({ initialTodos }: TodoListProps) {
  const [todos, setTodos] = useState<Todo[]>(initialTodos);
  const [error, setError] = useState<string | null>(null);
  const [, startTransition] = useTransition();

  const [optimisticTodos, addOptimistic] = useOptimistic<Todo[], OptimisticAction>(
    todos,
    (currentTodos, action) => {
      switch (action.type) {
        case "add":
          return [...currentTodos, { ...action.todo, pending: true }];
        case "toggle":
          return currentTodos.map((t) =>
            t.id === action.id
              ? { ...t, completed: !t.completed, pending: true }
              : t
          );
        case "delete":
          return currentTodos.filter((t) => t.id !== action.id);
        default:
          return currentTodos;
      }
    }
  );

  async function handleAdd(text: string, priority: Priority): Promise<void> {
    const tempTodo: Todo = { id: Date.now(), text, completed: false, category: "Work", priority, due: "No due date" };
    addOptimistic({ type: "add", todo: tempTodo });

    const newTodo = await addTodo(text, priority);
    startTransition(() => {
      setTodos((prev) => [...prev, newTodo]);
    });
  }

  async function handleToggle(id: number): Promise<void> {
    setError(null);
    addOptimistic({ type: "toggle", id });

    try {
      await toggleTodo(id);
      startTransition(() => {
        setTodos((prev) =>
          prev.map((t) =>
            t.id === id ? { ...t, completed: !t.completed } : t
          )
        );
      });
    } catch {
      setError(
        `Failed to update "${optimisticTodos.find((t) => t.id === id)?.text}" — try again.`
      );
    }
  }

  async function handleDelete(id: number): Promise<void> {
    setError(null);
    addOptimistic({ type: "delete", id });

    await deleteTodo(id);
    startTransition(() => {
      setTodos((prev) => prev.filter((t) => t.id !== id));
    });
  }

  const remaining = optimisticTodos.filter((t) => !t.completed).length;
  const total = optimisticTodos.length;

  return (
    <>
      {/* Header */}
      <div className="flex items-center justify-between">
        <h2 className="text-2xl font-semibold tracking-tight text-on-surface">Task Overview</h2>
        <div className="flex gap-2">
          <button className="p-2 border border-outline-variant rounded-lg text-on-surface-variant hover:bg-surface-variant transition-colors">
            <span className="material-symbols-outlined">filter_list</span>
          </button>
          <button className="p-2 border border-outline-variant rounded-lg text-on-surface-variant hover:bg-surface-variant transition-colors">
            <span className="material-symbols-outlined">sort</span>
          </button>
        </div>
      </div>

      {/* Form */}
      <TodoForm onAdd={handleAdd} />

      {/* Error */}
      {error && (
        <div className="flex items-center gap-2 bg-error-container/50 border border-error/20 text-on-error-container px-4 py-3 rounded-xl font-mono text-xs animate-[slide-in_0.3s_ease-out]">
          <span className="material-symbols-outlined text-error text-xl">error</span>
          {error}
        </div>
      )}

      {/* Stats */}
      <div className="flex items-center justify-between px-1">
        <span className="font-mono text-[10px] text-on-surface-variant uppercase tracking-wider">
          {remaining} active · {total - remaining} completed · {total} total
        </span>
      </div>

      {/* Task list */}
      <div className="flex flex-col border border-outline-variant rounded-xl overflow-hidden bg-surface-container-lowest shadow-sm">
        {optimisticTodos.map((todo) => (
          <TodoItem
            key={todo.id}
            todo={todo}
            onToggle={handleToggle}
            onDelete={handleDelete}
          />
        ))}
        {optimisticTodos.length === 0 && (
          <div className="flex flex-col items-center justify-center py-16 text-on-surface-variant">
            <span className="material-symbols-outlined text-5xl text-outline-variant mb-3">check_circle</span>
            <p className="text-sm">All tasks completed. Nice work!</p>
          </div>
        )}
      </div>
    </>
  );
}
