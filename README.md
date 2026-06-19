# TaskOps Pro - Belajar React 19

Dashboard task management profesional untuk belajar fitur-fitur baru di React 19.

> **Ada 2 versi project ini:**
> - `learn-react-v19/` — **Dengan** hooks baru React 19 (folder ini)
> - `without-new-hooks/` — **Tanpa** hooks baru, tampilan sama, logic cara lama
>
> Jalankan keduanya bersamaan untuk bandingkan perbedaan UX-nya.

## Cara Jalankan

```bash
npm install
npm run dev
```

Buka `http://localhost:5173` di browser.

### Bandingkan dengan Versi Tanpa Hooks Baru

```bash
# Terminal 1 — versi ini (hooks baru)
cd learn-react-v19 && npm run dev

# Terminal 2 — versi tanpa hooks baru
cd without-new-hooks && npm run dev
```

Buka kedua browser berdampingan, centang task — rasakan bedanya.

## Tech Stack

- **React 19** — Hooks baru: `use()`, `useOptimistic`, `useActionState`, `useTransition`
- **TypeScript** — Strict mode, semua component typed
- **Tailwind CSS v4** — Utility-first styling dengan custom Material Design 3 theme
- **Vite** — Build tool & dev server
- **Dummy API** — Simulasi server delay + 20% chance error untuk demo rollback

## Struktur File

```
src/
├── api/todoApi.ts          # Dummy backend (delay + random error)
├── types/todo.ts           # TypeScript interfaces (Todo, OptimisticAction)
├── App.tsx                 # Layout utama + use() + Suspense
├── components/
│   ├── Sidebar.tsx         # Sidebar kategori
│   ├── MetricsBar.tsx      # Metrics cards (stats dashboard)
│   ├── TodoForm.tsx        # Form input — useActionState + <form action>
│   ├── TodoList.tsx        # Task list — useOptimistic
│   ├── TodoItem.tsx        # Task row — useTransition (async)
│   └── RightPanel.tsx      # Project status + team panel
└── index.css               # Tailwind theme (Material Design 3 colors)
```

## Fitur React 19 yang Dipakai

| File | Hook | Fungsi |
|------|------|--------|
| `App.tsx` | `use()` + `Suspense` | Fetch data awal tanpa useEffect |
| `TodoForm.tsx` | `useActionState` + `<form action>` | Handle form submit + loading + error |
| `TodoList.tsx` | `useOptimistic` | Update UI langsung tanpa nunggu server |
| `TodoItem.tsx` | `useTransition` (async) | Toggle & delete dengan async transition |

---

## Perbandingan: Dengan vs Tanpa Hooks Baru

> Project ini punya **2 folder** — tampilan **persis sama**, yang beda cuma logic-nya.
>
> | Folder | Hooks yang dipakai | Pengalaman user |
> |---|---|---|
> | `learn-react-v19/` | `use()`, `useOptimistic`, `useActionState`, `useTransition` | UI cepat, rollback otomatis |
> | `without-new-hooks/` | `useState`, `useEffect`, `onSubmit` | UI lambat, semua manual |

### Cara Tes Perbedaannya

Jalankan kedua folder bersamaan, buka berdampingan:

1. **Centang task** — hooks baru: langsung berubah. Tanpa: nunggu 2 detik.
2. **Tambah task** — hooks baru: langsung muncul. Tanpa: nunggu 1 detik.
3. **Server gagal** (20% chance) — hooks baru: checkbox otomatis balik. Tanpa: cuma error message.

---

### 1. Fetch Data — `App.tsx`

**`without-new-hooks/` — useEffect + useState × 2:**

```tsx
const [todos, setTodos] = useState<Todo[] | null>(null);  // state 1
const [loading, setLoading] = useState(true);              // state 2

useEffect(() => {                                          // effect
  fetchTodos().then((data) => {
    setTodos(data);
    setLoading(false);
  });
}, []);

// di JSX harus cek manual:
{loading || !todos ? <Spinner /> : <TodoList />}
```

**`learn-react-v19/` — use() + Suspense:**

```tsx
const todosPromise = fetchTodos();

function TodoApp() {
  const initialTodos = use(todosPromise);  // satu baris, selesai
  return <TodoList initialTodos={initialTodos} />;
}

// loading ditangani Suspense otomatis:
<Suspense fallback={<Spinner />}>
  <TodoApp />
</Suspense>
```

**Bedanya:** 3 hal (`useState` × 2 + `useEffect`) jadi **1 baris**. Loading tidak perlu diatur manual — `Suspense` yang handle.

---

### 2. Form Submit — `TodoForm.tsx`

**`without-new-hooks/` — useState × 3 + onSubmit:**

```tsx
const [text, setText] = useState("");              // state 1: input value
const [error, setError] = useState(null);          // state 2: error
const [isPending, setIsPending] = useState(false); // state 3: loading

async function handleSubmit(e: React.FormEvent) {
  e.preventDefault();          // wajib, kalau lupa halaman reload
  if (!text.trim()) { setError("..."); return; }
  setIsPending(true);          // set loading manual
  try {
    await onAdd(text, priority);
    setText("");               // reset input manual
  } catch { setError("..."); }
  finally { setIsPending(false); }  // matikan loading manual
}

<form onSubmit={handleSubmit}>
  <input value={text} onChange={(e) => setText(e.target.value)} />
```

**`learn-react-v19/` — useActionState + \<form action\>:**

```tsx
async function addAction(_prevState: FormState, formData: FormData) {
  const text = formData.get("todo") as string;
  if (!text.trim()) return { error: "..." };
  await onAdd(text, priority);
  return { error: null };
}

const [state, formAction, isPending] = useActionState(addAction, { error: null });

<form action={formAction}>
  <input name="todo" />
```

