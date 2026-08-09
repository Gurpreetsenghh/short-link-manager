import express from "express";
import cors from "cors";
import dotenv from "dotenv";
import { db } from "./db.js";
import { linksRouter } from "./routes/links.js";
import { redirectRouter } from "./routes/redirect.js";

dotenv.config();

const app = express();
app.use(cors());
app.use(express.json());

app.get("/api/health", (_req, res) => {
  const row = db.prepare("SELECT COUNT(*) as count FROM links").get();
  res.json({ status: "ok", linksCount: (row as any).count });
});

app.use("/api/links", linksRouter);
app.use("/r", redirectRouter);

const PORT = process.env.PORT ? Number(process.env.PORT) : 3000;
app.listen(PORT, () => {
  console.log(`Server listening on http://localhost:${PORT}`);
});