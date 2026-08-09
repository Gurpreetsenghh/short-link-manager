import { Router } from "express";
import { db } from "../db.js";
import { getClicksByDayLast7 } from "./stats.js";

import {
  generateRandomSlug,
  isValidSlugFormat,
  isReservedSlug,
  isValidUrl,
} from "../lib/slug.js";

export const linksRouter = Router();

function toClientLink(row: any) {
  return {
    id: row.id,
    slug: row.slug,
    destination: row.destination,
    cap: row.cap,
    clickCount: row.click_count,
    disabled: Boolean(row.disabled),
    createdAt: row.created_at,
  };
}

// POST /api/links — create
linksRouter.post("/", (req, res) => {
  const { destination, slug, cap } = req.body ?? {};

  if (typeof destination !== "string" || !isValidUrl(destination)) {
    return res.status(400).json({ error: "invalid_destination" });
  }

  if (cap !== undefined && cap !== null) {
    if (!Number.isInteger(cap) || cap <= 0) {
      return res.status(400).json({ error: "invalid_cap" });
    }
  }

  let finalSlug: string;

  if (slug !== undefined && slug !== null && slug !== "") {
    if (typeof slug !== "string" || !isValidSlugFormat(slug) || isReservedSlug(slug)) {
      return res.status(400).json({ error: "invalid_slug_format" });
    }
    const existing = db.prepare("SELECT id FROM links WHERE slug = ?").get(slug);
    if (existing) {
      return res.status(409).json({ error: "slug_taken" });
    }
    finalSlug = slug;
  } else {
    // generate a random slug, retry on the rare collision
    let candidate = generateRandomSlug();
    let attempts = 0;
    while (db.prepare("SELECT id FROM links WHERE slug = ?").get(candidate) && attempts < 10) {
      candidate = generateRandomSlug();
      attempts++;
    }
    finalSlug = candidate;
  }

  const result = db
    .prepare(
      `INSERT INTO links (slug, destination, cap) VALUES (?, ?, ?)`
    )
    .run(finalSlug, destination, cap ?? null);

  const row = db.prepare("SELECT * FROM links WHERE id = ?").get(result.lastInsertRowid);
  res.status(201).json(toClientLink(row));
});

// GET /api/links — list, search, paginate (server-side)
linksRouter.get("/", (req, res) => {
  const q = typeof req.query.q === "string" ? req.query.q.trim() : "";
  const page = Math.max(1, parseInt(String(req.query.page ?? "1"), 10) || 1);
  const limit = Math.min(100, Math.max(1, parseInt(String(req.query.limit ?? "20"), 10) || 20));
  const offset = (page - 1) * limit;

  const whereClause = q ? `WHERE slug LIKE @q OR destination LIKE @q` : "";
  const params = q ? { q: `%${q}%` } : {};

  const total = (
    db.prepare(`SELECT COUNT(*) as count FROM links ${whereClause}`).get(params) as any
  ).count;

  const items = db
    .prepare(
      `SELECT * FROM links ${whereClause} ORDER BY created_at DESC LIMIT @limit OFFSET @offset`
    )
    .all({ ...params, limit, offset });

  res.json({
    items: items.map(toClientLink),
    page,
    limit,
    total,
  });
});

// GET /api/links/:id — detail + 7-day stats
linksRouter.get("/:id", (req, res) => {
  const id = parseInt(req.params.id, 10);
  if (!Number.isInteger(id)) {
    return res.status(400).json({ error: "invalid_id" });
  }

  const row = db.prepare("SELECT * FROM links WHERE id = ?").get(id);
  if (!row) {
    return res.status(404).json({ error: "not_found" });
  }

  const clicksByDay = getClicksByDayLast7(id);

  res.json({
    link: toClientLink(row),
    clicksByDay,
  });
});

// PATCH /api/links/:id — disable/enable
linksRouter.patch("/:id", (req, res) => {
  const id = parseInt(req.params.id, 10);
  if (!Number.isInteger(id)) {
    return res.status(400).json({ error: "invalid_id" });
  }

  const { disabled } = req.body ?? {};
  if (typeof disabled !== "boolean") {
    return res.status(400).json({ error: "invalid_disabled_value" });
  }

  const existing = db.prepare("SELECT id FROM links WHERE id = ?").get(id);
  if (!existing) {
    return res.status(404).json({ error: "not_found" });
  }

  db.prepare("UPDATE links SET disabled = ? WHERE id = ?").run(disabled ? 1 : 0, id);

  const row = db.prepare("SELECT * FROM links WHERE id = ?").get(id);
  res.json(toClientLink(row));
});

// DELETE /api/links/:id
linksRouter.delete("/:id", (req, res) => {
  const id = parseInt(req.params.id, 10);
  if (!Number.isInteger(id)) {
    return res.status(400).json({ error: "invalid_id" });
  }

  const existing = db.prepare("SELECT id FROM links WHERE id = ?").get(id);
  if (!existing) {
    return res.status(404).json({ error: "not_found" });
  }

  // clicks rows are removed automatically via ON DELETE CASCADE in the schema
  db.prepare("DELETE FROM links WHERE id = ?").run(id);

  res.status(204).send();
});