**Apa yang hilang di versi hooks baru:**

| Yang hilang | Kenapa tidak perlu |
|---|---|
| `e.preventDefault()` | `<form action>` otomatis tidak reload |
| `useState` untuk input | Pakai `name` + `formData.get()` |
| `useState` untuk loading | `isPending` dari `useActionState` |
| `useState` untuk error | `state` dari return action |
| `setText("")` | Form auto-reset setelah action selesai |
| `setIsPending(true/false)` | React atur otomatis |

Dari **3 useState + 8 baris boilerplate** jadi **1 hook + 1 function**.

---

### 3. Centang Todo — `TodoList.tsx`

Ini **perbedaan paling kerasa** dari sisi user.

**`without-new-hooks/` — await lalu setState:**

```tsx
async function handleToggle(id: number) {
  // ❌ UI DIAM selama 2 detik
  await toggleTodo(id);              // nunggu server...
  setTodos(prev => /* update */);    // baru berubah
}
```

```
User klik → ......2 detik...... → checkbox baru berubah
```

**`learn-react-v19/` — useOptimistic:**

```tsx
async function handleToggle(id: number) {
  addOptimistic({ type: "toggle", id });  // ✅ UI LANGSUNG berubah

  try {
    await toggleTodo(id);                  // server di belakang
    setTodos(prev => /* update */);        // confirm
  } catch {
    // tidak perlu apa-apa — otomatis rollback
  }
}
```

```
User klik → checkbox LANGSUNG berubah → server jalan di belakang
```

**Perbandingan per skenario:**

| Skenario | `without-new-hooks/` | `learn-react-v19/` |
|---|---|---|
| Klik centang | Nunggu 2 detik | **Langsung** berubah |
| Selama nunggu | Checkbox diam | Badge "Saving..." |
| Server sukses | Baru berubah | Badge hilang |
| Server gagal | Error message, checkbox tidak berubah | Checkbox **otomatis balik** |
| Kode rollback | Harus tulis sendiri | **0 baris** |

---

### 4. Loading per Tombol — `TodoItem.tsx`

**`without-new-hooks/` — useState manual:**

```tsx
const [isToggling, setIsToggling] = useState(false);
const [isDeleting, setIsDeleting] = useState(false);

async function handleToggle() {
  setIsToggling(true);                  // manual
  try { await onToggle(todo.id); }
  finally { setIsToggling(false); }     // manual
}
```

**`learn-react-v19/` — useTransition:**

```tsx
const [isToggling, startToggle] = useTransition();
const [isDeleting, startDelete] = useTransition();

function handleToggle() {
  startToggle(async () => {
    await onToggle(todo.id);   // isPending otomatis true/false
  });
}
```

**Bedanya:** Tidak perlu `try/finally` + `setLoading(true/false)`. `isToggling` otomatis `true` selama async function jalan, `false` saat selesai.

---

### Ringkasan Total

| | `without-new-hooks/` | `learn-react-v19/` |
|---|---|---|
| **useState** yang dibutuhkan | **8+** (todos, loading, text, error, isPending, isToggling, isDeleting) | **2** (todos, error) |
| **useEffect** | 1 | **0** |
| `e.preventDefault` | Wajib | **Tidak perlu** |
| Kode loading manual | `setLoading(true/false)` di mana-mana | **Otomatis** |
| Kecepatan UI saat centang | **Nunggu 2 detik** | **Langsung** (0 detik) |
| Rollback saat gagal | Harus tulis sendiri | **Otomatis** |

### Struktur File Kedua Folder

**`learn-react-v19/src/`** (hooks baru):
```
App.tsx                 → use() + Suspense
components/
  TodoForm.tsx          → useActionState + <form action>
  TodoList.tsx          → useOptimistic + useTransition
  TodoItem.tsx          → useTransition (async)
  Sidebar.tsx           → sama
  MetricsBar.tsx        → sama
  RightPanel.tsx        → sama
```

**`without-new-hooks/src/`** (cara lama):
```
App.tsx                 → useEffect + useState × 2
components/
  TodoForm.tsx          → useState × 3 + onSubmit + e.preventDefault
  TodoList.tsx          → useState saja, await lalu setState
  TodoItem.tsx          → useState × 2 + try/finally manual
  Sidebar.tsx           → sama
  MetricsBar.tsx        → sama
  RightPanel.tsx        → sama
```

> File yang **sama persis** di kedua folder: `Sidebar.tsx`, `MetricsBar.tsx`, `RightPanel.tsx`, `todoApi.ts`, `todo.ts`, `index.css`, `main.tsx`.

---

## Apa yang Baru di React 19?

### 1. `use()` - Baca Data Tanpa useEffect

#### Masalahnya Apa?

Di React 18, kalau mau ambil data dari server (fetch), kamu harus pakai **3 hal sekaligus**:

1. `useState` untuk simpan datanya
2. `useState` lagi untuk simpan status loading
3. `useEffect` untuk jalankan fetch-nya

Jadinya banyak banget boilerplate (kode yang itu-itu aja, berulang) cuma untuk hal sesimpel "ambil data, terus tampilkan".

**Contoh React 18 — ribet:**

```jsx
import { useState, useEffect } from "react";

function App() {
  const [todos, setTodos] = useState(null);     // 1. state untuk data
  const [loading, setLoading] = useState(true); // 2. state untuk loading

  useEffect(() => {                              // 3. effect untuk fetch
    fetchTodos()
      .then((data) => {
        setTodos(data);
        setLoading(false);
      });
  }, []);

  if (loading) return <p>Loading...</p>;         // 4. handle loading manual
  return <TodoList todos={todos} />;
}
```

