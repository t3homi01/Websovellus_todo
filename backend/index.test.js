import { strict as assert } from "assert";
import fetch from "node-fetch";
import app from "./index.js";
import { initializeTestDb } from "./helper/test.js";

let server;
const PORT = 4000;
const BASE_URL = `http://localhost:${PORT}`;
let token;

before(async () => {
  process.env.NODE_ENV = "test";
  initializeTestDb();
  server = app.listen(PORT);

  const email = "test@example.com";
  const password = "password123";

  await fetch(`${BASE_URL}/user/register`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ email, password }),
  });

  const loginRes = await fetch(`${BASE_URL}/user/login`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ email, password }),
  });
  const loginData = await loginRes.json();
  token = loginData.token;
});

after(async () => {
  server.close();
});

describe("Tasks API", () => {
  it("GET /tasks returns array", async () => {
    const res = await fetch(`${BASE_URL}/tasks`, {
      headers: { Authorization: `Bearer ${token}` },
    });
    assert.equal(res.status, 200);
    const data = await res.json();
    assert.ok(Array.isArray(data));
  });

  it("POST /tasks/create creates task", async () => {
    const res = await fetch(`${BASE_URL}/tasks/create`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify({ title: "Test task" }),
    });
    assert.equal(res.status, 201);
    const data = await res.json();
    assert.ok(data.id);
    assert.equal(data.title, "Test task");
    assert.equal(data.done, false);
  });

  it("PUT /tasks/update/:id updates task", async () => {
    const create = await fetch(`${BASE_URL}/tasks/create`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify({ title: "Update me" }),
    });
    const task = await create.json();

    const res = await fetch(`${BASE_URL}/tasks/update/${task.id}`, {
      method: "PUT",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify({ done: true }),
    });
    assert.equal(res.status, 200);
    const data = await res.json();
    assert.equal(data.done, true);
  });

  it("DELETE /tasks/delete/:id deletes task", async () => {
    const create = await fetch(`${BASE_URL}/tasks/create`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify({ title: "Delete me" }),
    });
    const task = await create.json();

    const res = await fetch(`${BASE_URL}/tasks/delete/${task.id}`, {
      method: "DELETE",
      headers: { Authorization: `Bearer ${token}` },
    });
    assert.equal(res.status, 200);
    const data = await res.json();
    assert.equal(data.success, true);
  });
});
