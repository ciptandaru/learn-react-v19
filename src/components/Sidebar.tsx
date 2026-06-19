import { useState } from "react";

const categories = [
  { icon: "work", label: "Work", active: true },
  { icon: "person", label: "Personal", active: false },
  { icon: "priority_high", label: "Urgent", active: false },
  { icon: "inventory_2", label: "Backlog", active: false },
];

export default function Sidebar() {
  const [activeIndex, setActiveIndex] = useState(0);

  return (
    <aside className="hidden md:flex flex-col h-[calc(100vh-64px)] w-64 sticky left-0 top-16 bg-surface-container-low border-r border-outline-variant py-6 px-4 gap-2 shrink-0">
      <div className="mb-4 px-4">
        <h2 className="font-mono text-xs font-bold text-on-surface uppercase tracking-wider">Categories</h2>
        <p className="text-[10px] text-on-surface-variant opacity-70">Task Filtering</p>
      </div>

      <nav className="flex flex-col gap-1 font-mono text-xs">
        {categories.map((cat, i) => (
          <button
            key={cat.label}
            onClick={() => setActiveIndex(i)}
            className={`flex items-center gap-3 px-4 py-3 rounded-lg text-left transition-all ${
              i === activeIndex
                ? "bg-secondary-container text-on-secondary-container font-bold shadow-sm"
                : "text-on-surface-variant hover:bg-surface-variant"
            }`}
          >
            <span
              className="material-symbols-outlined"
              style={i === activeIndex ? { fontVariationSettings: "'FILL' 1" } : undefined}
            >
              {cat.icon}
            </span>
            <span>{cat.label}</span>
          </button>
        ))}
      </nav>

      <div className="mt-auto px-2">
        <button className="w-full py-3 bg-primary text-on-primary font-mono text-xs rounded-lg flex items-center justify-center gap-2 hover:shadow-md transition-all active:scale-[0.98]">
          <span className="material-symbols-outlined text-[18px]">add</span>
          Add Category
        </button>
      </div>

      {/* React 19 hooks badge */}
      <div className="px-2 mt-4">
        <div className="bg-surface-container border border-outline-variant rounded-lg p-3">
          <p className="font-mono text-[10px] text-on-surface-variant uppercase tracking-wider mb-2">React 19 Hooks</p>
          <div className="flex flex-wrap gap-1">
            {["use()", "useOptimistic", "useActionState", "useTransition"].map((h) => (
              <span key={h} className="px-1.5 py-0.5 bg-primary/10 text-primary text-[9px] font-mono font-medium rounded">
                {h}
              </span>
            ))}
          </div>
        </div>
      </div>
    </aside>
  );
}