Perhatikan: **4 langkah** cuma untuk ambil dan tampilkan data.

#### Solusinya: `use()`

`use()` itu seperti bilang ke React: **"Ini ada promise, tolong tunggu hasilnya, terus kasih ke aku."**

Bayangkan `use()` itu kayak `await`, tapi bisa dipakai **di dalam component**.

**Contoh React 19 — simpel:**

```jsx
import { use, Suspense } from "react";

const todosPromise = fetchTodos(); // promise dibuat di luar component

function TodoApp() {
  const todos = use(todosPromise);   // ✅ satu baris! langsung dapat datanya
  return <TodoList todos={todos} />;
}

function App() {
  return (
    <Suspense fallback={<p>Loading...</p>}>
      <TodoApp />
    </Suspense>
  );
}
```

Dari **4 langkah** jadi **1 baris**. Tidak perlu `useState`, tidak perlu `useEffect`.

#### Cara Kerjanya Step by Step

```
1. App pertama kali dibuka
   │
   ▼
2. todosPromise = fetchTodos()
   Promise dibuat, data belum siap
   │
   ▼
3. TodoApp render → use(todosPromise)
   React: "Oh, datanya belum siap. Aku pause dulu ya."
   │
   ▼
4. <Suspense> menangkap pause ini
   Tampilkan fallback: "Loading..."
   │
   ▼
5. Data selesai di-fetch (800ms kemudian)
   │
   ▼
6. React: "Data sudah siap! Aku render ulang TodoApp."
   use(todosPromise) → return [todo1, todo2, todo3]
   │
   ▼
7. TodoList muncul di layar ✅
   <Suspense> otomatis ganti loading jadi konten asli
```

#### Apa Itu `Suspense`?

`Suspense` itu kayak **ruang tunggu**. Selama data belum siap, dia tampilkan `fallback` (loading spinner, skeleton, teks "Loading...", dll). Begitu data siap, dia otomatis ganti dengan konten asli.

```jsx
<Suspense fallback={<p>Sabar ya, lagi loading...</p>}>
  {/* Semua component di dalam sini yang pakai use() */}
  {/* akan "ditangkap" oleh Suspense kalau datanya belum siap */}
  <TodoApp />
</Suspense>
```

Tanpa `Suspense`, React tidak tahu harus tampilkan apa selagi nunggu data, dan app akan error.

#### Kenapa Promise Harus di Luar Component?

Ini bagian yang sering bikin bingung. Perhatikan:

```jsx
// ✅ BENAR — promise di luar component
const todosPromise = fetchTodos();  // dipanggil SEKALI

function TodoApp() {
  const todos = use(todosPromise);  // baca hasil promise yang sama
  return <TodoList todos={todos} />;
}
```

```jsx
// ❌ SALAH — promise di dalam component
function TodoApp() {
  const todosPromise = fetchTodos(); // dipanggil SETIAP RENDER!
  const todos = use(todosPromise);   // promise baru → fetch ulang → render → promise baru → ...
  return <TodoList todos={todos} />;  // INFINITE LOOP! 💀
}
```

Kenapa infinite loop? Karena:

```
Render 1 → fetchTodos() → promise baru → use() pause → Suspense tampil loading
  → data siap → render ulang
Render 2 → fetchTodos() LAGI → promise baru LAGI → use() pause LAGI
  → data siap → render ulang
Render 3 → fetchTodos() LAGI → ... (selamanya)
```

Jadi pastikan promise dibuat **sekali saja**, di luar component.

#### `use()` Bukan Cuma Untuk Promise

`use()` juga bisa baca **Context**, sebagai pengganti `useContext()`:

```jsx
// Dulu (React 18) — pakai useContext
import { useContext } from "react";

function TodoItem() {
  const theme = useContext(ThemeContext);
  return <li style={{ color: theme.textColor }}>...</li>;
}
```

```jsx
// Sekarang (React 19) — bisa pakai use()
import { use } from "react";

function TodoItem() {
  const theme = use(ThemeContext);
  return <li style={{ color: theme.textColor }}>...</li>;
}
```

Hasilnya sama. Lalu kenapa pakai `use()`? Karena `use()` punya **satu keunggulan besar**...

#### `use()` Boleh Dipanggil di Dalam `if`

Ini yang bikin `use()` spesial. Semua hook biasa (`useState`, `useEffect`, `useContext`) **tidak boleh** dipanggil di dalam `if`, loop, atau kondisi apapun:

```jsx
// ❌ useState/useEffect/useContext TIDAK BOLEH di dalam if
function App({ isLoggedIn }) {
  if (isLoggedIn) {
    const user = useContext(UserContext); // ERROR! Rules of Hooks dilanggar
  }
}
```

Tapi `use()` **boleh**:

```jsx
// ✅ use() BOLEH di dalam if
function App({ isLoggedIn }) {
  if (isLoggedIn) {
    const user = use(UserContext); // OK! Tidak melanggar rules
  }
}
```

Contoh yang lebih nyata:

```jsx
function Dashboard({ userPromise, isAdmin }) {
  const user = use(userPromise);

  // Ambil admin data HANYA kalau user adalah admin
  if (isAdmin) {
    const adminData = use(adminPromise); // ✅ boleh!
    return <AdminPanel user={user} data={adminData} />;
  }

  return <UserPanel user={user} />;
}
```

Kalau pakai `useContext`, kode di atas tidak mungkin dilakukan.

#### Seperti Apa di Project Ini?

Buka file `src/App.jsx`:

