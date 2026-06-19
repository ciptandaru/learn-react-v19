# Apa yang Baru di React 19? — Panduan Lengkap dengan Contoh Kode

Project ini berisi **2 versi** aplikasi task management yang **tampilannya persis sama**, tapi logic-nya beda:

| Folder | Pendekatan | Hooks yang dipakai |
|---|---|---|
| `learn-react-v19/` | React 19 (hooks baru) | `use()`, `useOptimistic`, `useActionState`, `useTransition` |
| `without-new-hooks/` | React 18 style (cara lama) | `useState`, `useEffect`, `onSubmit` |

Jalankan keduanya bersamaan, buka browser berdampingan — rasakan langsung perbedaan UX-nya.

## Cara Jalankan

```bash
# Terminal 1 — versi hooks baru
cd learn-react-v19 && npm install && npm run dev

# Terminal 2 — versi tanpa hooks baru
cd without-new-hooks && npm install && npm run dev
```

## Tech Stack

- **React 19** + **TypeScript** (strict mode)
- **Tailwind CSS v4** — Material Design 3 theme
- **Vite** — Build tool & dev server
- **Dummy API** — Simulasi server delay + 20% chance error untuk demo rollback

## Struktur File

File yang **sama persis** di kedua folder: `Sidebar.tsx`, `MetricsBar.tsx`, `RightPanel.tsx`, `todoApi.ts`, `todo.ts`, `index.css`, `main.tsx`.

File yang **berbeda** (logic beda, tampilan sama):

| File | `learn-react-v19/` | `without-new-hooks/` |
|---|---|---|
| `App.tsx` | `use()` + `Suspense` | `useEffect` + `useState` × 2 |
| `TodoForm.tsx` | `useActionState` + `<form action>` | `useState` × 3 + `onSubmit` + `e.preventDefault` |
| `TodoList.tsx` | `useOptimistic` + `useTransition` | `useState` saja, await lalu setState |
| `TodoItem.tsx` | `useTransition` (async) | `useState` × 2 + try/finally manual |

---

## Dummy API — Simulasi Server

> **Sumber:** `learn-react-v19/src/api/todoApi.ts` (line 1–48) — file ini **sama persis** di kedua folder.

API dummy yang mensimulasikan server dengan delay dan random error:

```ts
// todoApi.ts — line 12–14
function delay(ms = 500): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

// line 16–18: fetchTodos() — delay 800ms
export async function fetchTodos(): Promise<Todo[]> {
  await delay(800);
  return [...todos];
}

// line 28–41: toggleTodo() — delay 2 detik + 20% chance gagal
export async function toggleTodo(id: number): Promise<Todo> {
  await delay(2000);
  if (Math.random() < 0.2) {
    throw new Error("Server error: gagal update todo!");
  }
  // ...update data
}
```

Delay dan random error ini yang bikin perbedaan antara kedua versi terasa jelas.

---

## TypeScript Types

> **Sumber:** `learn-react-v19/src/types/todo.ts` (line 1–16) — file ini **sama persis** di kedua folder.

```ts
// todo.ts — line 1–16
export type Priority = "high" | "medium" | "low";

export interface Todo {
  id: number;
  text: string;
  completed: boolean;
  pending?: boolean;      // hanya dipakai oleh useOptimistic
  category?: string;
  priority?: Priority;
  due?: string;
}

export type OptimisticAction =
  | { type: "add"; todo: Todo }
  | { type: "toggle"; id: number }
  | { type: "delete"; id: number };
```

> **Catatan:** Field `pending` dan type `OptimisticAction` hanya dipakai di versi `learn-react-v19/`. Versi `without-new-hooks/` tidak mengimport `OptimisticAction`.

---

## 1. `use()` + `Suspense` — Fetch Data Tanpa useEffect

### Masalahnya

