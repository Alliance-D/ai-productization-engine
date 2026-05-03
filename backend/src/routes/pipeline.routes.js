import express from "express";
import {
  createSession,
  completeStep,
  editStep,
  getSessionSummary,
  canSubmitStep,
} from "../pipeline/orchestrator.js";
import { setSSEHeaders } from "../ai/claudeClient.js";
import { processIdeaRefinement } from "../steps/ideaRefinement.js";
import { processProductThinking } from "../steps/productThinking.js";
import { processOutlineGeneration } from "../steps/outlineGenerator.js";
import { streamEbookContent, streamBlueprintContent } from "../steps/contentEngine.js";
import { processEnhancementLayer } from "../steps/enhancementLayer.js";
import { processSellReady } from "../steps/sellReady.js";

const router = express.Router();

// ─── Session Management ───────────────────────────────────────────────────────

// Start a new pipeline session
router.post("/session/start", (req, res) => {
  const { productType } = req.body;

  if (!["ebook", "blueprint"].includes(productType)) {
    return res.status(400).json({ error: "productType must be 'ebook' or 'blueprint'" });
  }

  req.session.pipeline = createSession(productType);
  res.json({
    success: true,
    session: getSessionSummary(req.session.pipeline),
  });
});

// Get current session state
router.get("/session", (req, res) => {
  if (!req.session.pipeline) {
    return res.status(404).json({ error: "No active session. Start a new pipeline first." });
  }
  res.json({ session: getSessionSummary(req.session.pipeline) });
});

// Get the full context (for frontend to display completed step data)
router.get("/session/context", (req, res) => {
  if (!req.session.pipeline) {
    return res.status(404).json({ error: "No active session." });
  }
  res.json({ context: req.session.pipeline.context });
});

// Reset session (start over)
router.delete("/session", (req, res) => {
  req.session.pipeline = null;
  res.json({ success: true, message: "Session cleared." });
});

// ─── Step: Idea Refinement ────────────────────────────────────────────────────

router.post("/step/idea-refinement", async (req, res) => {
  try {
    const pipeline = req.session.pipeline;
    if (!pipeline) return res.status(404).json({ error: "No active session." });

    const { rawIdea, isEdit } = req.body;
    if (!rawIdea) return res.status(400).json({ error: "rawIdea is required." });

    const result = await processIdeaRefinement(rawIdea, pipeline.productType);

    if (isEdit) {
      req.session.pipeline = editStep(pipeline, "ideaRefinement", result);
    } else {
      req.session.pipeline = completeStep(pipeline, "ideaRefinement", result);
    }

    res.json({
      success: true,
      data: result,
      session: getSessionSummary(req.session.pipeline),
      invalidatedSteps: req.session.pipeline.invalidatedSteps || [],
    });
  } catch (err) {
    console.error("[idea-refinement]", err);
    res.status(500).json({ error: err.message });
  }
});

// ─── Step: Product Thinking ───────────────────────────────────────────────────

router.post("/step/product-thinking", async (req, res) => {
  try {
    const pipeline = req.session.pipeline;
    if (!pipeline) return res.status(404).json({ error: "No active session." });

    if (!canSubmitStep(pipeline, "productThinking")) {
      return res.status(400).json({ error: "Complete idea refinement first." });
    }

    const { beforeState, afterState, tone, isEdit } = req.body;

    const result = await processProductThinking(pipeline.context, {
      beforeState,
      afterState,
      tone,
    });

    if (isEdit) {
      req.session.pipeline = editStep(pipeline, "productThinking", result);
    } else {
      req.session.pipeline = completeStep(pipeline, "productThinking", result);
    }

    res.json({
      success: true,
      data: result,
      session: getSessionSummary(req.session.pipeline),
      invalidatedSteps: req.session.pipeline.invalidatedSteps || [],
    });
  } catch (err) {
    console.error("[product-thinking]", err);
    res.status(500).json({ error: err.message });
  }
});

// ─── Step: Outline Generation ─────────────────────────────────────────────────

router.post("/step/outline", async (req, res) => {
  try {
    const pipeline = req.session.pipeline;
    if (!pipeline) return res.status(404).json({ error: "No active session." });

    if (!canSubmitStep(pipeline, "outline")) {
      return res.status(400).json({ error: "Complete previous steps first." });
    }

    const { isEdit, customOutline } = req.body;

    // Allow user to pass a manually edited outline instead of regenerating
    const result = customOutline
      ? customOutline
      : await processOutlineGeneration(pipeline.context);

    if (isEdit) {
      req.session.pipeline = editStep(pipeline, "outline", result);
    } else {
      req.session.pipeline = completeStep(pipeline, "outline", result);
    }

    res.json({
      success: true,
      data: result,
      session: getSessionSummary(req.session.pipeline),
      invalidatedSteps: req.session.pipeline.invalidatedSteps || [],
    });
  } catch (err) {
    console.error("[outline]", err);
    res.status(500).json({ error: err.message });
  }
});

// ─── Step: Content Generation (SSE streaming) ─────────────────────────────────

router.get("/step/content/stream", async (req, res) => {
  try {
    const pipeline = req.session.pipeline;
    if (!pipeline) {
      res.status(404).json({ error: "No active session." });
      return;
    }

    if (!canSubmitStep(pipeline, "content")) {
      res.status(400).json({ error: "Complete previous steps first." });
      return;
    }

    setSSEHeaders(res);

    const isEbook = pipeline.productType === "ebook";
    const content = isEbook
      ? await streamEbookContent(pipeline.context, res)
      : await streamBlueprintContent(pipeline.context, res);

    // Save completed content to session
    req.session.pipeline = completeStep(pipeline, "content", content);
    req.session.save();

    res.end();
  } catch (err) {
    console.error("[content-stream]", err);
    res.write(`data: ${JSON.stringify({ type: "error", message: err.message })}\n\n`);
    res.end();
  }
});

// ─── Step: Enhancement Layer ──────────────────────────────────────────────────

router.post("/step/enhancements", async (req, res) => {
  try {
    const pipeline = req.session.pipeline;
    if (!pipeline) return res.status(404).json({ error: "No active session." });

    if (!canSubmitStep(pipeline, "enhancements")) {
      return res.status(400).json({ error: "Complete content generation first." });
    }

    const result = await processEnhancementLayer(pipeline.context);
    req.session.pipeline = completeStep(pipeline, "enhancements", result);

    res.json({
      success: true,
      data: result,
      session: getSessionSummary(req.session.pipeline),
    });
  } catch (err) {
    console.error("[enhancements]", err);
    res.status(500).json({ error: err.message });
  }
});

// ─── Step: Sell-Ready ─────────────────────────────────────────────────────────

router.post("/step/sell-ready", async (req, res) => {
  try {
    const pipeline = req.session.pipeline;
    if (!pipeline) return res.status(404).json({ error: "No active session." });

    if (!canSubmitStep(pipeline, "sellReady")) {
      return res.status(400).json({ error: "Complete all previous steps first." });
    }

    const result = await processSellReady(pipeline.context);
    req.session.pipeline = completeStep(pipeline, "sellReady", result);

    res.json({
      success: true,
      data: result,
      session: getSessionSummary(req.session.pipeline),
    });
  } catch (err) {
    console.error("[sell-ready]", err);
    res.status(500).json({ error: err.message });
  }
});

export default router;
