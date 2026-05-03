import axios from "axios";

const BASE_URL = import.meta.env.VITE_API_URL || "/api";

const api = axios.create({
  baseURL: BASE_URL,
  withCredentials: true,
  headers: { "Content-Type": "application/json" },
  timeout: 120000, // 2 min — content generation can be slow
});

// ─── Response interceptor — normalise errors ──────────────────────────────────

api.interceptors.response.use(
  (response) => response,
  (error) => {
    // Network error (backend unreachable)
    if (!error.response) {
      error.message = "Cannot reach the server. Check your connection and try again.";
    }
    // Session expired / not found
    if (error.response?.status === 404 && error.response?.data?.error?.includes("session")) {
      error.message = "Your session has expired. Please start a new pipeline.";
    }
    return Promise.reject(error);
  }
);

// ─── Session ──────────────────────────────────────────────────────────────────

export const startSession  = (productType) => api.post("/pipeline/session/start", { productType });
export const getSession    = ()             => api.get("/pipeline/session");
export const getContext    = ()             => api.get("/pipeline/session/context");
export const resetSession  = ()             => api.delete("/pipeline/session");

// ─── Step endpoints ───────────────────────────────────────────────────────────

export const submitIdeaRefinement  = (rawIdea, isEdit = false) =>
  api.post("/pipeline/step/idea-refinement", { rawIdea, isEdit });

export const submitProductThinking = (data, isEdit = false) =>
  api.post("/pipeline/step/product-thinking", { ...data, isEdit });

export const submitOutline = (data = {}, isEdit = false) =>
  api.post("/pipeline/step/outline", { ...data, isEdit });

export const submitEnhancements = () => api.post("/pipeline/step/enhancements");
export const submitSellReady    = () => api.post("/pipeline/step/sell-ready");

// ─── SSE streaming ────────────────────────────────────────────────────────────

/**
 * Opens an SSE connection to stream content generation.
 *
 * onProgress(message, sectionKey)
 * onSection(sectionKey, data)
 * onDone(content)
 * onError(message)
 *
 * Returns a cancel function.
 */
export function streamContent({ onProgress, onSection, onDone, onError }) {
  const url        = `${BASE_URL}/pipeline/step/content/stream`;
  const controller = new AbortController();

  fetch(url, {
    method: "GET",
    credentials: "include",
    signal: controller.signal,
    headers: { Accept: "text/event-stream" },
  })
    .then((response) => {
      if (!response.ok) throw new Error(`HTTP ${response.status}`);

      const reader  = response.body.getReader();
      const decoder = new TextDecoder();
      let buffer    = "";

      const pump = () =>
        reader.read().then(({ done, value }) => {
          if (done) return;
          buffer += decoder.decode(value, { stream: true });

          const lines = buffer.split("\n\n");
          buffer = lines.pop();

          for (const line of lines) {
            if (!line.startsWith("data: ")) continue;
            try {
              const parsed = JSON.parse(line.slice(6));
              if (parsed.type === "progress")        onProgress?.(parsed.message, parsed.sectionKey);
              else if (parsed.type === "section_complete") onSection?.(parsed.sectionKey, parsed.data);
              else if (parsed.type === "done")        onDone?.(parsed.content);
              else if (parsed.type === "error")       onError?.(parsed.message);
            } catch {}
          }
          return pump();
        });

      return pump();
    })
    .catch((err) => {
      if (err.name !== "AbortError") onError?.(err.message);
    });

  return () => controller.abort();
}

export default api;