Di React 18, mengambil data dari server butuh **3 hal sekaligus**: `useState` untuk data, `useState` untuk loading, dan `useEffect` untuk fetch. Banyak boilerplate untuk hal yang sesederhana "ambil data, tampilkan".

### Cara Lama (React 18 style)

> **Sumber:** `without-new-hooks/src/App.tsx` — line 1–55

```tsx
// without-new-hooks/src/App.tsx

// line 1: import hooks lama
import { useState, useEffect } from "react";

// line 7: import type manual (karena perlu untuk useState generic)
import type { Todo } from "./types/todo.ts";

// line 12–21: di dalam component — 3 langkah manual
export default function App() {
  // line 13: state untuk data
  const [todos, setTodos] = useState<Todo[] | null>(null);
  // line 14: state untuk loading
  const [loading, setLoading] = useState(true);

  // line 16–21: useEffect untuk fetch
  useEffect(() => {
    fetchTodos().then((data) => {
      setTodos(data);       // line 18: simpan data
      setLoading(false);    // line 19: matikan loading
    });
  }, []);

  // line 36–43: di JSX, harus cek loading manual
  {loading || !todos ? (
    <div>Loading spinner...</div>
  ) : (
    <TodoList initialTodos={todos} />
  )}
}
```

**Total:** 2 `useState` + 1 `useEffect` + kondisional loading manual di JSX.

### Cara Baru (React 19)

> **Sumber:** `learn-react-v19/src/App.tsx` — line 1–50

```tsx
// learn-react-v19/src/App.tsx

// line 1: import hooks baru
import { Suspense, use } from "react";

// line 8: promise dibuat SEKALI di luar component
const todosPromise: Promise<Todo[]> = fetchTodos();

// line 10–13: component — cuma 1 baris!
function TodoApp() {
  // line 11: use() "menunggu" promise, Suspense handle loading
  const initialTodos = use(todosPromise);
  return <TodoList initialTodos={initialTodos} />;
}

// line 15–50: di JSX — Suspense jadi "ruang tunggu"
export default function App() {
  return (
    // line 29–38: Suspense otomatis tampilkan fallback selama data belum siap
    <Suspense
      fallback={
        <div>Loading spinner...</div>
      }
    >
      <TodoApp />
    </Suspense>
  );
}
```

**Total:** 0 `useState`, 0 `useEffect`. Cuma **1 baris** `use(todosPromise)`.

### Perbandingan Side by Side

| Aspek | `without-new-hooks/src/App.tsx` | `learn-react-v19/src/App.tsx` |
|---|---|---|
| **Import** | `useState, useEffect` (line 1) | `Suspense, use` (line 1) |
| **State management** | 2 × `useState` (line 13–14) | 0 `useState` |
| **Data fetching** | `useEffect` + callback (line 16–21) | `use(todosPromise)` (line 11) |
| **Loading check** | `{loading \|\| !todos ? ... : ...}` (line 36) | `<Suspense fallback={...}>` (line 29) |
| **Total boilerplate** | ~10 baris | ~1 baris |

### Cara Kerja `use()` + `Suspense`

```
1. App dibuka → todosPromise = fetchTodos()  (promise dibuat sekali)
2. TodoApp render → use(todosPromise)
3. Data belum siap → React "pause" component
4. <Suspense> tampilkan fallback (loading spinner)
5. 800ms kemudian → data siap
6. React render ulang TodoApp → use() return data
7. Suspense ganti spinner dengan konten asli
```

### Kenapa Promise Harus di Luar Component?

```tsx
// ✅ BENAR — di luar (line 8 di learn-react-v19/src/App.tsx)
const todosPromise = fetchTodos();  // dipanggil SEKALI

// ❌ SALAH — di dalam component
function TodoApp() {
  const todosPromise = fetchTodos(); // dipanggil SETIAP RENDER → infinite loop!
  const todos = use(todosPromise);
}
```

### `use()` Bukan Cuma Untuk Promise

