import { useState, useEffect } from "react";
import TodoList from "./components/TodoList.tsx";
import Sidebar from "./components/Sidebar.tsx";
import MetricsBar from "./components/MetricsBar.tsx";
import RightPanel from "./components/RightPanel.tsx";
import { fetchTodos } from "./api/todoApi.ts";
import type { Todo } from "./types/todo.ts";

// ❌ Tanpa use() + Suspense
// Harus pakai useEffect + useState × 2 + if (loading) manual

export default function App() {
  const [todos, setTodos] = useState<Todo[] | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchTodos().then((data) => {
      setTodos(data);
      setLoading(false);
    });
  }, []);

  return (
    <div className="bg-background text-on-background min-h-screen flex flex-col">
      <Header />

      <div className="flex flex-1 w-full max-w-[1440px] mx-auto">
        <Sidebar />

        <main className="flex-1 p-8 overflow-y-auto custom-scrollbar">
          <div className="flex flex-col gap-8">
            <MetricsBar />

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
              <div className="lg:col-span-2 flex flex-col gap-6">
                {loading || !todos ? (
                  <div className="bg-surface-container-lowest border border-outline-variant rounded-xl p-12 shadow-sm flex flex-col items-center justify-center gap-4 min-h-[400px]">
                    <div className="w-10 h-10 border-4 border-outline-variant border-t-primary rounded-full animate-spin" />
                    <p className="text-on-surface-variant text-sm font-mono">Loading tasks...</p>
                  </div>
                ) : (
                  <TodoList initialTodos={todos} />
                )}
              </div>

              <RightPanel />
            </div>
          </div>
        </main>
      </div>

      <Footer />
    </div>
  );
}

function Header() {
  return (
    <header className="bg-surface-container-lowest text-primary w-full top-0 sticky border-b border-outline-variant z-50">
      <div className="flex justify-between items-center px-8 h-16 w-full max-w-[1440px] mx-auto">
        <div className="flex items-center gap-8">
          <h1 className="text-xl font-bold text-primary cursor-pointer">TaskOps Pro</h1>
          <nav className="hidden md:flex items-center gap-6 text-sm">
            <a className="text-primary border-b-2 border-primary pb-1" href="#">Dashboard</a>
            <a className="text-on-surface-variant hover:text-primary transition-colors" href="#">Projects</a>
            <a className="text-on-surface-variant hover:text-primary transition-colors" href="#">Team</a>
            <a className="text-on-surface-variant hover:text-primary transition-colors" href="#">Reports</a>
          </nav>
        </div>
        <div className="flex items-center gap-4">
          <div className="relative hidden lg:block">
            <span className="material-symbols-outlined absolute left-3 top-1/2 -translate-y-1/2 text-on-surface-variant text-[20px]">search</span>
            <input
              className="bg-surface-container border border-outline-variant rounded-lg pl-10 pr-4 py-1.5 text-sm focus:outline-none focus:ring-1 focus:ring-primary w-64 placeholder:text-on-surface-variant/50"
              placeholder="Search tasks..."
              type="text"
            />
          </div>
          <div className="flex items-center gap-2">
            <button className="p-2 text-on-surface-variant hover:text-primary transition-colors">
              <span className="material-symbols-outlined">notifications</span>
            </button>
            <button className="p-2 text-on-surface-variant hover:text-primary transition-colors">
              <span className="material-symbols-outlined">settings</span>
            </button>
            <div className="h-8 w-8 rounded-full bg-primary-container flex items-center justify-center ml-2 border border-outline-variant">
              <span className="material-symbols-outlined text-primary text-[20px]">person</span>
            </div>
          </div>
        </div>
      </div>
    </header>
  );
}

function Footer() {
  return (
    <footer className="bg-surface-container-lowest border-t border-outline-variant w-full">
      <div className="flex flex-col md:flex-row justify-between items-center px-8 py-6 w-full max-w-[1440px] mx-auto gap-4">
        <div className="flex flex-col gap-1">
          <span className="font-mono text-xs font-bold text-on-surface">TaskOps Pro</span>
          <p className="font-mono text-[10px] text-on-surface-variant opacity-70">© 2024 TaskOps Pro. Built with React 19.</p>
        </div>
        <div className="flex gap-6 font-mono text-[10px]">
          <a className="text-on-surface-variant hover:text-primary transition-colors" href="#">Privacy Policy</a>
          <a className="text-on-surface-variant hover:text-primary transition-colors" href="#">Terms of Service</a>
          <a className="text-on-surface-variant hover:text-primary transition-colors" href="#">Support</a>
        </div>
      </div>
    </footer>
  );
}
