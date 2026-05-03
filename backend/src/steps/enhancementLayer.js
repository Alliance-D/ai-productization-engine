import { callClaude } from "../ai/claudeClient.js";
import { buildContextSummary } from "../pipeline/contextAccumulator.js";

const SYSTEM_PROMPT = `You are a digital product enhancement specialist. Your job is to add high-value practical elements that transform good content into a premium, sellable product.

You add:
- Quick-reference checklists that readers will actually use
- Practical frameworks with memorable names
- Real-world scenarios that illustrate application
- Resource recommendations

You always respond in valid JSON. No markdown, no explanation outside the JSON.`;

const EBOOK_ENHANCEMENT_PROMPT = (context) => `
Here is the full product context:
${buildContextSummary(context)}

The ebook has ${context.content?.chapters?.length || 0} chapters.

Generate enhancements to make this ebook more premium and practical. Return a JSON object:

{
  "masterChecklist": {
    "title": "A memorable name for the main checklist (e.g., 'The Freelance Launch Checklist')",
    "items": ["10-15 specific, actionable checklist items that cover the entire ebook journey"]
  },
  "framework": {
    "name": "A memorable name for the core framework or system this ebook teaches (e.g., 'The 3-Phase Pricing Method')",
    "description": "2-3 sentences explaining the framework",
    "steps": ["Step 1: ...", "Step 2: ...", "Step 3: ..."]
  },
  "scenarios": [
    {
      "persona": "A specific reader persona name and brief description",
      "situation": "Their specific situation before using this ebook",
      "application": "How they would apply the ebook's advice to their specific situation",
      "outcome": "The specific result they would achieve"
    },
    {
      "persona": "A different reader persona",
      "situation": "Their specific situation",
      "application": "How they apply it",
      "outcome": "Their specific result"
    }
  ],
  "quickWins": ["5 things the reader can do TODAY to start getting value, before finishing the ebook"],
  "resourceList": {
    "title": "Recommended Resources",
    "items": [
      { "name": "Resource name", "type": "tool|book|website|template", "why": "One sentence on why this is valuable" }
    ]
  }
}`;

const BLUEPRINT_ENHANCEMENT_PROMPT = (context) => `
Here is the full product context:
${buildContextSummary(context)}

The blueprint has ${context.content?.phases?.length || 0} phases.

Generate enhancements to make this blueprint more premium and practical. Return a JSON object:

{
  "masterChecklist": {
    "title": "A memorable name for the completion checklist (e.g., 'Blueprint Completion Checklist')",
    "items": ["10-15 specific completion criteria — one for each major action in the blueprint"]
  },
  "progressTracker": {
    "title": "A title for the progress tracking system",
    "milestones": [
      { "milestone": "Milestone name", "indicator": "How the reader knows they've hit this milestone", "celebration": "A small win to acknowledge" }
    ]
  },
  "scenarios": [
    {
      "persona": "A specific reader persona name and brief description",
      "situation": "Their specific starting situation",
      "adaptation": "How they would adapt this blueprint to their specific context",
      "timeline": "Realistic timeline for their situation",
      "outcome": "The specific result they would achieve"
    },
    {
      "persona": "A different reader persona",
      "situation": "Their specific situation",
      "adaptation": "How they adapt it",
      "timeline": "Their timeline",
      "outcome": "Their specific result"
    }
  ],
  "quickWins": ["5 things the reader can complete in the first 30 minutes to build momentum"],
  "toolkitList": {
    "title": "Your Implementation Toolkit",
    "items": [
      { "name": "Tool/resource name", "type": "tool|template|app|service", "phase": "Which phase this helps with", "why": "One sentence on why this is valuable" }
    ]
  }
}`;

/**
 * Generates the enhancement layer for the product.
 * Branches by product type.
 */
export async function processEnhancementLayer(context) {
  const isEbook = context.productType === "ebook";

  const prompt = isEbook
    ? EBOOK_ENHANCEMENT_PROMPT(context)
    : BLUEPRINT_ENHANCEMENT_PROMPT(context);

  const responseText = await callClaude(SYSTEM_PROMPT, prompt, 2500);

  let parsed;
  try {
    const cleaned = responseText.replace(/```json|```/g, "").trim();
    parsed = JSON.parse(cleaned);
  } catch (e) {
    throw new Error("Failed to parse enhancement response. Please try again.");
  }

  return {
    productType: context.productType,
    ...parsed,
  };
}
