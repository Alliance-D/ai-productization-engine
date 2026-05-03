import {
  MOCK_IDEA_REFINEMENT,
  MOCK_PRODUCT_THINKING,
  MOCK_OUTLINE_EBOOK,
  MOCK_OUTLINE_BLUEPRINT,
  MOCK_CONTENT_EBOOK,
  MOCK_CONTENT_BLUEPRINT,
  MOCK_ENHANCEMENTS,
  MOCK_SELL_READY,
} from "./mockData.js";

const delay = (ms) => new Promise((res) => setTimeout(res, ms));

/**
 * Matches the calling step using the SYSTEM prompt's unique opening phrase.
 * Each step module has a distinct system prompt — we key off that, not the
 * user prompt (which contains accumulated context that can confuse matching).
 */
function getMockResponse(systemPrompt, userPrompt) {
  const sys  = systemPrompt.toLowerCase();
  const user = userPrompt.toLowerCase();

  // ── Match on system prompt first (most reliable) ──────────────────────────

  // Step 1 — ideaRefinement.js
  // SYSTEM: "You are a senior product strategist who helps creators turn vague ideas..."
  if (sys.includes("senior product strategist") || sys.includes("vague ideas into specific"))
    return JSON.stringify(MOCK_IDEA_REFINEMENT);

  // Step 2 — productThinking.js
  // SYSTEM: "You are a product positioning expert who helps digital product creators..."
  if (sys.includes("product positioning expert") || sys.includes("before state") && sys.includes("after state"))
    return JSON.stringify(MOCK_PRODUCT_THINKING);

  // Step 3a — outlineGenerator.js (ebook)
  // SYSTEM: "You are a professional ebook architect and content strategist."
  if (sys.includes("ebook architect") || sys.includes("narrative arcs"))
    return JSON.stringify(MOCK_OUTLINE_EBOOK);

  // Step 3b — outlineGenerator.js (blueprint)
  // SYSTEM: "You are a professional systems designer and action plan architect."
  if (sys.includes("systems designer") || sys.includes("action plan architect"))
    return JSON.stringify(MOCK_OUTLINE_BLUEPRINT);

  // Step 4 — contentEngine.js (ebook sections)
  // SYSTEM: "You are an expert ebook writer who creates genuinely useful..."
  if (sys.includes("expert ebook writer")) {
    if (user.includes("introduction"))
      return JSON.stringify({ narrative: MOCK_CONTENT_EBOOK.introduction });
    if (user.includes("conclusion"))
      return JSON.stringify({ narrative: MOCK_CONTENT_EBOOK.conclusion });
    // Chapter — return whichever chapter index is requested, fallback to chapter 1
    const chapterMatch = user.match(/chapter (\d+) of/);
    const idx = chapterMatch ? parseInt(chapterMatch[1]) - 1 : 0;
    const chapter = MOCK_CONTENT_EBOOK.chapters[idx] || MOCK_CONTENT_EBOOK.chapters[0];
    return JSON.stringify(chapter);
  }

  // Step 4 — contentEngine.js (blueprint sections)
  // SYSTEM: "You are an expert action plan writer..."
  if (sys.includes("expert action plan writer") || sys.includes("step-by-step blueprints")) {
    if (user.includes("overview"))
      return JSON.stringify({ narrative: MOCK_CONTENT_BLUEPRINT.overview });
    // Phase — return the right phase or fallback to phase 1
    const phaseMatch = user.match(/phase (\d+) of/);
    const idx = phaseMatch ? parseInt(phaseMatch[1]) - 1 : 0;
    const phase = MOCK_CONTENT_BLUEPRINT.phases[idx] || MOCK_CONTENT_BLUEPRINT.phases[0];
    return JSON.stringify(phase);
  }

  // Step 5 — enhancementLayer.js
  // SYSTEM: "You are a digital product enhancement specialist."
  if (sys.includes("enhancement specialist") || sys.includes("master checklist"))
    return JSON.stringify(MOCK_ENHANCEMENTS);

  // Step 6 — sellReady.js
  // SYSTEM: "You are a world-class digital product copywriter and positioning strategist."
  if (sys.includes("copywriter and positioning strategist") || sys.includes("world-class digital product"))
    return JSON.stringify(MOCK_SELL_READY);

  // ── Fallback: try user prompt keywords ────────────────────────────────────
  if (user.includes("refinedconcept") || user.includes("targetaudience"))
    return JSON.stringify(MOCK_IDEA_REFINEMENT);

  if (user.includes("valueproposition") || user.includes("productpromise"))
    return JSON.stringify(MOCK_PRODUCT_THINKING);

  console.warn("[MockClient] No match found for system prompt:", sys.slice(0, 80));
  return JSON.stringify({ message: "Mock fallback — step not matched" });
}

/**
 * Mock callClaude — same signature as real client.
 */
export async function callClaude(systemPrompt, userPrompt, maxTokens) {
  await delay(500);
  return getMockResponse(systemPrompt, userPrompt);
}

/**
 * Mock streamClaude — same signature as real client.
 * Sends response word-by-word via SSE to simulate real streaming.
 */
export async function streamClaude(systemPrompt, userPrompt, res, maxTokens) {
  const fullText = getMockResponse(systemPrompt, userPrompt);
  const words    = fullText.split(" ");

  for (const word of words) {
    res.write(`data: ${JSON.stringify({ type: "token", content: word + " " })}\n\n`);
    await delay(6);
  }

  res.write(`data: ${JSON.stringify({ type: "done", fullContent: fullText })}\n\n`);
  return fullText;
}

/**
 * SSE headers — same as real client.
 */
export function setSSEHeaders(res) {
  res.setHeader("Content-Type",      "text/event-stream");
  res.setHeader("Cache-Control",     "no-cache");
  res.setHeader("Connection",        "keep-alive");
  res.setHeader("X-Accel-Buffering", "no");
  res.flushHeaders();
}
