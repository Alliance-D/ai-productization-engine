import { streamClaude, callClaude } from "../ai/claudeClient.js";
import { buildContextSummary } from "../pipeline/contextAccumulator.js";

// ─── Ebook Content ────────────────────────────────────────────────────────────

const EBOOK_CONTENT_SYSTEM = `You are an expert ebook writer who creates genuinely useful, specific, and engaging content.

Your writing is:
- Specific, not generic — real examples, not placeholder text
- Conversational but authoritative — like a knowledgeable mentor
- Structured — clear sections within each chapter
- Actionable — readers know exactly what to do

You never write filler content. Every sentence earns its place.
You always respond in valid JSON. No markdown, no explanation outside the JSON.`;

const EBOOK_CHAPTER_PROMPT = (context, chapter, chapterIndex, totalChapters) => `
Here is the full product context:
${buildContextSummary(context)}

You are writing Chapter ${chapterIndex} of ${totalChapters}: "${chapter.title}"

Chapter description: ${chapter.description}
Key points to cover: ${chapter.keyPoints.join(", ")}

Write this complete chapter. Return a JSON object:

{
  "index": ${chapterIndex},
  "title": "${chapter.title}",
  "narrative": "The full chapter content. Write 400-600 words of substantive, specific content that covers the key points. Use subheadings within the narrative (formatted as **Subheading:**). Use the product's established tone: ${context.productThinking?.tone || 'practical'}.",
  "example": "A specific, realistic example or case study that illustrates the main concept of this chapter. Make it feel real — name a fictional person if helpful, give specific details.",
  "keyTakeaways": ["3-4 specific, actionable takeaways from this chapter"],
  "actionItem": "One specific action the reader should take immediately after reading this chapter. Be very concrete — not 'think about X' but 'do X by doing Y'."
}`;

const EBOOK_INTRO_PROMPT = (context) => `
Here is the full product context:
${buildContextSummary(context)}

Write a compelling introduction for this ebook. Return a JSON object:

{
  "narrative": "Write a 300-400 word introduction that: (1) Opens with the reader's painful reality to hook them immediately, (2) Validates their struggle, (3) Introduces what this ebook will do for them, (4) Previews the journey ahead chapter by chapter in 1-2 sentences each, (5) Ends with an encouraging call to start reading. Use the tone: ${context.productThinking?.tone || 'practical'}."
}`;

const EBOOK_CONCLUSION_PROMPT = (context) => `
Here is the full product context:
${buildContextSummary(context)}

Write the conclusion for this ebook. Return a JSON object:

{
  "narrative": "Write a 250-350 word conclusion that: (1) Celebrates the reader's journey and what they've learned, (2) Reinforces the transformation they now have access to, (3) Gives clear next steps — what should they do in the next 24 hours?, (4) Ends with an inspiring, memorable closing thought. Use the tone: ${context.productThinking?.tone || 'practical'}."
}`;

// ─── Blueprint Content ────────────────────────────────────────────────────────

const BLUEPRINT_CONTENT_SYSTEM = `You are an expert action plan writer who creates clear, practical, step-by-step blueprints.

Your writing is:
- Action-first: every step starts with what to DO
- Specific: real tools, real tactics, not vague advice
- Scannable: well-structured so readers can follow along while working
- Checkpoint-driven: readers know exactly when they've completed a step

You never write theory without action. Every step has a clear output.
You always respond in valid JSON. No markdown, no explanation outside the JSON.`;

const BLUEPRINT_PHASE_PROMPT = (context, phase, phaseIndex, totalPhases) => `
Here is the full product context:
${buildContextSummary(context)}

You are writing Phase ${phaseIndex} of ${totalPhases}: "${phase.title}"

Phase description: ${phase.description}
Steps in this phase:
${phase.steps.map((s) => `  Step ${phaseIndex}.${s.index}: ${s.title} — ${s.action}`).join("\n")}

Write all steps in this phase in detail. Return a JSON object:

{
  "index": ${phaseIndex},
  "title": "${phase.title}",
  "overview": "2-3 sentences introducing this phase — what it's about and why it matters at this point in the journey.",
  "steps": [
    {
      "index": 1,
      "title": "Step title (from outline)",
      "whatToDo": "Clear, direct description of the action to take. 2-3 sentences. Start with a verb.",
      "howToDoIt": "Specific, tactical instructions for completing this step. 100-150 words. Include specifics — what to write, what to click, what to decide.",
      "tools": ["Specific tool or resource 1", "Specific tool or resource 2"],
      "checkpoint": "The specific, observable sign that this step is complete. Format: 'You have completed this step when: [observable outcome].'"
    }
  ],
  "phaseChecklist": ["Checklist item 1", "Checklist item 2", "Checklist item 3"]
}

Write all ${phase.steps.length} steps with full detail.`;

