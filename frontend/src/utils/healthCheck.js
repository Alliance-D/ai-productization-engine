import { useState, useEffect } from "react";

/**
 * In local dev, VITE_API_URL is NOT set — Vite's proxy handles /api → localhost:3001.
 * In production (Vercel), VITE_API_URL = https://your-backend.railway.app/api
 *
 * The health endpoint lives at /health (no /api prefix) on the backend.
 * So we derive the base URL carefully:
 *   - Dev:  "" → health check hits /api/health (proxied by Vite to backend /api/health)
 *   - Prod: https://backend.railway.app/api → https://backend.railway.app/health
 */
function getHealthURL() {
  const apiURL = import.meta.env.VITE_API_URL;
  if (apiURL) {
    // Production: strip /api suffix to get the root backend URL
    return apiURL.replace(/\/api$/, "") + "/health";
  }
  // Local dev: use the Vite proxy — /api is proxied to localhost:3001
  // We add a /health route under /api so the proxy handles it
  return "/api/health";
}

/**
 * Checks backend connectivity on mount.
 * Returns { status: 'checking'|'ok'|'unreachable', mockMode: bool }
 */
export function useBackendHealth() {
  const [status,   setStatus]   = useState("checking");
  const [mockMode, setMockMode] = useState(false);

  useEffect(() => {
    const controller = new AbortController();
    const timeout    = setTimeout(() => controller.abort(), 8000);

    fetch(getHealthURL(), {
      credentials: "include",
      signal:      controller.signal,
    })
      .then((res) => res.ok ? res.json() : Promise.reject(new Error(`HTTP ${res.status}`)))
      .then((data) => {
        setStatus("ok");
        setMockMode(data.mockMode === true);
      })
      .catch((err) => {
        if (err.name !== "AbortError") {
          console.warn("[HealthCheck] Backend unreachable:", err.message);
        }
        setStatus("unreachable");
      })
      .finally(() => clearTimeout(timeout));

    return () => { controller.abort(); clearTimeout(timeout); };
  }, []);

  return { status, mockMode };
}

/**
 * Session recovery hook.
 * On mount, checks if a pipeline session already exists on the backend
 * and restores it to the Zustand store if so.
 */
export function useSessionRecovery(store) {
  const [recovered, setRecovered] = useState(false);

  useEffect(() => {
    if (store.sessionStarted) { setRecovered(true); return; }

    const BASE_API = import.meta.env.VITE_API_URL || "/api";

    fetch(`${BASE_API}/pipeline/session`, { credentials: "include" })
      .then((res) => res.ok ? res.json() : null)
      .then((data) => {
        if (data?.session?.steps && data.session.productType) {
          store.setProductType(data.session.productType);
          store.setSessionStarted(data.session.steps);
          const active = data.session.steps.find((s) => s.status === "active");
          if (active) store.setCurrentStep(active.key);

          return fetch(`${BASE_API}/pipeline/session/context`, { credentials: "include" })
            .then((r) => r.ok ? r.json() : null)
            .then((ctxData) => {
              if (ctxData?.context) {
                const ctx  = ctxData.context;
                const keys = ["ideaRefinement","productThinking","outline","content","enhancements","sellReady"];
                keys.forEach((key) => {
                  if (ctx[key]) store.onStepComplete(key, ctx[key], data.session.steps, ctx);
                });
              }
            });
        }
      })
      .catch(() => {})
      .finally(() => setRecovered(true));
  }, []);

  return recovered;
}
