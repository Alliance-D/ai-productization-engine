import express  from "express";
import session  from "express-session";
import cors     from "cors";
import dotenv   from "dotenv";

// Load .env FIRST — before any other imports that read process.env
dotenv.config();

import { validateEnv }  from "./ai/claudeClient.js";
import pipelineRoutes   from "./routes/pipeline.routes.js";
import exportRoutes     from "./routes/export.routes.js";

// Validate required environment variables immediately at startup
validateEnv();

const app  = express();
const PORT = process.env.PORT || 3001;

// ─── Middleware ───────────────────────────────────────────────────────────────

app.use(cors({
  origin:      process.env.FRONTEND_URL || "http://localhost:5173",
  credentials: true,
}));

app.use(express.json());

app.use(session({
  secret:            process.env.SESSION_SECRET || "dev-secret-change-in-production",
  resave:            false,
  saveUninitialized: false,
  cookie: {
    secure:   process.env.NODE_ENV === "production",
    httpOnly: true,
    maxAge:   1000 * 60 * 60 * 24,
    sameSite: process.env.NODE_ENV === "production" ? "none" : "lax",
  },
}));

// ─── Health check ─────────────────────────────────────────────────────────────
// Registered on BOTH /health and /api/health so it works:
//   - Direct access in production:  GET /health
//   - Through Vite proxy in dev:    GET /api/health  → proxied to /api/health

const healthHandler = (req, res) => {
  res.json({
    status:    "ok",
    timestamp: new Date().toISOString(),
    env:       process.env.NODE_ENV,
    mockMode:  process.env.MOCK_MODE === "true",
  });
};

app.get("/health",     healthHandler);
app.get("/api/health", healthHandler);

// ─── API Routes ───────────────────────────────────────────────────────────────

app.use("/api/pipeline", pipelineRoutes);
app.use("/api/export",   exportRoutes);

// ─── Fallbacks ────────────────────────────────────────────────────────────────

app.use((req, res) => {
  res.status(404).json({ error: `Route not found: ${req.method} ${req.path}` });
});

app.use((err, req, res, next) => {
  console.error("[Server Error]", err);
  res.status(500).json({
    error:   "An unexpected server error occurred.",
    details: process.env.NODE_ENV === "development" ? err.message : undefined,
  });
});

// ─── Start ────────────────────────────────────────────────────────────────────

app.listen(PORT, () => {
  const mock = process.env.MOCK_MODE === "true" ? " [MOCK MODE]" : "";
  console.log(`
╔══════════════════════════════════════════╗
║   AI Productization Engine — Backend     ║
║   http://localhost:${PORT}${mock.padEnd(18)}  ║
╚══════════════════════════════════════════╝
  `);
});

export default app;
