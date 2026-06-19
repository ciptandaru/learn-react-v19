import type { Todo, Priority } from "../types/todo";

let todos: Todo[] = [
  { id: 1, text: "Project Alpha Final Review", completed: false, category: "Work", priority: "high", due: "Due Today" },
  { id: 2, text: "Client Onboarding Documentation", completed: false, category: "Work", priority: "medium", due: "Due Tomorrow" },
  { id: 3, text: "Team Sync Preparation", completed: true, category: "Internal", priority: "low", due: "2 hours ago" },
  { id: 4, text: "Update API Integration Tests", completed: false, category: "Work", priority: "high", due: "Due Friday" },
];

let nextId = 5;

function delay(ms = 500): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

export async function fetchTodos(): Promise<Todo[]> {
  await delay(800);
  return [...todos];
}

export async function addTodo(text: string, priority: Priority): Promise<Todo> {
  await delay(1000);
  const newTodo: Todo = { id: nextId++, text, completed: false, category: "Work", priority, due: "No due date" };
  todos = [...todos, newTodo];
  return newTodo;
}

export async function toggleTodo(id: number): Promise<Todo> {
  await delay(2000);

  if (Math.random() < 0.2) {
    throw new Error("Server error: gagal update todo!");
  }

  todos = todos.map((todo) =>
    todo.id === id ? { ...todo, completed: !todo.completed } : todo,
  );
  const found = todos.find((todo) => todo.id === id);
  if (!found) throw new Error(`Todo with id ${id} not found`);
  return found;
}

export async function deleteTodo(id: number): Promise<number> {
  await delay(500);
  todos = todos.filter((todo) => todo.id !== id);
  return id;
}
