import { createInitialContext, updateContext } from "./contextAccumulator.js";

/**
 * Step definitions — order matters.
 * Each step knows which steps it invalidates when edited.
 */
export const STEPS = [
  {
    key: "ideaRefinement",
    label: "Idea Refinement",
    index: 0,
    invalidates: ["productThinking", "outline", "content", "enhancements", "sellReady"],
  },
  {
    key: "productThinking",
    label: "Product Thinking",
    index: 1,
    invalidates: ["outline", "content", "enhancements", "sellReady"],
  },
  {
    key: "outline",
    label: "Outline",
    index: 2,
    invalidates: ["content", "enhancements", "sellReady"],
  },
  {
    key: "content",
    label: "Content",
    index: 3,
    invalidates: ["enhancements", "sellReady"],
  },
  {
    key: "enhancements",
    label: "Enhancements",
    index: 4,
    invalidates: ["sellReady"],
  },
  {
    key: "sellReady",
    label: "Sell-Ready Package",
    index: 5,
    invalidates: [],
  },
];

export const STEP_KEYS = STEPS.map((s) => s.key);

/**
 * Creates a fresh pipeline session.
 */
export function createSession(productType) {
  const stepStatuses = {};
  STEPS.forEach((step, i) => {
    stepStatuses[step.key] = i === 0 ? "active" : "locked";
  });

  return {
    productType,
    stepStatuses,       // locked | active | completed | stale
    context: createInitialContext(productType),
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  };
}

/**
 * Marks a step as completed and unlocks the next step.
 * Returns the updated session.
 */
export function completeStep(session, stepKey, stepData) {
  const stepDef = STEPS.find((s) => s.key === stepKey);
  if (!stepDef) throw new Error(`Unknown step: ${stepKey}`);

  const updatedStatuses = { ...session.stepStatuses };
  updatedStatuses[stepKey] = "completed";

  // Unlock the next step
  const nextStep = STEPS[stepDef.index + 1];
  if (nextStep && updatedStatuses[nextStep.key] === "locked") {
    updatedStatuses[nextStep.key] = "active";
  }

  const updatedContext = updateContext(session.context, stepKey, stepData);

  return {
    ...session,
    stepStatuses: updatedStatuses,
    context: updatedContext,
    updatedAt: new Date().toISOString(),
  };
}

/**
 * Handles editing a previously completed step.
 * Invalidates all downstream steps (forward invalidation).
 * Returns the updated session + list of invalidated steps.
 */
export function editStep(session, stepKey, newStepData) {
  const stepDef = STEPS.find((s) => s.key === stepKey);
  if (!stepDef) throw new Error(`Unknown step: ${stepKey}`);

  const updatedStatuses = { ...session.stepStatuses };
  const invalidatedKeys = stepDef.invalidates;

  // Mark downstream steps as stale
  invalidatedKeys.forEach((key) => {
    if (updatedStatuses[key] !== "locked") {
      updatedStatuses[key] = "stale";
    }
  });

  // Keep current step as active (being edited)
  updatedStatuses[stepKey] = "active";

  // Clear invalidated context
  const updatedContext = { ...session.context, [stepKey]: newStepData };
  invalidatedKeys.forEach((key) => {
    updatedContext[key] = null;
  });

  return {
    ...session,
    stepStatuses: updatedStatuses,
    context: updatedContext,
    updatedAt: new Date().toISOString(),
    invalidatedSteps: invalidatedKeys,
  };
}

/**
 * Returns a clean session state summary for the frontend.
 * Never exposes raw context — just statuses and metadata.
 */
export function getSessionSummary(session) {
  return {
    productType: session.productType,
    steps: STEPS.map((step) => ({
      key: step.key,
      label: step.label,
      index: step.index,
      status: session.stepStatuses[step.key],
    })),
    createdAt: session.createdAt,
    updatedAt: session.updatedAt,
  };
}

/**
 * Validates that a step can be submitted (its prerequisites are completed).
 */
export function canSubmitStep(session, stepKey) {
  const stepDef = STEPS.find((s) => s.key === stepKey);
  if (!stepDef) return false;

  if (stepDef.index === 0) return true; // First step always submittable

  // All previous steps must be completed
  const prevSteps = STEPS.slice(0, stepDef.index);
  return prevSteps.every(
    (s) => session.stepStatuses[s.key] === "completed"
  );
}
