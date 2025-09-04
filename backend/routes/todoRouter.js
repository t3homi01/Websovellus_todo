import { Router } from "express";
import { auth } from "../helper/auth.js";

const router = Router();

router.get("/", auth, async (req, res, next) => {
  const db = req.app.get("db");
  try {
    const tasks = await db.query(
      "SELECT * FROM tasks WHERE user_id = $1 ORDER BY id DESC",
      [req.user.id]
    );
    res.json(tasks.rows);
  } catch (err) {
    next(err);
  }
});

router.post("/create", auth, async (req, res, next) => {
  const db = req.app.get("db");
  const { title } = req.body;
  if (!title) return res.status(400).json({ error: "Title required" });

  try {
    const result = await db.query(
      "INSERT INTO tasks (user_id, title, done) VALUES ($1, $2, false) RETURNING *",
      [req.user.id, title]
    );
    res.status(201).json(result.rows[0]);
  } catch (err) {
    next(err);
  }
});

router.put("/update/:id", auth, async (req, res, next) => {
  const db = req.app.get("db");
  const { id } = req.params;
  const { title, done } = req.body;

  try {
    const fields = [];
    const values = [];
    let idx = 1;

    if (title !== undefined) {
      fields.push(`title = $${idx++}`);
      values.push(title);
    }
    if (done !== undefined) {
      fields.push(`done = $${idx++}`);
      values.push(done);
    }

    if (fields.length === 0) {
      return res.status(400).json({ error: "No fields to update" });
    }

    values.push(id, req.user.id);

    const query = `
      UPDATE tasks
      SET ${fields.join(", ")}
      WHERE id = $${idx++} AND user_id = $${idx}
      RETURNING *
    `;

    const result = await db.query(query, values);

    if (result.rows.length === 0) return res.status(404).json({ error: "Task not found" });
    res.json(result.rows[0]);
  } catch (err) {
    next(err);
  }
});

router.delete("/delete/:id", auth, async (req, res, next) => {
  const db = req.app.get("db");
  const { id } = req.params;

  try {
    const result = await db.query(
      "DELETE FROM tasks WHERE id = $1 AND user_id = $2 RETURNING *",
      [id, req.user.id]
    );
    if (result.rows.length === 0) return res.status(404).json({ error: "Task not found" });
    res.json({ success: true });
  } catch (err) {
    next(err);
  }
});

export default router;
