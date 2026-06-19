import { useActionState, useState } from "react";
import type { Priority } from "../types/todo.ts";

interface TodoFormProps {
  onAdd: (text: string, priority: Priority) => Promise<void>;
}

interface FormState {
  error: string | null;
}

const priorityConfig = {
  high: { border: "border-error", bg: "bg-error", ring: "ring-error/30", label: "High" },
  medium: { border: "border-secondary", bg: "bg-secondary", ring: "ring-secondary/30", label: "Medium" },
  low: { border: "border-primary", bg: "bg-primary", ring: "ring-primary/30", label: "Low" },
} as const;

export default function TodoForm({ onAdd }: TodoFormProps) {
  const [selectedPriority, setSelectedPriority] = useState<Priority>("medium");

  async function addAction(_prevState: FormState, formData: FormData): Promise<FormState> {
    const text = formData.get("todo") as string;
    if (!text.trim()) {
      return { error: "Task name cannot be empty!" };
    }
    await onAdd(text, selectedPriority);
    return { error: null };
  }

  const [state, formAction, isPending] = useActionState(addAction, {
    error: null,
  });

  return (
    <div className="bg-surface-container-lowest border border-outline-variant p-4 rounded-xl shadow-md">
      <form action={formAction}>
        <div className="flex flex-col gap-4">
          <div className="flex gap-4">
            <input
              type="text"
              name="todo"
              placeholder="Add a new task..."
              disabled={isPending}
              autoComplete="off"
              className="flex-1 bg-transparent border-b border-outline-variant focus:border-primary focus:ring-0 text-base py-2 outline-none text-on-surface placeholder:text-on-surface-variant/40 disabled:opacity-50"
            />
            <button
              type="submit"
              disabled={isPending}
              className="bg-primary text-on-primary px-6 py-2 rounded-lg font-mono text-xs flex items-center gap-2 hover:shadow-lg active:scale-95 transition-all disabled:opacity-50 disabled:cursor-not-allowed"
            >
              <span className="material-symbols-outlined text-[18px]">send</span>
              {isPending ? "Adding..." : "Add"}
            </button>
          </div>

          <div className="flex items-center gap-4 flex-wrap">
            <div className="flex items-center gap-2 px-3 py-1 bg-surface-container border border-outline-variant rounded-full font-mono text-[10px] text-on-surface-variant hover:bg-surface-variant cursor-pointer transition-colors">
              <span className="material-symbols-outlined text-[14px]">calendar_today</span>
              Set Due Date
            </div>

            {/* Priority selector */}
            <div className="flex items-center gap-1.5">
              <span className="font-mono text-[10px] text-on-surface-variant mr-1">Priority:</span>
              {(["high", "medium", "low"] as const).map((p) => {
                const cfg = priorityConfig[p];
                const isSelected = selectedPriority === p;
                return (
                  <button
                    key={p}
                    type="button"
                    onClick={() => setSelectedPriority(p)}
                    title={cfg.label}
                    className={`w-6 h-6 rounded-full border-2 transition-all duration-200 relative ${cfg.border} ${
                      isSelected
                        ? `${cfg.bg} ring-2 ${cfg.ring} scale-110`
                        : `hover:scale-110`
                    }`}
                  >
                    {isSelected && (
                      <span className="material-symbols-outlined text-white text-[14px] absolute inset-0 flex items-center justify-center">
                        check
                      </span>
                    )}
                  </button>
                );
              })}
              <span className={`font-mono text-[10px] ml-1 font-medium ${
                selectedPriority === "high" ? "text-error" :
                selectedPriority === "medium" ? "text-secondary" : "text-primary"
              }`}>
                {priorityConfig[selectedPriority].label}
              </span>
            </div>

            {state?.error && (
              <span className="font-mono text-[10px] text-error font-medium animate-[slide-in_0.3s_ease-out] ml-auto">
                ⚠ {state.error}
              </span>
            )}
          </div>
        </div>
      </form>
    </div>
  );
}