`use()` juga bisa baca **Context** (pengganti `useContext`), dan punya keunggulan besar: **boleh dipanggil di dalam `if`**.

```tsx
// ❌ useContext TIDAK BOLEH di dalam if
if (isLoggedIn) {
  const user = useContext(UserContext); // ERROR!
}

// ✅ use() BOLEH di dalam if
if (isLoggedIn) {
  const user = use(UserContext); // OK!
}
```

### Kapan Pakai Mana?

| Kebutuhan | Pakai |
|---|---|
| Fetch data saat pertama render | `use()` + `Suspense` |
| Fetch data saat state/props berubah | `useEffect` atau library (TanStack Query) |
| Event listener (scroll, resize) | `useEffect` |
| Timer (setTimeout, setInterval) | `useEffect` |
| Subscribe WebSocket | `useEffect` |

---

## 2. `useOptimistic` — Update UI Langsung, Rollback Otomatis

### Masalahnya

Tanpa optimistic update, user harus **nunggu server** sebelum UI berubah:

```
Klik centang → ......2 detik...... → checkbox baru berubah
```

### Cara Lama (React 18 style)

> **Sumber:** `without-new-hooks/src/components/TodoList.tsx` — line 1–101

```tsx
// without-new-hooks/src/components/TodoList.tsx

// line 1: hanya useState
import { useState } from "react";

// line 14–16: hanya 2 state biasa
export default function TodoList({ initialTodos }: TodoListProps) {
  const [todos, setTodos] = useState<Todo[]>(initialTodos);  // line 15
  const [error, setError] = useState<string | null>(null);    // line 16

  // line 18–21: handleAdd — nunggu server selesai, baru update UI
  async function handleAdd(text: string, priority: Priority): Promise<void> {
    const newTodo = await addTodo(text, priority);  // ❌ nunggu 1 detik
    setTodos((prev) => [...prev, newTodo]);          // baru muncul di UI
  }

  // line 23–37: handleToggle — nunggu server selesai, baru update
  async function handleToggle(id: number): Promise<void> {
    setError(null);
    try {
      await toggleTodo(id);                          // ❌ nunggu 2 detik
      setTodos((prev) =>
        prev.map((t) =>
          t.id === id ? { ...t, completed: !t.completed } : t
        )
      );
    } catch {
      setError(`Failed to update "..." — try again.`);  // error manual
    }
  }

  // line 83: render langsung dari todos (bukan optimistic)
  {todos.map((todo) => <TodoItem ... />)}
}
```

**Masalah utama:**
- User klik centang → UI **diam 2 detik** → baru checkbox berubah
- Kalau server gagal → harus tulis kode rollback sendiri
- Todo baru: nunggu 1 detik baru muncul

### Cara Baru (React 19)

> **Sumber:** `learn-react-v19/src/components/TodoList.tsx` — line 1–132

