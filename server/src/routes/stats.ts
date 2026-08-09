import { db } from "../db.js";

// Returns the last 7 UTC calendar days (oldest first), zero-filled.
export function getClicksByDayLast7(linkId: number): { date: string; count: number }[] {
  const rows = db
    .prepare(
      `SELECT date(clicked_at) as day, COUNT(*) as count
       FROM clicks
       WHERE link_id = ?
         AND clicked_at >= datetime('now', '-6 days', 'start of day')
       GROUP BY day`
    )
    .all(linkId) as { day: string; count: number }[];

  const countsByDay = new Map(rows.map((r) => [r.day, r.count]));

  const result: { date: string; count: number }[] = [];
  const today = new Date();
  for (let i = 6; i >= 0; i--) {
    const d = new Date(Date.UTC(today.getUTCFullYear(), today.getUTCMonth(), today.getUTCDate()));
    d.setUTCDate(d.getUTCDate() - i);
    const iso = d.toISOString().slice(0, 10); // YYYY-MM-DD
    result.push({ date: iso, count: countsByDay.get(iso) ?? 0 });
  }
  return result;
}