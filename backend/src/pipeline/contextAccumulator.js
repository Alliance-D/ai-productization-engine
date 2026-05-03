/**
 * Context Accumulator
 *
 * This is the core data structure of the pipeline.
 * It grows richer at every step. By the time we reach content generation,
 * the AI has full context: who the reader is, what transformation they seek,
 * what the product promises, and the full outline.
 *
 * This is what separates high-quality output from generic AI content.
 */

export function createInitialContext(productType) {
  return {
    productType, // 'ebook' | 'blueprint'

    // Step 1 — Idea Refinement
    ideaRefinement: null,
    /*
      {
        rawIdea: string,
        targetAudience: string,
        coreProblem: string,
        desiredOutcome: string,
        refinedConcept: string,   ← AI-generated
      }
    */

    // Step 2 — Product Thinking
    productThinking: null,
    /*
      {
        beforeState: string,      ← reader's painful before
        afterState: string,       ← reader's desired after
        valueProposition: string,
        productPromise: string,   ← the one-line promise
        tone: string,             ← conversational | authoritative | motivational
      }
    */

    // Step 3 — Outline
    outline: null,
    /*
      Ebook:
      {
        chapters: [
          { index: 1, title: string, description: string, keyPoints: string[] }
        ]
      }
      Blueprint:
      {
        phases: [
          {
            index: 1,
            title: string,
            description: string,
            steps: [
              { index: 1, title: string, action: string }
            ]
          }
        ]
      }
    */

    // Step 4 — Generated Content (built section by section)
    content: null,
    /*
      Ebook:
      {
        introduction: string,
        chapters: [
          {
            index: 1,
            title: string,
            narrative: string,
            example: string,
            keyTakeaways: string[],
            actionItem: string,
          }
        ],
        conclusion: string,
      }

      Blueprint:
      {
        overview: string,
        phases: [
          {
            index: 1,
            title: string,
            steps: [
              {
                index: 1,
                title: string,
                whatToDo: string,
                howToDoIt: string,
                tools: string[],
                checkpoint: string,
              }
            ],
            phaseChecklist: string[],
          }
        ],
        finalChecklist: string[],
      }
    */

    // Step 5 — Enhancement Layer
    enhancements: null,
    /*
      {
        addedChecklists: boolean,
        addedFrameworks: boolean,
        addedScenarios: boolean,
        enhancedSections: [] ← indices of sections that got enhanced
      }
    */

    // Step 6 — Sell-Ready
    sellReady: null,
    /*
      {
        titles: string[],         ← 3 title options
        subtitle: string,
        hook: string,             ← 1-2 sentence attention grabber
        productDescription: string,
        bulletBenefits: string[], ← 5 sell-page bullet points
        targetAudienceStatement: string,
        priceAnchoring: string,   ← suggested positioning
      }
    */
  };
}

/**
 * Merges new step data into the existing context.
 * Returns a new context object (immutable update).
 */
export function updateContext(currentContext, stepKey, stepData) {
  return {
    ...currentContext,
    [stepKey]: stepData,
  };
}

/**
 * Returns a summary of the context suitable for injecting into AI prompts.
 * Only includes completed steps to avoid confusing the model with null fields.
 */
export function buildContextSummary(context) {
  const lines = [];

  lines.push(`PRODUCT TYPE: ${context.productType.toUpperCase()}`);

  if (context.ideaRefinement) {
    const ir = context.ideaRefinement;
    lines.push(`
REFINED CONCEPT: ${ir.refinedConcept}
TARGET AUDIENCE: ${ir.targetAudience}
CORE PROBLEM: ${ir.coreProblem}
DESIRED OUTCOME: ${ir.desiredOutcome}`);
  }

  if (context.productThinking) {
    const pt = context.productThinking;
    lines.push(`
PRODUCT PROMISE: ${pt.productPromise}
VALUE PROPOSITION: ${pt.valueProposition}
BEFORE STATE (reader's pain): ${pt.beforeState}
AFTER STATE (reader's transformation): ${pt.afterState}
TONE: ${pt.tone}`);
  }

  if (context.outline) {
    if (context.productType === "ebook" && context.outline.chapters) {
      lines.push(`\nEBOOK OUTLINE:`);
      context.outline.chapters.forEach((ch) => {
        lines.push(`  Chapter ${ch.index}: ${ch.title} — ${ch.description}`);
      });
    } else if (context.productType === "blueprint" && context.outline.phases) {
      lines.push(`\nBLUEPRINT OUTLINE:`);
      context.outline.phases.forEach((ph) => {
        lines.push(`  Phase ${ph.index}: ${ph.title} — ${ph.description}`);
        ph.steps.forEach((s) => {
          lines.push(`    Step ${ph.index}.${s.index}: ${s.title}`);
        });
      });
    }
  }

  return lines.join("\n");
}
