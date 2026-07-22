import dotenv from "dotenv";
dotenv.config();

import express, { type Request, type Response } from "express";
import cors from "cors";
import { runPipeline } from "./orchestrator/pipeline.js";

const app = express();
const PORT = process.env.PORT ?? 3000;

app.use(cors());
app.use(express.json());

/**
 * POST /plan
 * Body: { "message": "I want to fly from Srinagar to Delhi..." }
 */
app.post("/plan", async (req: Request, res: Response) => {
  const { message } = req.body as { message?: unknown };

  if (!message || typeof message !== "string" || message.trim() === "") {
    res.status(400).json({
      error: "Missing or invalid field: `message` must be a non-empty string.",
    });
    return;
  }

  try {
    const result = await runPipeline(message.trim());
    res.json(result);
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : String(err);
    console.error("Pipeline error:", err);
    res.status(500).json({ error: "Pipeline failed.", detail: message });
  }
});

/**
 * GET /health
 */
app.get("/health", (_req: Request, res: Response) => {
  res.json({ status: "ok", timestamp: new Date().toISOString() });
});

app.listen(PORT, () => {
  console.log(`TripForge server running on http://localhost:${PORT}`);
  console.log(`  POST /plan   — run the trip planning pipeline`);
  console.log(`  GET  /health — health check`);
});
