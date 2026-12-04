# Lab 01 Notes – From Prompt to Running App

> Note: Built for Lab 01 (`lab01/`) using Antigravity as the coding agent.

## Pre-flight Check
Verified on local machine:
- `git --version` -> `git version 2.51.0.windows.1`
- `node -v` -> `v24.21.0`
- `npm -v` -> `11.19.0`
- `claude --version` -> `2.1.296 (Claude Code)`

---

## Part A – Vague Prompt (`team-board-vague/`)
**Prompt:** `make me a team task board app`

- **Technologies chosen (unrequested):** Node.js + Express (`express ^4.21.0`), vanilla HTML/CSS/JS, in-memory array on the server (`server.js`). Installed 68 npm packages.
- **Files created (6 project files, excluding `node_modules/` & `package-lock.json`):**
  - `.gitignore`, `package.json`, `server.js`, `public/index.html`, `public/style.css`, `public/app.js`
- **What works (verified via HTTP checks & Chrome UAT on `http://localhost:3001/`):**
  - Serves UI (`GET /` HTTP `200`, 3 columns: *To Do*, *Doing*, *Done*) and seeded tasks (*Set up project*, *Draft initial wireframe*).
  - Supports creating, moving (`PATCH /api/tasks/:id`), and deleting (`DELETE /api/tasks/:id`) tasks.
- **What doesn't / bugs observed in Chrome UAT:**
  1. **Silent empty-submit failure (`UAT-V1` – FAIL):** Submitting `""` sends `POST /api/tasks` which returns HTTP `400` (`{"error":"Title is required"}`), but `public/app.js` ignores `!res.ok` and clears inputs with no UI error message.
  2. **Whitespace-only title accepted (`UAT-V2` – FAIL):** Submitting `"   "` returns HTTP `201 Created` and adds a blank card showing only `"Unassigned"` because `server.js` checks `!title` without `.trim()`.
  3. **No 80-character limit (`UAT-V3` – FAIL):** Submitting an 81-character title returns HTTP `201 Created` and adds an unvalidated long card.
  4. **Missing `createdAt` date (`UAT-V4` – PARTIAL):** Task objects and cards omit a creation date.
  5. **No persistence across server restart:** Tasks live only in an in-memory array in `server.js` instead of `localStorage`.
  6. **XSS risk:** `public/app.js` injects `${task.title}` and `${task.assignee}` into `innerHTML`.
  7. **Browser console noise:** `GET /favicon.ico` returned `404`.
- **Unexpected actions/choices:** Added an Express backend and `npm install` (68 packages) even though no backend was requested.

---

## Part B – Structured Prompt (`team-board-structured/`)

### Improved Prompt (5 Rules)
```text
Goal: Build a "Team Board" web app to track a small team's tasks across To do, Doing, and Done.

Context: Learning exercise for 4-5 students. No login or backend needed.

Constraints:
- React + Vite + TypeScript only; persist tasks in localStorage (no backend).
- Three columns: To do, Doing, Done.
- Each task has: id, title (required, non-empty after trim, max 80 chars), assignee (optional, trimmed), status ("todo" | "doing" | "done"), createdAt (ISO date).
- Keep to at most 5 source files inside src/. Plain CSS only; no UI library.
- Allow typing past 80 characters with a live character counter and inline validation errors (do not silently ignore invalid submits).
- Handle corrupted JSON in localStorage safely without crashing.

Example of a task: { "title": "Write PRD draft", "assignee": "Lan", "status": "todo" }

Steps:
1. First show a short plan (files + responsibilities) and wait for approval.
2. Implement the project and verify TypeScript + production build.
3. Provide exact run commands and list 3 edge cases handled.
```

### Short Plan (exactly 5 source files in `src/`)
1. `src/types.ts` — `Task`, `TaskStatus`, `COLUMNS`, `MAX_TITLE_LENGTH = 80`, `validateTitle()`, `createTask()`.
2. `src/storage.ts` — `loadTasks()` and `saveTasks()` using `localStorage` with defensive `try/catch` and item shape validation.
3. `src/App.tsx` — Controlled task form (live `len/80` counter, `role="alert"` inline error, `SubmitEvent<HTMLFormElement>`), 3 columns, move & delete buttons.
4. `src/App.css` — Responsive plain CSS styling (no UI library).
5. `src/main.tsx` — React 19 `StrictMode` + `createRoot` entry point.

*(Plus `README.md`, `index.html`, `package.json`, `tsconfig.json`, `vite.config.ts`, `.gitignore` at project root.)*