```tsx
// learn-react-v19/src/components/TodoList.tsx

// line 1: import hooks baru
import { useState, useOptimistic, useTransition } from "react";

// line 11–34: setup useOptimistic
export default function TodoList({ initialTodos }: TodoListProps) {
  const [todos, setTodos] = useState<Todo[]>(initialTodos);      // line 12
  const [error, setError] = useState<string | null>(null);        // line 13
  const [, startTransition] = useTransition();                    // line 14

  // line 16–34: useOptimistic dengan reducer
  const [optimisticTodos, addOptimistic] = useOptimistic<Todo[], OptimisticAction>(
    todos,      // state asli (source of truth)
    (currentTodos, action) => {
      switch (action.type) {
        case "add":
          return [...currentTodos, { ...action.todo, pending: true }];
        case "toggle":
          return currentTodos.map((t) =>
            t.id === action.id
              ? { ...t, completed: !t.completed, pending: true }  // line 25
              : t
          );
        case "delete":
          return currentTodos.filter((t) => t.id !== action.id);
        default:
          return currentTodos;
      }
    }
  );

  // line 36–44: handleAdd — UI langsung berubah
  async function handleAdd(text: string, priority: Priority): Promise<void> {
    const tempTodo: Todo = { id: Date.now(), text, completed: false, ... };
    addOptimistic({ type: "add", todo: tempTodo });  // ✅ langsung muncul!

    const newTodo = await addTodo(text, priority);    // server di belakang
    startTransition(() => {
      setTodos((prev) => [...prev, newTodo]);          // confirm
    });
  }

  // line 46–64: handleToggle — UI langsung + rollback otomatis
  async function handleToggle(id: number): Promise<void> {
    setError(null);
    addOptimistic({ type: "toggle", id });  // ✅ checkbox langsung berubah!

    try {
      await toggleTodo(id);                  // server 2 detik di belakang
      startTransition(() => {
        setTodos((prev) =>
          prev.map((t) =>
            t.id === id ? { ...t, completed: !t.completed } : t
          )
        );
      });
    } catch {
      // ✅ TIDAK PERLU kode rollback! otomatis balik ke state asli
      setError(`Failed to update "..." — try again.`);
    }
  }

  // line 114: render pakai optimisticTodos, BUKAN todos
  {optimisticTodos.map((todo) => <TodoItem ... />)}
}
```

### Perbandingan Side by Side

| Aspek | `without-new-hooks/` TodoList.tsx | `learn-react-v19/` TodoList.tsx |
|---|---|---|
| **Import** | `useState` (line 1) | `useState, useOptimistic, useTransition` (line 1) |
| **State** | 2 × `useState` (line 15–16) | 2 × `useState` + `useOptimistic` + `useTransition` (line 12–34) |
| **handleAdd** | `await` lalu `setTodos` (line 18–21) | `addOptimistic` lalu `await` (line 36–44) |
| **handleToggle** | `await` lalu `setTodos` (line 23–37) | `addOptimistic` lalu `await` (line 46–64) |
| **Render source** | `todos.map(...)` (line 83) | `optimisticTodos.map(...)` (line 114) |
| **Rollback saat error** | Harus tulis manual | **Otomatis** (0 baris) |

### Visualisasi Alur `useOptimistic`

```
                    ┌─────────────────────────────┐
                    │  todos (state asli)          │
                    │  ☐ Belajar React 19          │
                    └──────────┬──────────────────-┘
                               │
                    User klik centang
                               │
                    ┌──────────▼──────────────────-┐
                    │  optimisticTodos (UI)         │
                    │  ☑ Belajar React 19           │
                    │    └─ badge: "Saving..."      │
                    └──────────┬──────────────────-─┘
                               │
                   Server processing (2 detik)...
                               │
              ┌────────────────┴────────────────┐
              │                                 │
        Server SUKSES                     Server GAGAL
              │                                 │
     setTodos() dipanggil              setTodos() TIDAK dipanggil
              │                                 │
     ┌────────▼────────────┐           ┌────────▼────────────┐
     │ todos berubah       │           │ todos TIDAK berubah  │
     │ ☑ Belajar React     │           │ ☐ Belajar React      │
     │ optimistic sync     │           │ optimistic ROLLBACK  │
     │ badge hilang        │           │ checkbox balik ☐     │
     └─────────────────────┘           └──────────────────────┘
```

**Kenapa rollback otomatis?** `useOptimistic` selalu mengikuti state asli (`todos`). Kalau `todos` tidak berubah (karena `setTodos` tidak dipanggil saat error), `optimisticTodos` otomatis kembali ke nilai `todos` yang lama.

### Perbandingan UX yang Dirasakan User

| Skenario | Tanpa `useOptimistic` | Dengan `useOptimistic` |
|---|---|---|
| Klik centang | Nunggu 2 detik | **Langsung** berubah |
| Selama nunggu | Checkbox diam | Badge "Saving..." muncul |
| Server sukses | Baru berubah | Badge hilang |
| Server gagal (20%) | Error message saja | Checkbox **otomatis balik** |
| Kode rollback | Harus tulis sendiri | **0 baris** |