```jsx
import { Suspense, use } from "react";
import { fetchTodos } from "./api/todoApi";

// 1. Promise dibuat SEKALI di luar component
const todosPromise = fetchTodos();

function TodoApp() {
  // 2. use() "menunggu" promise selesai
  //    Selama menunggu, Suspense tampilkan loading spinner
  const initialTodos = use(todosPromise);

  // 3. Sampai di sini, data sudah PASTI ada
  //    Tidak perlu cek if (data === null)
  return <TodoList initialTodos={initialTodos} />;
}

function App() {
  return (
    // 4. Suspense = ruang tunggu
    //    fallback ditampilkan selama use() belum dapat data
    <Suspense
      fallback={
        <div className="loading">
          <div className="spinner" />
          <p>Memuat todo...</p>
        </div>
      }
    >
      <TodoApp />
    </Suspense>
  );
}
```

#### Kapan Pakai `use()` vs `useEffect`?

```
Mau ambil data pas pertama kali render?
  → use() + Suspense ✅

Mau ambil data setiap kali state/props berubah?
  → useEffect masih oke, atau pakai library seperti TanStack Query

Mau pasang event listener (scroll, resize, keyboard)?
  → useEffect ✅ (use() tidak bisa untuk ini)

Mau set timer (setTimeout, setInterval)?
  → useEffect ✅ (use() tidak bisa untuk ini)

Mau subscribe ke WebSocket atau real-time data?
  → useEffect ✅ (use() tidak bisa untuk ini)
```

Intinya: `use()` khusus untuk **baca data (promise/context)**. Untuk side effect lainnya, tetap pakai `useEffect`.

#### Coba Sendiri di App Ini!

1. Jalankan `npm run dev`
2. Buka `http://localhost:5173`
3. Perhatikan: loading spinner muncul selama ~800ms (simulasi fetch dari server)
4. Setelah data siap, todo list langsung muncul menggantikan spinner
5. Buka `src/App.jsx` dan lihat betapa simpelnya kodenya — cuma 1 baris `use(todosPromise)`

---

### 2. `useOptimistic` - Update UI Langsung, Tanpa Nunggu Server

#### Masalahnya Apa?

Bayangkan kamu centang todo "Belajar React 19". Tanpa optimistic update:

```
Klik centang → loading... (2 detik) → baru checkbox berubah
```

User harus **nunggu 2 detik** cuma untuk lihat centangnya muncul. Kesel kan?

#### Solusinya: `useOptimistic`

```
Klik centang → checkbox LANGSUNG berubah → server jalan di belakang
```

User lihat perubahan **langsung** (0 detik). Kalau server gagal? **Otomatis balik** ke semula.

#### Cara Pakainya Step by Step

**Step 1: Setup useOptimistic**

```jsx
import { useState, useOptimistic } from "react";

function TodoList() {
  // State asli (source of truth dari server)
  const [todos, setTodos] = useState(initialTodos);

  // useOptimistic(stateAsli, reducerFunction)
  const [optimisticTodos, addOptimistic] = useOptimistic(
    todos,
    (currentTodos, action) => {
      // "pura-pura" update — belum ke server
      if (action.type === "toggle") {
        return currentTodos.map((t) =>
          t.id === action.id
            ? { ...t, completed: !t.completed, pending: true }
            : t,
        );
      }
      return currentTodos;
    },
  );

  // Render pakai optimisticTodos, BUKAN todos
  return optimisticTodos.map((todo) => <TodoItem todo={todo} />);
}
```

> **Poin penting:** Yang di-render ke UI itu `optimisticTodos`, bukan `todos`.
> `todos` tetap menyimpan data asli yang belum berubah.

**Step 2: Trigger optimistic update saat user klik**

```jsx
async function handleToggle(id) {
  // 1️⃣ UI langsung berubah (optimistic)
  //    checkbox langsung tercentang + badge "menyimpan..." muncul
  addOptimistic({ type: "toggle", id });

  try {
    // 2️⃣ Kirim ke server (butuh 2 detik)
    await toggleTodo(id);

    // 3️⃣ Server sukses → update state asli
    //    optimistic state otomatis sync dengan state asli
    setTodos((prev) =>
      prev.map((t) => (t.id === id ? { ...t, completed: !t.completed } : t)),
    );
  } catch (err) {
    // 4️⃣ Server GAGAL → JANGAN panggil setTodos
    //    Karena `todos` tidak berubah, optimistic otomatis ROLLBACK!
    //    Checkbox balik ke posisi semula tanpa kita ngapa-ngapain
    alert("Gagal! Coba lagi.");
  }
}
```

#### Visualisasi Alurnya

```
                    ┌─────────────────────────────┐
                    │  todos (state asli)         │
                    │  ☐ Belajar React 19         │
                    └──────────┬──────────────────┘
                               │
                    User klik centang
                               │
                    ┌──────────▼───────────────────┐
                    │  optimisticTodos (UI)        │
                    │  ☑ Belajar React 19          │
                    │    └─ badge: "menyimpan..."  │
                    └──────────┬───────────────────┘
                               │
                   Server processing (2 detik)...
                               │
              ┌────────────────┴────────────────┐
              │                                 │
        Server SUKSES ✅                  Server GAGAL ❌
              │                                 │
     setTodos() dipanggil              setTodos() TIDAK dipanggil
              │                                 │
     ┌────────▼─────────-┐             ┌─────────▼────────┐
     │ todos berubah     │             │ todos TIDAK       │
     │ ☑ Belajar React  │             │ berubah           │
     │                   │             │ ☐ Belajar React   │
     │ optimistic sync → │             │                   │
     │ badge hilang ✅  │              │ optimistic ROLLBACK│
     └───────────────────┘             │ checkbox balik ☐  │
                                       └──────────────────-┘
```

