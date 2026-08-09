import { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { BarChart, Bar, XAxis, YAxis, Tooltip, CartesianGrid, ResponsiveContainer } from "recharts";
import { getLink, setDisabled, deleteLink, type DetailResponse } from "../api";

export default function DetailPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [data, setData] = useState<DetailResponse | null>(null);
  const [error, setError] = useState<string | null>(null);

  function load() {
    getLink(Number(id))
      .then((res) => setData(res))
      .catch((e) => setError(e.message));
  }

  useEffect(load, [id]);

  if (error) return <p style={{ color: "red" }}>{error}</p>;
  if (!data) return <p>Loading...</p>;

  const { link, clicksByDay } = data;

  async function handleToggle() {
    await setDisabled(link.id, !link.disabled);
    load();
  }

  async function handleDelete() {
    if (!confirm(`Delete "${link.slug}"? This can't be undone.`)) return;
    await deleteLink(link.id);
    navigate("/");
  }

  return (
    <div>
      <p>
        <a href="/">&larr; Back to list</a>
      </p>
      <h2>{link.slug}</h2>
      <p>
        <strong>Destination:</strong> {link.destination}
      </p>
      <p>
        <strong>Status:</strong>{" "}
        {link.disabled ? "Disabled" : link.cap && link.clickCount >= link.cap ? "Capped" : "Active"}
      </p>
      <p>
        <strong>Total clicks:</strong> {link.clickCount}
        {link.cap ? ` / ${link.cap}` : ""}
      </p>
      <p>
        <strong>Created:</strong> {link.createdAt}
      </p>

      <div style={{ marginBottom: 16 }}>
        <button onClick={handleToggle}>{link.disabled ? "Enable" : "Disable"}</button>{" "}
        <button onClick={handleDelete}>Delete</button>
      </div>

      <h3>Clicks per day (last 7 days, UTC)</h3>
      <ResponsiveContainer width="100%" height={250}>
        <BarChart data={clicksByDay}>
          <CartesianGrid strokeDasharray="3 3" />
          <XAxis dataKey="date" />
          <YAxis allowDecimals={false} />
          <Tooltip />
          <Bar dataKey="count" fill="#4f46e5" />
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}