---

## 3. `useActionState` + `<form action>` — Handle Form Tanpa Ribet

### Masalahnya

Di React 18, form sederhana butuh **3 useState** + `e.preventDefault()` + atur loading/error/reset **semua manual**.

### Cara Lama (React 18 style)

> **Sumber:** `without-new-hooks/src/components/TodoForm.tsx` — line 1–118

```tsx
// without-new-hooks/src/components/TodoForm.tsx

// line 1: hanya useState
import { useState } from "react";

// line 17–41: di dalam component — 4 state + handleSubmit manual
export default function TodoForm({ onAdd }: TodoFormProps) {
  const [text, setText] = useState("");                              // line 18
  const [error, setError] = useState<string | null>(null);           // line 19
  const [isPending, setIsPending] = useState(false);                 // line 20
  const [selectedPriority, setSelectedPriority] = useState("medium"); // line 21

  // line 23–41: handleSubmit — semua manual
  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();           // line 24: wajib! lupa = halaman reload

    if (!text.trim()) {
      setError("Task name cannot be empty!");  // line 27: set error manual
      return;
    }

    setError(null);               // line 31: clear error manual
    setIsPending(true);           // line 32: set loading manual
    try {
      await onAdd(text, selectedPriority);
      setText("");                // line 35: reset input manual
    } catch {
      setError("Failed to add task.");
    } finally {
      setIsPending(false);        // line 39: matikan loading manual
    }
  }

  // line 45: form pakai onSubmit
  <form onSubmit={handleSubmit}>
    // line 50–51: controlled input (value + onChange)
    <input value={text} onChange={(e) => setText(e.target.value)} ... />
}
```

**Total:** 4 `useState` + `e.preventDefault` + manual loading/error/reset.

### Cara Baru (React 19)

> **Sumber:** `learn-react-v19/src/components/TodoForm.tsx` — line 1–108

```tsx
// learn-react-v19/src/components/TodoForm.tsx

// line 1: import hooks baru
import { useActionState, useState } from "react";

// line 18–32: di dalam component
export default function TodoForm({ onAdd }: TodoFormProps) {
  // line 19: hanya 1 useState (untuk priority, bukan form data)
  const [selectedPriority, setSelectedPriority] = useState<Priority>("medium");

  // line 21–28: action function — dipanggil saat form submit
  async function addAction(_prevState: FormState, formData: FormData): Promise<FormState> {
    const text = formData.get("todo") as string;  // line 22: ambil dari FormData
    if (!text.trim()) {
      return { error: "Task name cannot be empty!" };  // line 24: return = state baru
    }
    await onAdd(text, selectedPriority);
    return { error: null };   // line 27: sukses
  }

  // line 30–32: useActionState — 1 hook, dapat 3 hal
  const [state, formAction, isPending] = useActionState(addAction, {
    error: null,
  });

  // line 36: form pakai action (bukan onSubmit)
  <form action={formAction}>
    // line 41: uncontrolled input (name saja, tanpa value + onChange)
    <input name="todo" ... />
    // line 53: isPending otomatis dari React
    {isPending ? "Adding..." : "Add"}
    // line 97–100: error dari state
    {state?.error && <span>⚠ {state.error}</span>}
}
```

### Perbandingan Side by Side

