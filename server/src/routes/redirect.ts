import { Router } from "express";
import { db } from "../db.js";

export const redirectRouter = Router();

redirectRouter.get("/:slug", (req, res) => {
  const { slug } = req.params;

  // Does the link exist at all?
  const link = db.prepare("SELECT * FROM links WHERE slug = ?").get(slug) as
    | { id: number; destination: string; cap: number | null; click_count: number; disabled: number }
    | undefined;

  if (!link) {
    return res.status(404).json({ error: "not_found" });
  }


  const result = db
    .prepare(
      `UPDATE links
       SET click_count = click_count + 1
       WHERE id = ?
         AND disabled = 0
         AND (cap IS NULL OR click_count < cap)`
    )
    .run(link.id);

  if (result.changes === 0) {

    // disabled=1 or cap was already reached.
    return res.status(410).json({ error: "gone" });
  }

  // Log the click
  const referrer = req.headers.referer ?? req.headers.referrer ?? null;
  db.prepare(`INSERT INTO clicks (link_id, referrer) VALUES (?, ?)`).run(
    link.id,
    typeof referrer === "string" ? referrer : null
  );

  return res.redirect(302, link.destination);
});