import { callClaude } from "../ai/claudeClient.js";
import { buildContextSummary } from "../pipeline/contextAccumulator.js";

const SYSTEM_PROMPT = `You are a world-class digital product copywriter and positioning strategist.

You write copy that sells digital products — not by being pushy or gimmicky, but by being precise, specific, and emotionally resonant. You understand that great product copy speaks directly to the reader's situation, validates their pain, and makes the product feel like the obvious solution.

Your titles are specific, not clever. Your hooks are honest, not hype. Your descriptions are scannable and benefit-driven.

You always respond in valid JSON. No markdown, no explanation outside the JSON.`;

const SELL_READY_PROMPT = (context) => `
Here is the complete product context — you have seen the full product:
${buildContextSummary(context)}

This is a ${context.productType === 'ebook' ? 'digital ebook' : 'step-by-step blueprint'}.

Generate a complete sell-ready marketing package. Return a JSON object:

{
  "titles": [
    "Title Option 1 — Specific and benefit-driven (e.g., 'The Freelance Pricing Blueprint: How to Charge What You're Worth Without Losing Clients')",
    "Title Option 2 — Problem-focused (leads with the pain)",
    "Title Option 3 — Outcome-focused (leads with the transformation)"
  ],
  "subtitle": "A subtitle that adds context and specificity to complement the main title",
  "hook": "2-3 sentences that grab attention immediately. Speak directly to the reader's current situation. Make them feel seen. No hype — just precise, resonant truth.",
  "productDescription": "A 150-200 word product description for a sales page. Structure: (1) Open with the reader's problem, (2) Agitate — why this problem is bigger than they think, (3) Introduce the product as the solution, (4) Describe what's inside at a high level, (5) Close with the transformation they'll achieve. Write in second person ('you').",
  "bulletBenefits": [
    "Benefit 1 — Format: 'How to [achieve specific outcome] even if [common objection]'",
    "Benefit 2",
    "Benefit 3",
    "Benefit 4",
    "Benefit 5"
  ],
  "targetAudienceStatement": "A 2-3 sentence statement that precisely describes who this is for. Format: 'This [product type] is for you if [specific situation]. Whether you're [scenario A] or [scenario B], this gives you [specific tool/system].'",
  "pricingPositioning": {
    "suggestedRange": "e.g., $17-$27",
    "rationale": "2-3 sentences on why this price point makes sense for this product and audience",
    "anchor": "A comparison that justifies the price (e.g., 'Less than one hour with a consultant who might give you generic advice')"
  },
  "launchTagline": "A short, memorable tagline — 6-10 words. Should capture the transformation in one punchy line."
}`;

/**
 * Generates the complete sell-ready marketing package.
 * This runs as a separate AI pass with full product context.
 */
export async function processSellReady(context) {
  const responseText = await callClaude(SYSTEM_PROMPT, SELL_READY_PROMPT(context), 2500);

  let parsed;
  try {
    const cleaned = responseText.replace(/```json|```/g, "").trim();
    parsed = JSON.parse(cleaned);
  } catch (e) {
    throw new Error("Failed to parse sell-ready response. Please try again.");
  }

  const required = ["titles", "hook", "productDescription", "bulletBenefits"];
  for (const field of required) {
    if (!parsed[field]) {
      throw new Error(`Missing field in sell-ready response: ${field}`);
    }
  }

  return parsed;
}