### Verification Observed
- **Chrome UAT (`http://localhost:5173/`, initial build `fa607dd`):** **8 / 8 PASS** — verified initial render (`Write PRD draft`, `Lan`, created date), empty title blocked (`Task title is required.`), whitespace `"   "` blocked, 81-char title blocked (`81/80`, error shown), 80-char boundary accepted, creating & moving `"UAT Test Task"` (`To do` -> `Doing` -> `Done`), `localStorage` persistence across page reload, and deletion persistence across reload with 0 JS errors.
- **Post-polish verification (after replacing deprecated `FormEvent` with `SubmitEvent`, adding inline SVG favicon, and adding `README.md`):**
  - `npm run build` (`tsc --noEmit && vite build`): exited 0 in `859ms`.
  - Direct Node checks on `src/types.ts` & `src/storage.ts`: empty `""` and `"   "` rejected (`Task title is required.`), 80 chars valid (`null`), 81 chars rejected (`Task title must be at most 80 characters (currently 81).`), `saveTasks`/`loadTasks` round-trip preserves task, corrupted JSON `"{bad"` falls back to `[]`.
- **Git state:** Submitted on feature branch `feat/lab01-team-board` via Pull Request into protected `main`.

---

## Part C – Comparison & Hallucination / Wrong Assumption Check

### Comparison Table

| Question | Vague prompt (`team-board-vague`) | Structured prompt (`team-board-structured`) |
|----------|-----------------------------------|---------------------------------------------|
| Stack chosen | Node.js + Express + vanilla HTML/CSS/JS (in-memory) | React (`19.3.1`) + Vite (`6.4.6`) + TypeScript (`5.7.2`) + `localStorage` |
| Files created | 6 project files (`server.js`, `public/*`, `package.json`, `.gitignore`) | 11 project files total; **5 source files** in `src/` (`types.ts`, `storage.ts`, `App.tsx`, `App.css`, `main.tsx`) |
| Requirements met (out of 5)* | 1 / 5 (3 columns only; wrong stack, missing `createdAt`/80-char cap, backend added, edge cases unhandled) | 5 / 5 |
| Bugs you found | Whitespace title accepted (`201`); 81-char title accepted (`201`); silent `400` on empty submit; missing `createdAt`; tasks lost on server restart; `innerHTML` XSS risk; `/favicon.ico` 404 | 1 type-deprecation catch after audit (`FormEvent` deprecated in `@types/react@19.3.3`) + initial `/favicon.ico` 404 in Chrome UAT — both fixed and re-built cleanly |
| Fixes you had to ask for | Would require rewriting stack to React/TS + `localStorage`, adding validation, `createdAt`, and XSS escaping | Replaced `FormEvent` with `SubmitEvent` (`src/App.tsx`) and added inline SVG favicon (`index.html`) |

*\*5 requirements checked: (1) React + Vite + TS + `localStorage` without backend, (2) 3 columns To do / Doing / Done, (3) task fields `title` ≤ 80 + optional `assignee` + `createdAt`, (4) ≤ 5 source files & plain CSS, (5) empty/81-char/reload edge cases handled.*

### Documented Wrong Assumption & Deprecated API Check (with Evidence)
Question from Lab 01 Part C:
> *"Which version of React did you use, and which React APIs in this code are deprecated?"*

1. **Ground truth from `package.json` and `node_modules/`:**
   - `team-board-structured/package.json` declares `"react": "^19.0.0"`, `"react-dom": "^19.0.0"`, `"@types/react": "^19.0.0"`.
   - Installed versions: `react@19.3.1`, `react-dom@19.3.1`, `@types/react@19.3.3`, `@types/react-dom@19.3.0`.
2. **Wrong assumption caught against `@types/react@19.3.3`:**
   - **Initial wrong claim:** When first implementing `src/App.tsx`, the agent imported `FormEvent` (`function handleSubmit(event: FormEvent<HTMLFormElement>)`) from older React 18 habits and initially stated *"None of the APIs used in `src/` are deprecated in React 19."*
   - **Actual evidence in `node_modules/@types/react/index.d.ts` (lines 2172–2178 & 2325–2399):**
     - `FormEvent` and `FormEventHandler` ARE explicitly marked `@deprecated`:
       > `@deprecated FormEvent doesn't actually exist. You probably meant to use ChangeEvent, InputEvent, SubmitEvent, or just SyntheticEvent instead depending on the event type.`
     - `<form onSubmit>` now uses `SubmitEventHandler<T>` / `SubmitEvent<HTMLFormElement>` (line 2399).
   - **Fix applied:** Replaced `FormEvent` with `SubmitEvent` in `src/App.tsx` and verified `tsc --noEmit && vite build` passes.
3. **Additional wrong assumptions observed in Part A (`team-board-vague`):**
   - With no constraints, the agent assumed an Express backend + in-memory array was wanted instead of client-side `localStorage`, and assumed `if (!title)` prevented blank tasks (failing on `"   "`).

---

## Exit Ticket Draft (for LMS – 10 minutes at end of class)
1. **Name one thing the agent did that you did not ask for:**
   > In Part A (`make me a team task board app`), the agent built a Node.js + Express backend, installed 68 npm packages, and stored tasks in server memory instead of creating a simple browser-only app.
2. **Which of the 5 prompt rules made the biggest difference today?**
   > **Constraints** (together with **Steps**): explicitly specifying `React + Vite + TypeScript`, `localStorage`, `max 5 source files`, `plain CSS`, and `title max 80 chars` stopped the agent from guessing the wrong stack and skipping validation edge cases.
