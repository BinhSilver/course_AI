# Team Board (Structured Prompt Version)

A small client-side Team Board built with React, Vite, TypeScript, plain CSS, and `localStorage` across 5 source files in `src/`.

## Commands
```bash
npm install
npm run dev     # start dev server on http://localhost:5173
npm run build   # type-check (tsc --noEmit) + production build
npm run preview # preview production build on http://localhost:4173
```

## Edge Cases Handled
1. **Empty or whitespace-only title (`""`, `"   "`):** Trimmed before validation; blocks submission and displays an inline error alert (`Task title is required.`).
2. **Title exceeding 80 characters (e.g., 81 chars):** Displays a live `trimmed/80` counter and blocks submission with an inline error (`Task title must be at most 80 characters (currently 81).`).
3. **Page reload & corrupted `localStorage`:** Persists tasks under `team-board.tasks.v1` and safely falls back to `[]` if stored JSON is invalid or malformed.
