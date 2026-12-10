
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


// AI-assisted: Sprint 3 feature and validation tests.

describe("Sprint 3 - Enhanced Task Features", () => {

  function dateAfter(days) {
    const date = new Date();
    date.setUTCDate(date.getUTCDate() + days);
    return date.toISOString().slice(0, 10);
  }

  test("POST creates a task with class and priority", async () => {
    const res = await request(app)
      .post("/tasks")
      .send({
        title: "Final Project",
        class_name: "Computer Science",
        priority: "High",
        due_date: dateAfter(3)
      });

    expect(res.statusCode).toBe(201);
    expect(res.body.class_name).toBe("Computer Science");
    expect(res.body.priority).toBe("High");

    const tasks = await request(app).get("/tasks");

    expect(tasks.body[0].class_name).toBe("Computer Science");
    expect(tasks.body[0].priority).toBe("High");
  });

  test("POST assigns default class and priority", async () => {
    const res = await request(app)
      .post("/tasks")
      .send({
        title: "Read textbook"
      });

    expect(res.statusCode).toBe(201);
    expect(res.body.class_name).toBe("General");
    expect(res.body.priority).toBe("Medium");
  });

  test("POST rejects an invalid priority", async () => {
    const res = await request(app)
      .post("/tasks")
      .send({
        title: "Study for exam",
        priority: "Urgent"
      });

    expect(res.statusCode).toBe(400);
    expect(res.body.error).toBe(
      "Priority must be Low, Medium, or High"
    );
  });

  test("PUT updates class and priority", async () => {
    const task = await request(app)
      .post("/tasks")
      .send({
        title: "Homework",
        class_name: "Mathematics",
        priority: "Low"
      });

    const res = await request(app)
      .put(`/tasks/${task.body.id}`)
      .send({
        class_name: "Cybersecurity",
        priority: "High"
      });

    expect(res.statusCode).toBe(200);

    const tasks = await request(app).get("/tasks");

    expect(tasks.body[0].class_name).toBe("Cybersecurity");
    expect(tasks.body[0].priority).toBe("High");
  });

  test("PUT rejects an invalid priority", async () => {
    const task = await request(app)
      .post("/tasks")
      .send({ title: "Research paper" });

    const res = await request(app)
      .put(`/tasks/${task.body.id}`)
      .send({ priority: "Invalid" });

    expect(res.statusCode).toBe(400);
  });

  test("GET /tasks/upcoming returns upcoming assignments", async () => {
    await request(app)
      .post("/tasks")
      .send({
        title: "Upcoming exam",
        due_date: dateAfter(3)
      });

    const res = await request(app)
      .get("/tasks/upcoming");

    expect(res.statusCode).toBe(200);
    expect(res.body).toHaveLength(1);
    expect(res.body[0].title).toBe("Upcoming exam");
  });

  test("Upcoming assignments exclude completed tasks", async () => {
    const task = await request(app)
      .post("/tasks")
      .send({
        title: "Completed assignment",
        due_date: dateAfter(2)
      });

    await request(app)
      .put(`/tasks/${task.body.id}`)
      .send({ completed: 1 });

    const res = await request(app)
      .get("/tasks/upcoming");

    expect(res.statusCode).toBe(200);
    expect(res.body).toHaveLength(0);
  });

  test("Upcoming assignments exclude tasks outside seven days", async () => {
    await request(app)
      .post("/tasks")
      .send({
        title: "Future assignment",
        due_date: dateAfter(15)
      });

    await request(app)
      .post("/tasks")
      .send({
        title: "Overdue assignment",
        due_date: dateAfter(-3)
      });

    const res = await request(app)
      .get("/tasks/upcoming");

    expect(res.statusCode).toBe(200);
    expect(res.body).toHaveLength(0);
  });
});
