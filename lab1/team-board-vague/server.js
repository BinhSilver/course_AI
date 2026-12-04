import express from "express";
import path from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const app = express();
const PORT = process.env.PORT || 3001;

app.use(express.json());
app.use(express.static(path.join(__dirname, "public")));

let nextId = 3;
const tasks = [
  { id: 1, title: "Set up project", assignee: "An", status: "todo" },
  { id: 2, title: "Draft initial wireframe", assignee: "Binh", status: "doing" },
];

app.get("/api/tasks", (_req, res) => {
  res.json(tasks);
});

app.post("/api/tasks", (req, res) => {
  const { title, assignee } = req.body || {};
  if (!title) {
    return res.status(400).json({ error: "Title is required" });
  }
  const task = {
    id: nextId++,
    title,
    assignee: assignee || "",
    status: "todo",
  };
  tasks.push(task);
  res.status(201).json(task);
});

app.patch("/api/tasks/:id", (req, res) => {
  const task = tasks.find((t) => t.id === Number(req.params.id));
  if (!task) return res.status(404).json({ error: "Not found" });
  if (req.body.status) task.status = req.body.status;
  res.json(task);
});

app.delete("/api/tasks/:id", (req, res) => {
  const idx = tasks.findIndex((t) => t.id === Number(req.params.id));
  if (idx === -1) return res.status(404).json({ error: "Not found" });
  tasks.splice(idx, 1);
  res.status(204).end();
});

app.listen(PORT, () => {
  console.log(`Team Board (vague) running at http://localhost:${PORT}`);
});