#### Kenapa Rollback Otomatis?

Ini bagian paling keren dari `useOptimistic`. Kamu **tidak perlu** menulis kode rollback manual.

```jsx
// ❌ TANPA useOptimistic — harus rollback manual
async function handleToggle(id) {
  const previousTodos = [...todos]; // simpan backup
  setTodos(prev => /* update */);   // update UI

  try {
    await toggleTodo(id);
  } catch {
    setTodos(previousTodos);         // rollback manual 😩
  }
}

// ✅ DENGAN useOptimistic — rollback otomatis
async function handleToggle(id) {
  addOptimistic({ type: "toggle", id }); // update UI

  try {
    await toggleTodo(id);
    setTodos(prev => /* update */);       // confirm ke state asli
  } catch {
    // tidak perlu ngapa-ngapain! 🎉
    // optimistic otomatis balik ke `todos` yang tidak berubah
  }
}
```

Rahasianya: `useOptimistic` selalu **mengikuti state asli** (`todos`). Kalau `todos` tidak berubah (karena error, setTodos tidak dipanggil), maka `optimisticTodos` otomatis balik ke nilai `todos` yang lama.

#### Coba Sendiri di App Ini!

1. Jalankan `npm run dev`
2. Centang salah satu todo
3. Perhatikan: checkbox **langsung** berubah + badge "menyimpan..." muncul
4. Tunggu 2 detik → badge hilang (server sukses)
5. Coba berkali-kali — ada **20% kemungkinan gagal**, dan checkbox otomatis balik!

---

### 3. `useActionState` - Handle Form Tanpa Ribet

#### Masalahnya Apa?

Di React 18, bikin form yang bisa submit data ke server itu butuh **banyak** boilerplate:

```jsx
function Form() {
  const [text, setText] = useState("");      // 1. state untuk input
  const [error, setError] = useState(null);  // 2. state untuk error
  const [loading, setLoading] = useState(false); // 3. state untuk loading

  async function handleSubmit(e) {
    e.preventDefault();     // 4. harus cegah reload halaman
    setLoading(true);       // 5. set loading manual
    try {
      await saveData(text);
      setText("");          // 6. reset input manual
    } catch (err) {
      setError(err.message); // 7. set error manual
    }
    setLoading(false);      // 8. matikan loading manual
  }

  return (
    <form onSubmit={handleSubmit}>
      <input value={text} onChange={(e) => setText(e.target.value)} />
      <button disabled={loading}>{loading ? "Loading..." : "Submit"}</button>
      {error && <p>{error}</p>}
    </form>
  );
}
```

Hitung: **3 useState** + **1 e.preventDefault** + atur loading/error/reset **manual**. Padahal cuma form sederhana.

#### Solusinya: `useActionState`

`useActionState` menggabungkan semuanya jadi **1 hook**. Kamu cukup bikin **1 function** (disebut "action"), dan React yang urus sisanya.

```jsx
const [state, formAction, isPending] = useActionState(actionFn, initialState);
```

Bayangkan `useActionState` itu kayak **asisten pribadi untuk form kamu**:
- Kamu kasih dia tugas (action function)
- Dia yang urus: kapan mulai loading, kapan selesai, apa hasilnya
- Kamu tinggal tanya: "Lagi loading nggak?" (`isPending`) dan "Apa hasilnya?" (`state`)

#### Cara Kerjanya Step by Step

**Step 1: Bikin action function**

Action function itu fungsi yang jalan **saat form di-submit**. Dia terima 2 parameter:

```jsx
async function addAction(prevState, formData) {
  //                      ▲          ▲
  //                      │          │
  //          state sebelumnya    data dari form (otomatis)
  //         (hasil return           formData.get("nama-input")
  //          terakhir)              untuk ambil nilainya

  const text = formData.get("todo"); // ambil isi input yang name="todo"

  // Validasi
  if (!text.trim()) {
    return { error: "Todo tidak boleh kosong!" }; // return = update state
  }

  // Kirim ke server
  await saveTodo(text);

  return { error: null }; // sukses, tidak ada error
}
```

> **Poin penting:** Apapun yang kamu `return` dari action, itulah yang jadi `state` baru.

**Step 2: Pasang ke useActionState**

```jsx
const [state, formAction, isPending] = useActionState(addAction, {
  error: null, // initial state
});
```

Kamu dapat 3 hal:

| Nama | Isinya | Gunanya |
|------|--------|---------|
| `state` | Hasil `return` dari action | Cek error, pesan sukses, dll |
| `formAction` | Function untuk dipasang ke `<form action>` | Pengganti `onSubmit` |
| `isPending` | `true` saat action sedang jalan | Tampilkan loading / disable button |

**Step 3: Pasang ke form**

```jsx
<form action={formAction}>
  {/*       ▲ langsung pasang, tidak perlu onSubmit + e.preventDefault */}

  <input name="todo" />
  {/*    ▲ pakai name, bukan value + onChange */}
  {/*    React otomatis kumpulkan data dari input yang punya name */}

  <button disabled={isPending}>
    {isPending ? "Menambahkan..." : "Tambah"}
    {/* ▲ isPending otomatis true saat action jalan, false saat selesai */}
  </button>

  {state.error && <p>{state.error}</p>}
  {/* ▲ state.error isinya dari return action */}
</form>
```

#### Visualisasi Alurnya

