import express, { Request, Response } from "express";
import { pool } from "@/config/db";

const router = express.Router();

// Get all todos
router.get("/todos", async (req: Request, res: Response) => {
  try {
    const result = await pool.query("SELECT * FROM todos");
    res.json({ todos: result.rows });
  } catch (err) {
    res.status(500).json({ error: "Database error" });
  }
});

// Add a new todo
router.post("/todos", async (req: Request, res: Response) => {
  const { title } = req.body;
  if (!title) {
    res.status(400).json({ error: "Title is required" });
    return;
  }
  try {
    const result = await pool.query(
      "INSERT INTO todos (title, completed) VALUES ($1, $2) RETURNING *",
      [title, false],
    );
    res.status(201).json({ id: result.rows[0].id, title, completed: false });
  } catch (err) {
    res.status(500).json({ error: "Database error" });
  }
});

// Update a todo
router.put("/todos/:id", async (req: Request, res: Response) => {
  const { id } = req.params;
  const { title, completed } = req.body;
  try {
    const result = await pool.query(
      "UPDATE todos SET title = $1, completed = $2 WHERE id = $3 RETURNING *",
      [title, completed, id],
    );
    if (result.rows.length === 0) {
      res.status(404).json({ error: "Todo not found" });
      return;
    }
    res.json({ id, title, completed });
  } catch (err) {
    res.status(500).json({ error: "Database error" });
  }
});

// Delete a todo
router.delete("/todos/:id", async (req: Request, res: Response) => {
  const { id } = req.params;
  try {
    const result = await pool.query("DELETE FROM todos WHERE id = $1 RETURNING *", [id]);
    if (result.rows.length === 0) {
      res.status(404).json({ error: "Todo not found" });
      return;
    }
    res.status(204).send();
  } catch (err) {
    res.status(500).json({ error: "Database error" });
  }
});

export { router };