| Aspek | `without-new-hooks/` TodoForm.tsx | `learn-react-v19/` TodoForm.tsx |
|---|---|---|
| **Import** | `useState` (line 1) | `useActionState, useState` (line 1) |
| **useState count** | **4** — text, error, isPending, priority (line 18–21) | **1** — priority saja (line 19) |
| **Form handler** | `handleSubmit` manual (line 23–41) | `addAction` function (line 21–28) |
| **`e.preventDefault`** | Wajib (line 24) | **Tidak perlu** |
| **Input style** | Controlled: `value={text} onChange={...}` (line 50–51) | Uncontrolled: `name="todo"` (line 41) |
| **Loading state** | `setIsPending(true/false)` manual (line 32, 39) | `isPending` otomatis (line 30) |
| **Error state** | `setError(...)` manual (line 27, 37) | `return { error: "..." }` (line 24) |
| **Reset input** | `setText("")` manual (line 35) | **Otomatis** setelah action selesai |
| **Form tag** | `<form onSubmit={handleSubmit}>` (line 45) | `<form action={formAction}>` (line 36) |

### Cara Kerja `useActionState`

```
User klik "Add"
       │
       ▼
formAction dipanggil oleh React
       │
       ├── isPending = true  (button berubah "Adding...")
       ▼
addAction(prevState, formData) jalan
       │
       ├── formData.get("todo") → ambil isi input
       ├── text kosong? → return { error: "..." } → state.error terisi
       ▼
await onAdd(text, priority) ← nunggu server
       │
       ▼
return { error: null } ← sukses!
       │
       ├── state = { error: null }
       ├── isPending = false
       └── Form otomatis reset
```

### `<form action>` — Form Jadi Lebih Mudah

Saat kamu passing function ke atribut `action`, React otomatis:
1. **Cegah reload** — tidak perlu `e.preventDefault()`
2. **Kumpulkan data** — semua input ber-`name` masuk ke `FormData`
3. **Panggil function** — dengan `FormData` sebagai parameter

```tsx
// ❌ React 18 — butuh e.preventDefault + controlled input
<form onSubmit={(e) => { e.preventDefault(); handleSubmit(); }}>
  <input value={text} onChange={(e) => setText(e.target.value)} />

// ✅ React 19 — langsung action
<form action={formAction}>
  <input name="todo" />
```

### `prevState` Itu Buat Apa?

Parameter pertama action isinya **hasil return dari action sebelumnya**:

```tsx
async function action(prevState, formData) {
  // Submit pertama:  prevState = { error: null }  (initial state)
  // Submit kedua:    prevState = hasil return submit pertama
  // Submit ketiga:   prevState = hasil return submit kedua
}
```

---

## 4. `useTransition` (Async) — Loading Per Aksi, Otomatis

### Apa yang Berubah di React 19?

Di React 18, `startTransition` hanya bisa wrap fungsi **sync**. Kalau mau async, harus atur loading manual. Di React 19, `startTransition` **langsung support async**.

### Cara Lama (React 18 style)

> **Sumber:** `without-new-hooks/src/components/TodoItem.tsx` — line 1–132

```tsx
// without-new-hooks/src/components/TodoItem.tsx

// line 1: hanya useState
import { useState } from "react";

// line 25–45: di dalam component
export default function TodoItem({ todo, onToggle, onDelete }: TodoItemProps) {
  // line 26–27: 2 useState untuk loading manual
  const [isToggling, setIsToggling] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);

  // line 29–36: handleToggle — loading manual dengan try/finally
  async function handleToggle() {
    setIsToggling(true);              // line 30: set loading manual
    try {
      await onToggle(todo.id);
    } finally {
      setIsToggling(false);           // line 34: matikan loading manual
    }
  }

  // line 38–45: handleDelete — pattern yang sama
  async function handleDelete() {
    setIsDeleting(true);              // line 39: set loading manual
    try {
      await onDelete(todo.id);
    } finally {
      setIsDeleting(false);           // line 43: matikan loading manual
    }
  }

  // line 86–89: Badge loading dari isToggling state
  {isToggling ? (
    <span>Loading...</span>
  ) : isCompleted ? (
    <span>Completed</span>
  ) : ...}
}
```

**Total:** 2 `useState` + 2 `try/finally` + 4 kali `setLoading` manual.

