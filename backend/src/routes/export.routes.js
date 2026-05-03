import express from "express";
import { generatePDF, getPDFFilename } from "../export/pdfRenderer.js";

const router = express.Router();

/**
 * GET /api/export/pdf
 * Generates and streams the PDF for the current session.
 * Requires all pipeline steps to be completed.
 */
router.get("/pdf", async (req, res) => {
  try {
    const pipeline = req.session.pipeline;

    if (!pipeline) {
      return res.status(404).json({ error: "No active session." });
    }

    const { context, stepStatuses } = pipeline;

    // Require at minimum: content generated
    if (!context.content) {
      return res.status(400).json({
        error: "Content must be generated before exporting. Complete step 4 first.",
      });
    }

    // Warn if optional steps are missing but don't block
    const missing = [];
    if (!context.enhancements) missing.push("enhancements");
    if (!context.sellReady)    missing.push("sell-ready package");

    console.log(`[PDF Export] Generating ${context.productType} PDF${missing.length ? ` (missing: ${missing.join(", ")})` : ""}...`);

    const pdfBuffer = await generatePDF(context);
    const filename  = getPDFFilename(context);

    res.setHeader("Content-Type", "application/pdf");
    res.setHeader("Content-Disposition", `attachment; filename="${filename}"`);
    res.setHeader("Content-Length", pdfBuffer.length);
    res.setHeader("Cache-Control", "no-cache");

    res.send(pdfBuffer);

    console.log(`[PDF Export] Done — ${filename} (${Math.round(pdfBuffer.length / 1024)}kb)`);
  } catch (err) {
    console.error("[PDF Export Error]", err);
    res.status(500).json({
      error: "PDF generation failed.",
      details: process.env.NODE_ENV === "development" ? err.message : undefined,
    });
  }
});

/**
 * GET /api/export/preview
 * Returns the raw HTML that would be rendered to PDF.
 * Useful for debugging templates in development.
 */
router.get("/preview", async (req, res) => {
  if (process.env.NODE_ENV !== "development") {
    return res.status(403).json({ error: "Preview only available in development." });
  }

  try {
    const pipeline = req.session.pipeline;
    if (!pipeline) return res.status(404).json({ error: "No active session." });

    const { context } = pipeline;
    if (!context.content) {
      return res.status(400).json({ error: "Content not yet generated." });
    }

    const { buildEbookHTML }     = await import("../export/ebookTemplate.js");
    const { buildBlueprintHTML } = await import("../export/blueprintTemplate.js");

    const html = context.productType === "ebook"
      ? buildEbookHTML(context)
      : buildBlueprintHTML(context);

    res.setHeader("Content-Type", "text/html");
    res.send(html);
  } catch (err) {
    console.error("[Preview Error]", err);
    res.status(500).json({ error: err.message });
  }
});

export default router;
