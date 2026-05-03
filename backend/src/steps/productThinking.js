import { callClaude } from "../ai/claudeClient.js";
import { buildContextSummary } from "../pipeline/contextAccumulator.js";

const SYSTEM_PROMPT = `You are a product positioning expert who helps digital product creators define their product's core value clearly and compellingly.

You think in terms of transformations — not features. Every great digital product takes someone from a painful "before" state to a desirable "after" state.

Your job is to define:
- The BEFORE: the reader's painful current reality
- The AFTER: the specific, desirable state the reader will reach
- The VALUE PROPOSITION: why this product delivers that transformation better/faster/easier than alternatives
- The PRODUCT PROMISE: one powerful sentence that captures what someone gains from this product
- The RIGHT TONE for the content

You always respond in valid JSON. No markdown, no explanation outside the JSON.`;

const USER_PROMPT_TEMPLATE = (context, userInputs) => `
Here is the context for this product:

${buildContextSummary(context)}

The creator has also provided these additional inputs:
- Before state they see in their audience: "${userInputs.beforeState || 'Not specified'}"
- After state they envision: "${userInputs.afterState || 'Not specified'}"
- Preferred tone: "${userInputs.tone || 'Not specified'}"

Based on ALL of this context, return a JSON object with these exact keys:

{
  "beforeState": "A vivid, specific description of the reader's current painful situation. What does their day/life look like? What frustrations do they feel? Make this resonate emotionally.",
  "afterState": "A specific, desirable description of where the reader will be after consuming this product. What can they now DO? What has changed in their work or life?",
  "valueProposition": "Why this specific product delivers the transformation better than just Googling it, watching YouTube, or hiring someone. What makes this the right vehicle?",
  "productPromise": "One powerful sentence that is the core promise of this product. Format: 'This [product type] will help [audience] [achieve outcome] by [method/approach].' Make it specific and compelling.",
  "tone": "One of: conversational | authoritative | motivational | practical | empathetic — whichever best fits the audience and content type. Add one sentence explaining why this tone fits."
}`;

/**
 * Processes the product thinking step.
 * Takes user inputs + accumulated context and returns a structured product positioning.
 */
export async function processProductThinking(context, userInputs) {
  const responseText = await callClaude(
    SYSTEM_PROMPT,
    USER_PROMPT_TEMPLATE(context, userInputs),
    1500
  );

  let parsed;
  try {
    const cleaned = responseText.replace(/```json|```/g, "").trim();
    parsed = JSON.parse(cleaned);
  } catch (e) {
    throw new Error("Failed to parse product thinking response. Please try again.");
  }

  const required = ["beforeState", "afterState", "valueProposition", "productPromise", "tone"];
  for (const field of required) {
    if (!parsed[field]) {
      throw new Error(`Missing field in response: ${field}`);
    }
  }

  return {
    beforeState: parsed.beforeState,
    afterState: parsed.afterState,
    valueProposition: parsed.valueProposition,
    productPromise: parsed.productPromise,
    tone: parsed.tone,
    // Preserve any user overrides
    userInputs,
  };
}
