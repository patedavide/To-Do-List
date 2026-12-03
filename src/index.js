
import { Hono } from "hono";

const app = new Hono();

// READ: recupera tutti i task
app.get("/api/todos", async (c) => {
  try {
    const { results } = await c.env.DB
      .prepare("SELECT * FROM todos ORDER BY id DESC")
      .all();

    return c.json(results);
  } catch (error) {
    console.error(error);
    return c.json({ error: "Errore nel caricamento dei task" }, 500);
  }
});

// CREATE: aggiunge un task
app.post("/api/todos", async (c) => {
  try {
    const { title } = await c.req.json();

    if (typeof title !== "string" || !title.trim()) {
      return c.json({ error: "Il titolo è obbligatorio" }, 400);
    }

    const result = await c.env.DB
      .prepare(`
        INSERT INTO todos (title, completed, created_at, updated_at)
        VALUES (?, 0, datetime('now'), NULL)
      `)
      .bind(title.trim())
      .run();

    return c.json({
      id: result.meta.last_row_id,
      title: title.trim(),
      completed: 0,
      created_at: new Date().toISOString().replace("T", " ").slice(0, 19),
      updated_at: null
    }, 201);

  } catch (error) {
    console.error(error);
    return c.json({ error: "Errore nel salvataggio" }, 500);
  }
});

// UPDATE: modifica il titolo o lo stato
app.put("/api/todos/:id", async (c) => {
  try {
    const id = Number(c.req.param("id"));
    const body = await c.req.json();

    if (!Number.isInteger(id) || id <= 0) {
      return c.json({ error: "ID non valido" }, 400);
    }

    if (
      typeof body.title !== "string" ||
      !body.title.trim() ||
      ![0, 1].includes(Number(body.completed))
    ) {
      return c.json({ error: "Dati non validi" }, 400);
    }

    const result = await c.env.DB
      .prepare(`
        UPDATE todos
        SET title = ?,
            completed = ?,
            updated_at = datetime('now')
        WHERE id = ?
      `)
      .bind(body.title.trim(), Number(body.completed), id)
      .run();

    if (result.meta.changes === 0) {
      return c.json({ error: "Task non trovato" }, 404);
    }

    return c.json({ message: "Task aggiornato" });

  } catch (error) {
    console.error(error);
    return c.json({ error: "Errore durante la modifica" }, 500);
  }
});

// DELETE: elimina un task
app.delete("/api/todos/:id", async (c) => {
  try {
    const id = Number(c.req.param("id"));

    if (!Number.isInteger(id) || id <= 0) {
      return c.json({ error: "ID non valido" }, 400);
    }

    const result = await c.env.DB
      .prepare("DELETE FROM todos WHERE id = ?")
      .bind(id)
      .run();

    if (result.meta.changes === 0) {
      return c.json({ error: "Task non trovato" }, 404);
    }

    return c.json({ message: "Task eliminato" });

  } catch (error) {
    console.error(error);
    return c.json({ error: "Errore durante l'eliminazione" }, 500);
  }
});

export default app;
