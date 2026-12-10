
const express = require("express");
const sqlite3 = require("sqlite3").verbose();

const app = express();
const PORT = process.env.PORT || 3000;

app.use(express.json());
app.use(express.static("public"));

// AI-assisted: isolate the test database from production data.
const db = new sqlite3.Database(
  process.env.NODE_ENV === "test" ? ":memory:" : "./tasks.db"
);

function run(sql, params = []) {
  return new Promise((resolve, reject) => {
    db.run(sql, params, function (err) {
      if (err) reject(err);
      else resolve(this);
    });
  });
}

function all(sql, params = []) {
  return new Promise((resolve, reject) => {
    db.all(sql, params, (err, rows) => {
      if (err) reject(err);
      else resolve(rows);
    });
  });
}

// AI-assisted: initialize and migrate the existing database.
const dbReady = (async () => {
  await run(`
    CREATE TABLE IF NOT EXISTS tasks (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      title TEXT NOT NULL,
      due_date TEXT,
      completed INTEGER DEFAULT 0,
      class_name TEXT DEFAULT 'General',
      priority TEXT DEFAULT 'Medium'
    )
  `);

  const columns = await all("PRAGMA table_info(tasks)");
  const names = columns.map(column => column.name);

  if (!names.includes("class_name")) {
    await run(`
      ALTER TABLE tasks
      ADD COLUMN class_name TEXT DEFAULT 'General'
    `);
  }

  if (!names.includes("priority")) {
    await run(`
      ALTER TABLE tasks
      ADD COLUMN priority TEXT DEFAULT 'Medium'
    `);
  }
})();

app.use(async (req, res, next) => {
  try {
    await dbReady;
    next();
  } catch (err) {
    res.status(500).json({
      error: "Database initialization failed"
    });
  }
});

const validPriorities = ["Low", "Medium", "High"];

app.get("/", (req, res) => {
  res.send("Student Task Manager API is running!");
});

app.get("/tasks", async (req, res) => {
  try {
    const rows = await all("SELECT * FROM tasks");
    res.json(rows);
  } catch (err) {
    res.status(500).json({ error: "Unable to retrieve tasks" });
  }
});

// AI-assisted: retrieve incomplete assignments due within seven days.
app.get("/tasks/upcoming", async (req, res) => {
  try {
    const rows = await all(`
      SELECT * FROM tasks
      WHERE completed = 0
      AND date(due_date) BETWEEN date('now')
      AND date('now', '+7 days')
      ORDER BY due_date ASC
    `);

    res.json(rows);
  } catch (err) {
    res.status(500).json({
      error: "Unable to retrieve upcoming tasks"
    });
  }
});

app.post("/tasks", async (req, res) => {
  const {
    title,
    due_date,
    class_name = "General",
    priority = "Medium"
  } = req.body;

  if (typeof title !== "string" || !title.trim()) {
    return res.status(400).json({
      error: "Title is required"
    });
  }

  if (!validPriorities.includes(priority)) {
    return res.status(400).json({
      error: "Priority must be Low, Medium, or High"
    });
  }

  if (typeof class_name !== "string" || !class_name.trim()) {
    return res.status(400).json({
      error: "Class name is required"
    });
  }

  try {
    const result = await run(
      `INSERT INTO tasks
       (title, due_date, class_name, priority)
       VALUES (?, ?, ?, ?)`,
      [
        title.trim(),
        due_date || null,
        class_name.trim(),
        priority
      ]
    );

    res.status(201).json({
      id: result.lastID,
      title: title.trim(),
      due_date: due_date || null,
      class_name: class_name.trim(),
      priority
    });
  } catch (err) {
    res.status(500).json({
      error: "Unable to create task"
    });
  }
});

app.put("/tasks/:id", async (req, res) => {
  const {
    title,
    due_date,
    completed,
    class_name,
    priority
  } = req.body;

  if (
    title !== undefined &&
    (typeof title !== "string" || !title.trim())
  ) {
    return res.status(400).json({
      error: "Title is required"
    });
  }

  if (
    priority !== undefined &&
    !validPriorities.includes(priority)
  ) {
    return res.status(400).json({
      error: "Priority must be Low, Medium, or High"
    });
  }

  if (
    class_name !== undefined &&
    (typeof class_name !== "string" || !class_name.trim())
  ) {
    return res.status(400).json({
      error: "Class name is required"
    });
  }

  try {
    const result = await run(
      `UPDATE tasks SET
        title = COALESCE(?, title),
        due_date = COALESCE(?, due_date),
        completed = COALESCE(?, completed),
        class_name = COALESCE(?, class_name),
        priority = COALESCE(?, priority)
       WHERE id = ?`,
      [
        title === undefined ? null : title.trim(),
        due_date ?? null,
        completed ?? null,
        class_name === undefined ? null : class_name.trim(),
        priority ?? null,
        req.params.id
      ]
    );

    if (!result.changes) {
      return res.status(404).json({
        error: "Task not found"
      });
    }

    res.json({ message: "Task updated" });
  } catch (err) {
    res.status(500).json({
      error: "Unable to update task"
    });
  }
});

app.delete("/tasks/:id", async (req, res) => {
  try {
    const result = await run(
      "DELETE FROM tasks WHERE id = ?",
      [req.params.id]
    );

    if (!result.changes) {
      return res.status(404).json({
        error: "Task not found"
      });
    }

    res.json({ message: "Task deleted" });
  } catch (err) {
    res.status(500).json({
      error: "Unable to delete task"
    });
  }
});

// AI-assisted: allow testing without starting the HTTP server.
if (require.main === module) {
  dbReady
    .then(() => {
      app.listen(PORT, "0.0.0.0", () => {
        console.log(`Student Task Manager running on port ${PORT}`);
      });
    })
    .catch((err) => {
      console.error("Database initialization failed:", err);
      process.exit(1);
    });
}

module.exports = { app, db, dbReady };