```
User klik "Tambah"
       │
       ▼
formAction dipanggil oleh React
       │
       ├── isPending = true (button berubah "Menambahkan...")
       │
       ▼
addAction(prevState, formData) jalan
       │
       ├── formData.get("todo") → ambil isi input
       │
       ├── text kosong?
       │     ├── Ya  → return { error: "Todo tidak boleh kosong!" }
       │     │          state.error terisi → pesan error muncul
       │     │
       │     └── Tidak → lanjut...
       │
       ▼
await saveTodo(text)  ← nunggu server
       │
       ▼
return { error: null } ← sukses!
       │
       ├── state = { error: null }
       ├── isPending = false (button kembali normal)
       └── Form otomatis reset ✅
```

#### Perbandingan Kode: React 18 vs React 19

```jsx
// ❌ React 18 — 3 useState, manual semua
function Form() {
  const [text, setText] = useState("");
  const [error, setError] = useState(null);
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e) {
    e.preventDefault();            // harus manual
    setLoading(true);              // harus manual
    try {
      await saveData(text);
      setText("");                 // harus manual
      setError(null);              // harus manual
    } catch (err) {
      setError(err.message);       // harus manual
    }
    setLoading(false);             // harus manual
  }

  return (
    <form onSubmit={handleSubmit}>
      <input value={text} onChange={(e) => setText(e.target.value)} />
      <button disabled={loading}>{loading ? "Loading..." : "Submit"}</button>
      {error && <p>{error}</p>}
    </form>
  );
}
```

```jsx
// ✅ React 19 — 1 hook, React urus sisanya
function Form() {
  async function action(prevState, formData) {
    const text = formData.get("todo");
    if (!text.trim()) return { error: "Tidak boleh kosong!" };
    await saveData(text);
    return { error: null };
  }

  const [state, formAction, isPending] = useActionState(action, {
    error: null,
  });

  return (
    <form action={formAction}>
      <input name="todo" />
      <button disabled={isPending}>
        {isPending ? "Loading..." : "Submit"}
      </button>
      {state.error && <p>{state.error}</p>}
    </form>
  );
}
```

Perhatikan apa yang **hilang** di React 19:
- `e.preventDefault()` → tidak perlu, `<form action>` tidak reload halaman
- `useState` untuk input → tidak perlu, pakai `name` + `formData`
- `useState` untuk loading → tidak perlu, sudah ada `isPending`
- `useState` untuk error → tidak perlu, pakai `state` dari `useActionState`
- `setLoading(true/false)` manual → tidak perlu, React atur otomatis

#### `prevState` Itu Buat Apa?

Parameter pertama action (`prevState`) isinya **hasil return dari action sebelumnya**. Ini berguna kalau kamu butuh tahu state terakhir.

```jsx
async function action(prevState, formData) {
  // Pertama kali submit:  prevState = { error: null }  (initial state)
  // Submit kedua:         prevState = hasil return submit pertama
  // Submit ketiga:        prevState = hasil return submit kedua
  // ...dan seterusnya

  // Contoh: hitung berapa kali submit gagal
  if (!text.trim()) {
    return {
      error: "Tidak boleh kosong!",
      failCount: (prevState.failCount || 0) + 1,
    };
  }
}
```

#### Seperti Apa di Project Ini?

Buka file `src/components/TodoForm.jsx`:

```jsx
import { useActionState } from "react";

export default function TodoForm({ onAdd }) {
  async function addAction(_prevState, formData) {
    const text = formData.get("todo");     // ambil dari <input name="todo">
    if (!text.trim()) {
      return { error: "Todo tidak boleh kosong!" };
    }
    await onAdd(text);                     // kirim ke "server"
    return { error: null };                // sukses!
  }

  const [state, formAction, isPending] = useActionState(addAction, {
    error: null,
  });

  return (
    <form action={formAction} className="todo-form">
      <input name="todo" placeholder="Tulis todo baru..." disabled={isPending} />
      <button type="submit" disabled={isPending}>
        {isPending ? "Menambahkan..." : "Tambah"}
      </button>
      {state?.error && <p className="error">{state.error}</p>}
    </form>
  );
}
```

#### Coba Sendiri di App Ini!

1. Klik tombol **"Tambah"** tanpa isi apa-apa → muncul pesan error
2. Ketik todo baru, klik **"Tambah"** → tombol berubah "Menambahkan..." selama server proses
3. Selesai → todo muncul di list, input otomatis kosong lagi

#### Kapan Pakai `useActionState`?

```
Form yang submit data ke server?
  → useActionState ✅

Form yang cuma filter/search di client (tidak perlu async)?
  → useState biasa sudah cukup

Form yang sangat kompleks (multi-step, banyak field, validasi rumit)?
  → useActionState + library form (React Hook Form, dll)
```

---

### 4. `useTransition` Sekarang Support Async

#### Dulu `useTransition` Itu Buat Apa?

Sebelum bahas yang baru, pahami dulu gunanya `useTransition`.

Bayangkan kamu punya input search yang filter 10.000 item. Setiap ketik huruf, React harus re-render 10.000 item. Akibatnya? **Ketikan kamu jadi nge-lag**.

`useTransition` bilang ke React: **"Update ini tidak urgent, kerjakan di belakang layar. Kalau ada yang lebih penting (misal user ngetik), prioritaskan itu dulu."**

```jsx
const [isPending, startTransition] = useTransition();
```

| Nama | Isinya | Gunanya |
|------|--------|---------|
| `isPending` | `true` selama transition berjalan | Tampilkan loading indicator |
| `startTransition` | Function untuk wrap update yang tidak urgent | Kasih tahu React "ini boleh ditunda" |

#### Apa yang Berubah di React 19?

Di React 18, `startTransition` **hanya bisa wrap fungsi biasa (sync)**:

