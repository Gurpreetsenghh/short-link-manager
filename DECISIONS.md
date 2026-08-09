# Decisions

## 1. Custom slug already taken
Return `409 Conflict`, don't auto-modify the requested slug, as marketing users pick
custom slugs deliberately (branding, QR codes) , silently changing it to
`webinar-2` is worse UX than asking them to pick another. Random (non-custom)
slugs retry internally on collision instead, since the user has no attachment
to the exact string there.

## 2. Cap check timing + concurrent last-click race
The check and the increment happen in a single atomic SQL statement:

```sql
UPDATE links
SET click_count = click_count + 1
WHERE id = ? AND disabled = 0 AND (cap IS NULL OR click_count < cap)
```

Even with one trusted user managing links, the redirect endpoint can still
receive concurrent requests (double clicks, multiple tabs, link preview bots).
Folding the check into the `UPDATE`'s `WHERE` clause makes it atomic , SQLite
serializes writes to the file, so only one concurrent request's `UPDATE` can
match once the cap is reached; the other affects zero rows and gets `410`.
No app-level locking needed.

## 3. Stats visibility once capped
Stats stay visible always. Capping or disabling stops redirects, not visibility
into past performance , marketing still wants to see how a link did. Only
deleting a link removes its data.

## 4. Timezone for "clicks per day"
UTC, both storage and day-bucketing. Deterministic, no DST edge cases, and
appropriate for a single local user with no stated timezone. If per-user local
time were needed later, that's a display-layer conversion on the frontend, not
a change to how data is stored.

## Tradeoff I'd revisit
No ORM/query builder ,  raw SQL with prepared statements. Kept the atomic
cap-check logic transparent and easy to explain, but means schema changes
require hand written migrations rather than generated ones. With more time
I'd add a lightweight migration setup.

## Unfinished
- Optional AI feature (slug suggestion from page title) was not implemented.
  The spec states skipping it "costs nothing," and I prioritized correctness
  and documentation of the core requirements instead.
- No loading/error UI polish beyond basic states , functional but not
  refined (e.g. no toast notifications, no optimistic UI updates).

## How I used AI
Used Claude to think through architecture and API contract up front (schema,
endpoint shapes, the four decisions), and for boilerplate (Express routes,
React components, SQL). I wrote out the actual logic with an understanding of
why each piece works the way it does, and can explain and extend this
codebase.