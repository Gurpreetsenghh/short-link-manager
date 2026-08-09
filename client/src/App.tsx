import { Routes, Route, Link as RouterLink } from "react-router-dom";
import ListPage from "./pages/ListPage";
import DetailPage from "./pages/DetailPage";

export default function App() {
  return (
    <div style={{ maxWidth: 900, margin: "0 auto", padding: 24, fontFamily: "sans-serif" }}>
      <h1>
        <RouterLink to="/" style={{ textDecoration: "none", color: "inherit" }}>
          Short Link Manager
        </RouterLink>
      </h1>
      <Routes>
        <Route path="/" element={<ListPage />} />
        <Route path="/links/:id" element={<DetailPage />} />
      </Routes>
    </div>
  );
}