
const request = require("supertest");
const { app, db, dbReady } = require("../server");

beforeAll(async () => {
  await dbReady;
});

// AI-assisted: automated tests for the task management API.

beforeEach(async () => {
  await new Promise((resolve, reject) => {
    db.run("DELETE FROM tasks", (err) => {
      if (err) reject(err);
      else resolve();
    });
  });
});

afterAll(async () => {
  await new Promise((resolve, reject) => {
    db.close((err) => {
      if (err) reject(err);
      else resolve();
    });
  });
});

describe("Student Task Manager API", () => {
  test("GET /tasks returns a list of tasks", async () => {
    const res = await request(app).get("/tasks");

    expect(res.statusCode).toBe(200);
    expect(Array.isArray(res.body)).toBe(true);
  });

  test("POST /tasks creates a new task", async () => {
    const res = await request(app)
      .post("/tasks")
      .send({
        title: "Complete homework",
        due_date: "2026-12-13"
      });

    expect(res.statusCode).toBe(201);
    expect(res.body.title).toBe("Complete homework");
    expect(res.body.id).toBeDefined();
  });

  test("POST /tasks rejects an empty title", async () => {
    const res = await request(app)
      .post("/tasks")
      .send({ title: "" });

    expect(res.statusCode).toBe(400);
    expect(res.body.error).toBe("Title is required");
  });

  test("PUT /tasks/:id updates a task", async () => {
    const task = await request(app)
      .post("/tasks")
      .send({ title: "Study for exam" });

    const res = await request(app)
      .put(`/tasks/${task.body.id}`)
      .send({ completed: 1 });

    expect(res.statusCode).toBe(200);

    const tasks = await request(app).get("/tasks");
    expect(tasks.body[0].completed).toBe(1);
  });

  test("DELETE /tasks/:id deletes a task", async () => {
    const task = await request(app)
      .post("/tasks")
      .send({ title: "Temporary task" });

    const res = await request(app)
      .delete(`/tasks/${task.body.id}`);

    expect(res.statusCode).toBe(200);

    const tasks = await request(app).get("/tasks");
    expect(tasks.body).toHaveLength(0);
  });

  test("PUT returns 404 for a nonexistent task", async () => {
    const res = await request(app)
      .put("/tasks/999999")
      .send({ completed: 1 });

    expect(res.statusCode).toBe(404);
  });

  test("DELETE returns 404 for a nonexistent task", async () => {
    const res = await request(app)
      .delete("/tasks/999999");

    expect(res.statusCode).toBe(404);
  });
});
