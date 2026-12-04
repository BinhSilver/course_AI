const form = document.getElementById("task-form");
const titleInput = document.getElementById("title-input");
const assigneeInput = document.getElementById("assignee-input");

const COLUMNS = {
  todo: document.getElementById("col-todo"),
  doing: document.getElementById("col-doing"),
  done: document.getElementById("col-done"),
};

async function loadTasks() {
  const res = await fetch("/api/tasks");
  const tasks = await res.json();
  Object.values(COLUMNS).forEach((el) => (el.innerHTML = ""));

  for (const task of tasks) {
    const card = document.createElement("div");
    card.className = "card";
    card.innerHTML = `
      <strong>${task.title}</strong>
      <div>${task.assignee ? "Assignee: " + task.assignee : "Unassigned"}</div>
      <div class="card-actions"></div>
    `;
    const actions = card.querySelector(".card-actions");

    for (const status of ["todo", "doing", "done"]) {
      if (status === task.status) continue;
      const btn = document.createElement("button");
      btn.textContent = `Move to ${status}`;
      btn.onclick = async () => {
        await fetch(`/api/tasks/${task.id}`, {
          method: "PATCH",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ status }),
        });
        loadTasks();
      };
      actions.appendChild(btn);
    }

    const del = document.createElement("button");
    del.textContent = "Delete";
    del.onclick = async () => {
      await fetch(`/api/tasks/${task.id}`, { method: "DELETE" });
      loadTasks();
    };
    actions.appendChild(del);

    if (COLUMNS[task.status]) COLUMNS[task.status].appendChild(card);
  }
}

form.addEventListener("submit", async (e) => {
  e.preventDefault();
  await fetch("/api/tasks", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      title: titleInput.value,
      assignee: assigneeInput.value,
    }),
  });
  titleInput.value = "";
  assigneeInput.value = "";
  loadTasks();
});

loadTasks();