```jsx
// React 18 — hanya sync
startTransition(() => {
  setFilteredItems(items.filter(...)); // setState biasa, tidak bisa await
});
```

Kalau mau async (misal fetch data), kamu harus **atur sendiri**:

```jsx
// React 18 — async? ribet!
const [loading, setLoading] = useState(false);

async function handleClick() {
  setLoading(true);                    // 1. set loading manual
  const data = await fetchData();       // 2. fetch data
  startTransition(() => {
    setItems(data);                    // 3. baru bisa startTransition
  });
  setLoading(false);                   // 4. matikan loading manual
}
```

Di React 19, `startTransition` **langsung support async function**:

```jsx
// React 19 — async? gampang!
const [isPending, startTransition] = useTransition();

function handleClick() {
  startTransition(async () => {
    const data = await fetchData();    // bisa await langsung di dalam!
    setItems(data);
    // isPending otomatis true selama proses, false saat selesai
  });
}
```

Tidak perlu `useState` untuk loading. `isPending` otomatis `true` selama async function jalan, dan `false` saat selesai.

#### Visualisasi Perbedaannya

```
React 18:
  handleClick() {
    setLoading(true)          ← manual
    await fetchData()
    startTransition(() => {
      setState(data)          ← sync only
    })
    setLoading(false)         ← manual
  }

React 19:
  handleClick() {
    startTransition(async () => {   ← async langsung!
      await fetchData()
      setState(data)
    })
    // isPending otomatis ✅
  }
```

#### Contoh di Project Ini: TodoItem

Buka file `src/components/TodoItem.jsx`. Di sini `useTransition` dipakai untuk **toggle centang** dan **hapus todo**:

```jsx
import { useTransition } from "react";

export default function TodoItem({ todo, onToggle, onDelete }) {
  // Dua useTransition terpisah, biar bisa track loading masing-masing
  const [isToggling, startToggle] = useTransition();
  const [isDeleting, startDelete] = useTransition();

  function handleToggle() {
    startToggle(async () => {
      await onToggle(todo.id);   // async! fetch ke server di dalamnya
    });
    // isToggling = true selama server memproses
    // isToggling = false setelah selesai
  }

  function handleDelete() {
    startDelete(async () => {
      await onDelete(todo.id);
    });
  }

  return (
    <li>
      <input
        type="checkbox"
        checked={todo.completed}
        onChange={handleToggle}
        disabled={isToggling || isDeleting}
        {/*      ▲ checkbox di-disable selama proses jalan */}
      />
      <span>{todo.text}</span>
      <button
        onClick={handleDelete}
        disabled={isToggling || isDeleting}
      >
        {isDeleting ? "..." : "✕"}
        {/* ▲ tombol berubah jadi "..." selama menghapus */}
      </button>
    </li>
  );
}
```

#### Kenapa Pakai 2 `useTransition` Terpisah?

```jsx
const [isToggling, startToggle] = useTransition();  // untuk centang
const [isDeleting, startDelete] = useTransition();   // untuk hapus
```

Karena kita ingin tahu **mana yang sedang loading**:

```
User klik centang:
  isToggling = true  → checkbox disabled
  isDeleting = false → tombol hapus masih normal

User klik hapus:
  isToggling = false → checkbox masih normal
  isDeleting = true  → tombol berubah "..."
```

Kalau pakai 1 `useTransition`, kita tidak bisa bedakan mana yang sedang proses.

#### `useTransition` vs `useActionState` — Bedanya Apa?

Dua-duanya kasih `isPending`, tapi beda konteks:

```
useActionState → untuk FORM
  Kamu punya <form> yang perlu di-submit
  Dia handle: formData, state, pending, semuanya

useTransition → untuk AKSI APAPUN
  Klik tombol, centang checkbox, swipe, dll
  Lebih fleksibel, tapi kamu atur sendiri state-nya
```

Contoh kapan pakai mana:

```
Tambah todo lewat form input + tombol submit?
  → useActionState ✅ (karena ada form)

Centang checkbox todo?
  → useTransition ✅ (bukan form, cuma klik)

Hapus todo pakai tombol ✕?
  → useTransition ✅ (bukan form, cuma klik)

Drag & drop untuk reorder?
  → useTransition ✅ (bukan form)
```

#### Coba Sendiri di App Ini!

1. Centang todo → checkbox di-disable selama server proses (2 detik)
2. Klik ✕ untuk hapus → tombol berubah jadi "..." selama proses
3. Perhatikan: saat satu todo sedang diproses, todo lain **masih bisa diklik** (non-blocking)

---

### 5. `<form action>` - Form Jadi Lebih Mudah

#### Masalahnya Apa?

Di React 18, setiap bikin form pasti nulis kode ini:

```jsx
<form onSubmit={(e) => {
  e.preventDefault();  // ← WAJIB, kalau lupa halaman reload 💀
  handleSubmit();
}}>
```

`e.preventDefault()` itu buat **mencegah browser reload halaman** saat form di-submit. Tanpa itu, halaman auto-refresh dan semua state hilang.

Masalahnya? **Semua orang pasti pernah lupa** nulis `e.preventDefault()`, terus bingung kenapa halaman reload sendiri.

#### Solusinya: `<form action={fn}>`

React 19 memperkenalkan cara baru: **passing function langsung ke atribut `action`**.

```jsx
<form action={handleSubmit}>
```

Satu baris. Tidak perlu `e.preventDefault()`. Tidak perlu `onSubmit`. React yang urus semuanya.

#### Cara Kerjanya