### Cara Baru (React 19)

> **Sumber:** `learn-react-v19/src/components/TodoItem.tsx` — line 1–124

```tsx
// learn-react-v19/src/components/TodoItem.tsx

// line 1: import useTransition
import { useTransition } from "react";

// line 22–36: di dalam component
export default function TodoItem({ todo, onToggle, onDelete }: TodoItemProps) {
  // line 23–24: 2 useTransition terpisah (track loading masing-masing)
  const [isToggling, startToggle] = useTransition();
  const [isDeleting, startDelete] = useTransition();

  // line 26–30: handleToggle — async langsung di dalam startTransition!
  function handleToggle() {
    startToggle(async () => {
      await onToggle(todo.id);     // isPending otomatis true/false
    });
  }

  // line 32–36: handleDelete — pattern yang sama
  function handleDelete() {
    startDelete(async () => {
      await onDelete(todo.id);
    });
  }

  // line 78–81: Badge dari todo.pending (set oleh useOptimistic)
  {isPending ? (
    <span>Saving...</span>       // "Saving..." bukan "Loading..."
  ) : isCompleted ? (
    <span>Completed</span>
  ) : ...}
}
```

### Perbandingan Side by Side

| Aspek | `without-new-hooks/` TodoItem.tsx | `learn-react-v19/` TodoItem.tsx |
|---|---|---|
| **Import** | `useState` (line 1) | `useTransition` (line 1) |
| **Loading state** | 2 × `useState` manual (line 26–27) | 2 × `useTransition` (line 23–24) |
| **handleToggle** | `setIsToggling(true)` + try/finally (line 29–36) | `startToggle(async () => {...})` (line 26–30) |
| **handleDelete** | `setIsDeleting(true)` + try/finally (line 38–45) | `startDelete(async () => {...})` (line 32–36) |
| **Baris kode handler** | 16 baris (line 29–45) | 10 baris (line 26–36) |
| **`setLoading` manual** | 4 kali | **0** — otomatis |
| **`try/finally`** | Wajib | **Tidak perlu** |
| **Badge text** | "Loading..." (line 88) | "Saving..." (line 80) |

### Kenapa 2 `useTransition` Terpisah?

```tsx
const [isToggling, startToggle] = useTransition();  // untuk centang
const [isDeleting, startDelete] = useTransition();   // untuk hapus
```

Supaya bisa tahu **mana yang sedang loading**:

```
User klik centang:  isToggling=true, isDeleting=false → checkbox disabled
User klik hapus:    isToggling=false, isDeleting=true → tombol jadi hourglass
```

Kalau pakai 1 `useTransition`, tidak bisa bedakan mana yang sedang proses.

### `useTransition` vs `useActionState`

| | `useActionState` | `useTransition` |
|---|---|---|
| **Untuk** | Form (`<form>`) | Aksi apapun (klik, centang, swipe) |
| **Handle** | formData + state + pending | Hanya pending |
| **Contoh** | Tambah todo lewat form | Centang checkbox, hapus todo |

---

## Ringkasan Perbandingan Total

| | `without-new-hooks/` | `learn-react-v19/` |
|---|---|---|
| **useState** total | **8+** (todos, loading, text, error, isPending, isToggling, isDeleting, priority) | **3** (todos, error, priority) |
| **useEffect** | 1 (App.tsx line 16) | **0** |
| **useOptimistic** | 0 | 1 (TodoList.tsx line 16) |
| **useActionState** | 0 | 1 (TodoForm.tsx line 30) |
| **useTransition** | 0 | 3 (TodoList.tsx line 14, TodoItem.tsx line 23–24) |
| **`e.preventDefault`** | Wajib (TodoForm.tsx line 24) | **Tidak perlu** |
| **`setLoading` manual** | Di mana-mana | **Otomatis** |
| **Kecepatan UI centang** | Nunggu 2 detik | **Langsung** (0 detik) |
| **Rollback saat gagal** | Harus tulis sendiri | **Otomatis** |

