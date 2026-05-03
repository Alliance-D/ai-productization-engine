import { callClaude } from "../ai/claudeClient.js";

const SYSTEM_PROMPT = `You are a senior product strategist who helps creators turn vague ideas into specific, sellable digital products.

Your job is to force clarity. You take a rough idea and transform it into a precise, valuable concept by identifying:
- Exactly WHO this is for (specific audience, not "everyone")
- WHAT specific problem it solves (not vague pain, but a concrete frustration)
- WHAT outcome the reader will achieve (measurable or clearly felt change)
- A REFINED CONCEPT statement that makes this product feel inevitable and specific

You always respond in valid JSON. No markdown, no explanation outside the JSON.`;

const USER_PROMPT_TEMPLATE = (rawIdea, productType) => `
The user wants to create a ${productType} with this idea: "${rawIdea}"

Analyze this idea and return a JSON object with these exact keys:

{
  "rawIdea": "${rawIdea}",
  "targetAudience": "A specific description of who this is for. Include their current situation, skill level, and context. Be specific — not 'entrepreneurs' but 'first-time freelancers who just left their 9-5 and have no idea how to price their services'.",
  "coreProblem": "The single most painful, specific problem this audience faces that this product will solve. Not a vague theme — a real, felt frustration.",
  "desiredOutcome": "The concrete outcome or transformation the reader will experience after consuming this product. What will they be able to DO or FEEL that they couldn't before?",
  "refinedConcept": "A single, sharp sentence that captures what this product is, who it's for, and what it delivers. This should feel like a product title's core idea — specific and compelling."
}

Be specific. Generic responses are unacceptable. If the idea is vague, make it specific by making reasonable but clear assumptions.`;

/**
 * Processes the idea refinement step.
 * Takes a raw user idea and returns a structured, refined concept.
 */
export async function processIdeaRefinement(rawIdea, productType) {
  if (!rawIdea || rawIdea.trim().length < 5) {
    throw new Error("Please provide a more detailed idea to refine.");
  }

  const responseText = await callClaude(
    SYSTEM_PROMPT,
    USER_PROMPT_TEMPLATE(rawIdea.trim(), productType),
    1500
  );

  // Parse and validate the JSON response
  let parsed;
  try {
    const cleaned = responseText.replace(/```json|```/g, "").trim();
    parsed = JSON.parse(cleaned);
  } catch (e) {
    throw new Error("Failed to parse idea refinement response. Please try again.");
  }

  // Validate required fields
  const required = ["targetAudience", "coreProblem", "desiredOutcome", "refinedConcept"];
  for (const field of required) {
    if (!parsed[field]) {
      throw new Error(`Missing field in response: ${field}`);
    }
  }

  return {
    rawIdea: rawIdea.trim(),
    targetAudience: parsed.targetAudience,
    coreProblem: parsed.coreProblem,
    desiredOutcome: parsed.desiredOutcome,
    refinedConcept: parsed.refinedConcept,
  };
}