const BLUEPRINT_OVERVIEW_PROMPT = (context) => `
Here is the full product context:
${buildContextSummary(context)}

Write the overview section for this blueprint. Return a JSON object:

{
  "narrative": "Write a 250-350 word overview that: (1) States clearly what this blueprint will help the reader achieve, (2) Describes who this is for and the situation it addresses, (3) Explains how to use this blueprint effectively, (4) Previews the phases ahead in 1-2 sentences each, (5) Sets expectations for time/effort required."
}`;

// ─── Streaming wrappers ───────────────────────────────────────────────────────

/**
 * Streams ebook content section by section.
 * Calls res.write() with SSE events for each token.
 * Returns the fully assembled content object when done.
 */
export async function streamEbookContent(context, res) {
  const outline = context.outline;
  const chapters = outline.chapters;
  const content = { introduction: null, chapters: [], conclusion: null };

  // Helper to send progress events
  const sendProgress = (message, sectionKey) => {
    res.write(
      `data: ${JSON.stringify({ type: "progress", message, sectionKey })}\n\n`
    );
  };

  // Introduction
  sendProgress("Writing introduction...", "introduction");
  const introText = await callClaude(
    EBOOK_CONTENT_SYSTEM,
    EBOOK_INTRO_PROMPT(context),
    800
  );
  try {
    const introJson = JSON.parse(introText.replace(/```json|```/g, "").trim());
    content.introduction = introJson.narrative;
  } catch {
    content.introduction = introText;
  }
  res.write(
    `data: ${JSON.stringify({ type: "section_complete", sectionKey: "introduction", data: content.introduction })}\n\n`
  );

  // Chapters
  for (const chapter of chapters) {
    sendProgress(`Writing Chapter ${chapter.index}: ${chapter.title}...`, `chapter_${chapter.index}`);
    const chapterText = await callClaude(
      EBOOK_CONTENT_SYSTEM,
      EBOOK_CHAPTER_PROMPT(context, chapter, chapter.index, chapters.length),
      2000
    );
    let chapterData;
    try {
      chapterData = JSON.parse(chapterText.replace(/```json|```/g, "").trim());
    } catch {
      chapterData = { index: chapter.index, title: chapter.title, narrative: chapterText, example: "", keyTakeaways: [], actionItem: "" };
    }
    content.chapters.push(chapterData);
    res.write(
      `data: ${JSON.stringify({ type: "section_complete", sectionKey: `chapter_${chapter.index}`, data: chapterData })}\n\n`
    );
  }

  // Conclusion
  sendProgress("Writing conclusion...", "conclusion");
  const conclusionText = await callClaude(
    EBOOK_CONTENT_SYSTEM,
    EBOOK_CONCLUSION_PROMPT(context),
    800
  );
  try {
    const conclusionJson = JSON.parse(conclusionText.replace(/```json|```/g, "").trim());
    content.conclusion = conclusionJson.narrative;
  } catch {
    content.conclusion = conclusionText;
  }
  res.write(
    `data: ${JSON.stringify({ type: "section_complete", sectionKey: "conclusion", data: content.conclusion })}\n\n`
  );

  res.write(`data: ${JSON.stringify({ type: "done", content })}\n\n`);
  return content;
}

/**
 * Streams blueprint content phase by phase.
 */
export async function streamBlueprintContent(context, res) {
  const outline = context.outline;
  const phases = outline.phases;
  const content = { overview: null, phases: [], finalChecklist: [] };

  const sendProgress = (message, sectionKey) => {
    res.write(
      `data: ${JSON.stringify({ type: "progress", message, sectionKey })}\n\n`
    );
  };

  // Overview
  sendProgress("Writing blueprint overview...", "overview");
  const overviewText = await callClaude(
    BLUEPRINT_CONTENT_SYSTEM,
    BLUEPRINT_OVERVIEW_PROMPT(context),
    800
  );
  try {
    const overviewJson = JSON.parse(overviewText.replace(/```json|```/g, "").trim());
    content.overview = overviewJson.narrative;
  } catch {
    content.overview = overviewText;
  }
  res.write(
    `data: ${JSON.stringify({ type: "section_complete", sectionKey: "overview", data: content.overview })}\n\n`
  );

  // Phases
  for (const phase of phases) {
    sendProgress(`Writing Phase ${phase.index}: ${phase.title}...`, `phase_${phase.index}`);
    const phaseText = await callClaude(
      BLUEPRINT_CONTENT_SYSTEM,
      BLUEPRINT_PHASE_PROMPT(context, phase, phase.index, phases.length),
      3000
    );
    let phaseData;
    try {
      phaseData = JSON.parse(phaseText.replace(/```json|```/g, "").trim());
    } catch {
      phaseData = { index: phase.index, title: phase.title, overview: "", steps: phase.steps, phaseChecklist: [] };
    }
    content.phases.push(phaseData);
    res.write(
      `data: ${JSON.stringify({ type: "section_complete", sectionKey: `phase_${phase.index}`, data: phaseData })}\n\n`
    );
  }

  // Compile final checklist from all phase checklists
  content.finalChecklist = content.phases.flatMap((p) => p.phaseChecklist || []);
  res.write(`data: ${JSON.stringify({ type: "done", content })}\n\n`);
  return content;
}