Saat kamu kasih function ke `action`, React akan:
1. **Cegah reload otomatis** — tidak perlu `e.preventDefault()` lagi
2. **Kumpulkan data form** — semua input yang punya `name` dikumpulkan ke `FormData`
3. **Panggil function kamu** — dengan `FormData` sebagai parameter

```jsx
// Function ini dipanggil saat form di-submit
// React otomatis kasih FormData sebagai parameter
async function handleSubmit(formData) {
  const name = formData.get("name");   // ambil <input name="name">
  const email = formData.get("email"); // ambil <input name="email">
  await saveToServer({ name, email });
}

// Pasang ke form — selesai!
<form action={handleSubmit}>
  <input name="name" />
  <input name="email" />
  <button type="submit">Simpan</button>
</form>
```

#### Perbandingan Lengkap

**React 18 — `onSubmit`:**

```jsx
function Form() {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");

  async function handleSubmit(e) {
    e.preventDefault();                    // 1. cegah reload manual
    const data = { name, email };          // 2. kumpulkan data manual
    await saveToServer(data);              // 3. kirim ke server
  }

  return (
    <form onSubmit={handleSubmit}>
      {/* Setiap input butuh value + onChange */}
      <input value={name} onChange={(e) => setName(e.target.value)} />
      <input value={email} onChange={(e) => setEmail(e.target.value)} />
      <button type="submit">Simpan</button>
    </form>
  );
}
```

**React 19 — `action`:**

```jsx
function Form() {
  async function handleSubmit(formData) {
    // Tidak perlu e.preventDefault()
    // Tidak perlu useState untuk setiap input
    const name = formData.get("name");     // langsung ambil dari FormData
    const email = formData.get("email");
    await saveToServer({ name, email });
  }

  return (
    <form action={handleSubmit}>
      {/* Cukup pakai name, tidak perlu value + onChange */}
      <input name="name" />
      <input name="email" />
      <button type="submit">Simpan</button>
    </form>
  );
}
```

Yang hilang di React 19:
- `e.preventDefault()` — React urus otomatis
- `useState` per input — cukup pakai `name` + `FormData`
- `onChange` per input — tidak perlu controlled input lagi

#### `action` Juga Bisa di `<button>`

Selain di `<form>`, function `action` juga bisa dipasang langsung di `<button>`:

```jsx
<form>
  {/* Dua tombol, beda action */}
  <button formAction={handleSave}>Simpan</button>
  <button formAction={handleSaveDraft}>Simpan Draft</button>
</form>
```

Jadi satu form bisa punya **beberapa tombol dengan aksi berbeda**.

#### Kombinasi dengan `useActionState`

`<form action>` sendiri sudah berguna. Tapi kalau digabung dengan `useActionState`, kamu dapat **loading state + error handling gratis**:

```jsx
// action SAJA — bisa submit, tapi tidak ada loading/error
<form action={handleSubmit}>

// action + useActionState — dapat isPending + state (error, result, dll)
const [state, formAction, isPending] = useActionState(handleSubmit, initialState);
<form action={formAction}>
```

Di project ini, `TodoForm.tsx` pakai kombinasi keduanya:

```jsx
<form action={formAction} className="todo-form">
  <input name="todo" placeholder="Tulis todo baru..." disabled={isPending} />
  <button type="submit" disabled={isPending}>
    {isPending ? "Menambahkan..." : "Tambah"}
  </button>
  {state?.error && <p className="error">{state.error}</p>}
</form>
```

#### Kapan Pakai `action` vs `onSubmit`?

```
Form simpel yang kirim data ke server?
  → <form action={fn}> ✅

Form yang butuh validasi real-time per keystroke (misal cek password strength)?
  → onSubmit + useState masih oke (karena butuh onChange tiap ketik)

Form yang butuh loading + error state?
  → <form action> + useActionState ✅

Form yang cuma manipulasi state lokal (filter, search client-side)?
  → onSubmit atau onChange langsung sudah cukup
```

#### Hal Penting

| Aturan | Penjelasan |
|--------|-----------|
| Input harus punya `name` | `formData.get("todo")` ambil dari `<input name="todo">`. Tanpa `name`, data tidak terkumpul |
| Bisa async | Function action bisa `async`, React tunggu sampai selesai |
| Form auto-reset | Setelah action selesai, form otomatis di-reset (input jadi kosong) |
| Tidak perlu controlled input | Tidak wajib pakai `value` + `onChange`, cukup `name` saja |

---

### 6. Hal Lain yang Berubah

| Fitur                      | Penjelasan                                                         |
| -------------------------- | ------------------------------------------------------------------ |
| **ref sebagai prop**       | Tidak perlu `forwardRef` lagi, `ref` bisa langsung jadi prop biasa |
| **Metadata di component**  | Bisa pakai `<title>`, `<meta>`, `<link>` langsung di component     |
| **Stylesheet support**     | `<link rel="stylesheet">` di component, React atur loading-nya     |
| **`ref` callback cleanup** | `ref` callback sekarang bisa return cleanup function               |
| **Server Components**      | Component yang render di server (butuh framework seperti Next.js)  |
| **Server Actions**         | Function yang jalan di server, dipanggil dari client               |

---

## Fitur React 19 yang Dipakai di Project Ini

| File             | Fitur                              | Penjelasan                              |
| ---------------- | ---------------------------------- | --------------------------------------- |
| `App.tsx`        | `use()` + `Suspense`               | Fetch data awal tanpa useEffect         |
| `TodoForm.tsx`   | `useActionState` + `<form action>` | Handle form submit + loading + error    |
| `TodoList.tsx`   | `useOptimistic`                    | Update UI langsung tanpa nunggu server  |
| `TodoItem.tsx`   | `useTransition` (async)            | Toggle & delete dengan async transition |
