import { useEffect, useState } from "react";
import { Link as RouterLink } from "react-router-dom";
import { listLinks, createLink, setDisabled, deleteLink, type Link } from "../api";

const LIMIT = 10;

export default function ListPage() {
  const [items, setItems] = useState<Link[]>([]);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const [q, setQ] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  // create form state
  const [destination, setDestination] = useState("");
  const [slug, setSlug] = useState("");
  const [cap, setCap] = useState("");
  const [formError, setFormError] = useState<string | null>(null);

  function load() {
    setLoading(true);
    listLinks({ q, page, limit: LIMIT })
      .then((res) => {
        setItems(res.items);
        setTotal(res.total);
        setError(null);
      })
      .catch((e) => setError(e.message))
      .finally(() => setLoading(false));
  }

  // debounce search
  useEffect(() => {
    const t = setTimeout(() => {
      setPage(1);
      load();
    }, 300);
    return () => clearTimeout(t);
  }, [q]);

  useEffect(() => {
    load();
  }, [page]);

  async function handleCreate(e: React.FormEvent) {
    e.preventDefault();
    setFormError(null);
    try {
      await createLink({
        destination,
        slug: slug || undefined,
        cap: cap ? Number(cap) : null,
      });
      setDestination("");
      setSlug("");
      setCap("");
      setPage(1);
      load();
    } catch (err: any) {
      if (err.message === "slug_taken") {
        setFormError("That slug is already taken. Try another.");
      } else if (err.message === "invalid_destination") {
        setFormError("Enter a valid http(s) URL.");
      } else if (err.message === "invalid_slug_format") {
        setFormError("Slug must be 3-50 chars: letters, numbers, hyphens.");
      } else {
        setFormError(err.message);
      }
    }
  }

  async function handleToggle(link: Link) {
    await setDisabled(link.id, !link.disabled);
    load();
  }

  async function handleDelete(link: Link) {
    if (!confirm(`Delete "${link.slug}"? This can't be undone.`)) return;
    await deleteLink(link.id);
    load();
  }

  const totalPages = Math.max(1, Math.ceil(total / LIMIT));

  return (
    <div>
      <form onSubmit={handleCreate} style={{ marginBottom: 24, display: "grid", gap: 8, maxWidth: 500 }}>
        <h3>Create link</h3>
        <input
          placeholder="Destination URL (required)"
          value={destination}
          onChange={(e) => setDestination(e.target.value)}
          required
        />
        <input
          placeholder="Custom slug (optional)"
          value={slug}
          onChange={(e) => setSlug(e.target.value)}
        />
        <input
          placeholder="Click cap (optional)"
          type="number"
          min={1}
          value={cap}
          onChange={(e) => setCap(e.target.value)}
        />
        <button type="submit">Create</button>
        {formError && <p style={{ color: "red", margin: 0 }}>{formError}</p>}
      </form>

      <input
        placeholder="Search by slug or destination..."
        value={q}
        onChange={(e) => setQ(e.target.value)}
        style={{ marginBottom: 12, width: "100%", maxWidth: 500 }}
      />

      {error && <p style={{ color: "red" }}>{error}</p>}
      {loading && <p>Loading...</p>}

      <table style={{ width: "100%", borderCollapse: "collapse" }}>
        <thead>
          <tr style={{ textAlign: "left", borderBottom: "1px solid #ccc" }}>
            <th>Slug</th>
            <th>Destination</th>
            <th>Status</th>
            <th>Clicks</th>
            <th></th>
          </tr>
        </thead>
        <tbody>
          {items.map((l) => (
            <tr key={l.id} style={{ borderBottom: "1px solid #eee" }}>
              <td>
                <RouterLink to={`/links/${l.id}`}>{l.slug}</RouterLink>
              </td>
              <td style={{ maxWidth: 300, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>
                {l.destination}
              </td>
              <td>{l.disabled ? "Disabled" : l.cap && l.clickCount >= l.cap ? "Capped" : "Active"}</td>
              <td>
                {l.clickCount}
                {l.cap ? ` / ${l.cap}` : ""}
              </td>
              <td>
                <button onClick={() => handleToggle(l)}>{l.disabled ? "Enable" : "Disable"}</button>{" "}
                <button onClick={() => handleDelete(l)}>Delete</button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>

      <div style={{ marginTop: 12, display: "flex", gap: 8, alignItems: "center" }}>
        <button disabled={page <= 1} onClick={() => setPage((p) => p - 1)}>
          Prev
        </button>
        <span>
          Page {page} of {totalPages}
        </span>
        <button disabled={page >= totalPages} onClick={() => setPage((p) => p + 1)}>
          Next
        </button>
      </div>
    </div>
  );
}