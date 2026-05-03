import { callClaude } from "../ai/claudeClient.js";
import { buildContextSummary } from "../pipeline/contextAccumulator.js";

// ─── Ebook Outline ────────────────────────────────────────────────────────────

const EBOOK_SYSTEM_PROMPT = `You are a professional ebook architect and content strategist.

You design logical, flowing ebook structures that take readers on a clear journey from problem to transformation. You think in narrative arcs — each chapter builds on the last, momentum increases, and the reader feels genuine progress.

Rules for great ebook outlines:
- 5-8 chapters is the sweet spot for most ebooks (not too shallow, not overwhelming)
- Chapter order must follow a logical learning/transformation progression
- Each chapter has ONE core idea — not a dumping ground for everything related
- Titles should be specific and intriguing, not generic ("Chapter 1: Introduction")
- Key points should be concrete and actionable

You always respond in valid JSON. No markdown, no explanation outside the JSON.`;

const EBOOK_OUTLINE_PROMPT = (context) => `
Here is the full product context:

${buildContextSummary(context)}

Generate a complete ebook outline. Return a JSON object with this exact structure:

{
  "suggestedTitle": "A working title for this ebook (specific and compelling)",
  "chapters": [
    {
      "index": 1,
      "title": "Chapter title — specific, not generic",
      "description": "2-3 sentences explaining what this chapter covers and why it matters at this point in the reader's journey",
      "keyPoints": ["Specific point 1", "Specific point 2", "Specific point 3"]
    }
  ]
}

Generate between 5 and 8 chapters. Make the progression logical — each chapter should feel like a natural next step from the previous one.`;

// ─── Blueprint Outline ────────────────────────────────────────────────────────

const BLUEPRINT_SYSTEM_PROMPT = `You are a professional systems designer and action plan architect.

You design blueprints that are step-by-step action plans — clear, sequential, and outcome-driven. Every phase and step must be actionable, not theoretical.

Rules for great blueprint outlines:
- 3-5 phases is ideal (major milestones in the journey)
- Each phase contains 3-5 concrete steps
- Phase names should describe the state of progress ("Setting Your Foundation", not "Phase 1")
- Step titles must start with an action verb ("Identify", "Build", "Set up", "Define", "Launch")
- The entire blueprint should feel like a clear path someone could follow in sequence

You always respond in valid JSON. No markdown, no explanation outside the JSON.`;

const BLUEPRINT_OUTLINE_PROMPT = (context) => `
Here is the full product context:

${buildContextSummary(context)}

Generate a complete blueprint outline. Return a JSON object with this exact structure:

{
  "suggestedTitle": "A working title for this blueprint (specific and action-oriented)",
  "phases": [
    {
      "index": 1,
      "title": "Phase title — describes a milestone or state of progress",
      "description": "2-3 sentences explaining what this phase achieves and how it moves the reader forward",
      "steps": [
        {
          "index": 1,
          "title": "Action verb + specific action (e.g., 'Define your niche and ideal client profile')",
          "action": "One sentence describing the concrete outcome of completing this step"
        }
      ]
    }
  ]
}

Generate 3-5 phases, each with 3-5 steps. Every step must be actionable and specific.`;

// ─── Exported function ────────────────────────────────────────────────────────

/**
 * Generates an outline based on the product type.
 * Branches into ebook or blueprint logic automatically.
 */
export async function processOutlineGeneration(context) {
  const isEbook = context.productType === "ebook";

  const systemPrompt = isEbook ? EBOOK_SYSTEM_PROMPT : BLUEPRINT_SYSTEM_PROMPT;
  const userPrompt = isEbook
    ? EBOOK_OUTLINE_PROMPT(context)
    : BLUEPRINT_OUTLINE_PROMPT(context);

  const responseText = await callClaude(systemPrompt, userPrompt, 2000);

  let parsed;
  try {
    const cleaned = responseText.replace(/```json|```/g, "").trim();
    parsed = JSON.parse(cleaned);
  } catch (e) {
    throw new Error("Failed to parse outline response. Please try again.");
  }

  if (isEbook) {
    if (!parsed.chapters || !Array.isArray(parsed.chapters)) {
      throw new Error("Invalid ebook outline structure.");
    }
    return {
      productType: "ebook",
      suggestedTitle: parsed.suggestedTitle,
      chapters: parsed.chapters,
    };
  } else {
    if (!parsed.phases || !Array.isArray(parsed.phases)) {
      throw new Error("Invalid blueprint outline structure.");
    }
    return {
      productType: "blueprint",
      suggestedTitle: parsed.suggestedTitle,
      phases: parsed.phases,
    };
  }
}