---

## Referensi File Lengkap

### File yang Berbeda (Logic Beda)

| File | Folder | Line | Hooks/Pattern Utama |
|---|---|---|---|
| `App.tsx` | `learn-react-v19/src/` | 1–108 | `use()` (line 11), `Suspense` (line 29–38) |
| `App.tsx` | `without-new-hooks/src/` | 1–113 | `useState` × 2 (line 13–14), `useEffect` (line 16–21) |
| `TodoList.tsx` | `learn-react-v19/src/components/` | 1–132 | `useOptimistic` (line 16–34), `useTransition` (line 14), `addOptimistic` (line 38, 48, 68) |
| `TodoList.tsx` | `without-new-hooks/src/components/` | 1–101 | `useState` × 2 (line 15–16), await lalu setState (line 19–20, 26–31) |
| `TodoForm.tsx` | `learn-react-v19/src/components/` | 1–108 | `useActionState` (line 30–32), `<form action>` (line 36), `addAction` (line 21–28) |
| `TodoForm.tsx` | `without-new-hooks/src/components/` | 1–118 | `useState` × 4 (line 18–21), `onSubmit` (line 45), `e.preventDefault` (line 24) |
| `TodoItem.tsx` | `learn-react-v19/src/components/` | 1–124 | `useTransition` × 2 (line 23–24), `startToggle(async)` (line 27–29), `startDelete(async)` (line 33–35) |
| `TodoItem.tsx` | `without-new-hooks/src/components/` | 1–132 | `useState` × 2 (line 26–27), try/finally manual (line 29–36, 38–45) |

### File yang Sama Persis di Kedua Folder

| File | Path | Line | Deskripsi |
|---|---|---|---|
| `todoApi.ts` | `src/api/todoApi.ts` | 1–48 | Dummy API: `fetchTodos` (line 16), `addTodo` (line 21), `toggleTodo` (line 28), `deleteTodo` (line 43) |
| `todo.ts` | `src/types/todo.ts` | 1–16 | TypeScript types: `Priority` (line 1), `Todo` (line 3), `OptimisticAction` (line 13) |
| `Sidebar.tsx` | `src/components/Sidebar.tsx` | 1–65 | Sidebar navigasi kategori |
| `MetricsBar.tsx` | `src/components/MetricsBar.tsx` | 1–35 | Metrics cards dashboard |
| `RightPanel.tsx` | `src/components/RightPanel.tsx` | 1–66 | Project status + team panel |
| `index.css` | `src/index.css` | 1–95 | Tailwind theme (Material Design 3) |
| `main.tsx` | `src/main.tsx` | 1–11 | Entry point React |

---

## Hal Lain yang Berubah di React 19

| Fitur | Penjelasan |
|---|---|
| **ref sebagai prop** | Tidak perlu `forwardRef` lagi, `ref` bisa langsung jadi prop biasa |
| **Metadata di component** | Bisa pakai `<title>`, `<meta>`, `<link>` langsung di component |
| **Stylesheet support** | `<link rel="stylesheet">` di component, React atur loading-nya |
| **`ref` callback cleanup** | `ref` callback sekarang bisa return cleanup function |
| **Server Components** | Component yang render di server (butuh framework seperti Next.js) |
| **Server Actions** | Function yang jalan di server, dipanggil dari client |

---

## Coba Sendiri!

1. **Centang task** — hooks baru: langsung berubah. Tanpa: nunggu 2 detik.
2. **Tambah task** — hooks baru: langsung muncul. Tanpa: nunggu 1 detik.
3. **Server gagal** (20% chance) — hooks baru: checkbox otomatis balik. Tanpa: cuma error message.
4. **Submit form kosong** — kedua versi tampilkan error, tapi hooks baru lebih ringkas.
