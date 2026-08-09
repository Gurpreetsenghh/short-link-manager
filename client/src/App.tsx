import { useEffect, useState } from "react";
import { listLinks, type Link } from "./api";

export default function App() {
  const [links, setLinks] = useState<Link[]>([]);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    listLinks({})
      .then((res) => setLinks(res.items))
      .catch((e) => setError(e.message));
  }, []);

  return (
    <div style={{ padding: 24, fontFamily: "sans-serif" }}>
      <h1>Short Link Manager</h1>
      {error && <p style={{ color: "red" }}>{error}</p>}
      <ul>
        {links.map((l) => (
          <li key={l.id}>
            {l.slug} → {l.destination} ({l.clickCount} clicks)
          </li>
        ))}
      </ul>
    </div>
  );
}