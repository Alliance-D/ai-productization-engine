import { create } from "zustand";

const STEP_ORDER = [
  "ideaRefinement",
  "productThinking",
  "outline",
  "content",
  "enhancements",
  "sellReady",
];

const STEP_META = {
  ideaRefinement:  { label: "Idea Refinement",     icon: "💡" },
  productThinking: { label: "Product Thinking",     icon: "🎯" },
  outline:         { label: "Outline",              icon: "📋" },
  content:         { label: "Content",              icon: "✍️" },
  enhancements:    { label: "Enhancements",         icon: "⚡" },
  sellReady:       { label: "Sell-Ready Package",   icon: "🚀" },
};

export const usePipelineStore = create((set, get) => ({
  // ─── State ─────────────────────────────────────────────────────────────────
  productType: null,          // 'ebook' | 'blueprint'
  sessionStarted: false,
  currentStep: null,          // active step key
  stepStatuses: {},           // { ideaRefinement: 'locked' | 'active' | 'completed' | 'stale' }
  stepData: {},               // { ideaRefinement: {...}, productThinking: {...}, ... }
  context: {},                // full context from backend
  isLoading: false,
  error: null,
  streamingContent: null,     // live content sections as they stream in

  // ─── Derived ───────────────────────────────────────────────────────────────
  getSteps: () => {
    const { stepStatuses } = get();
    return STEP_ORDER.map((key, index) => ({
      key,
      index,
      ...STEP_META[key],
      status: stepStatuses[key] || "locked",
    }));
  },

  getCurrentStepIndex: () => {
    const { currentStep } = get();
    return STEP_ORDER.indexOf(currentStep);
  },

  isComplete: () => {
    const { stepStatuses } = get();
    return STEP_ORDER.every((key) => stepStatuses[key] === "completed");
  },

  // ─── Actions ───────────────────────────────────────────────────────────────
  setProductType: (type) => set({ productType: type }),

  setSessionStarted: (steps) => {
    const statuses = {};
    const step = steps[0];
    steps.forEach((s) => { statuses[s.key] = s.status; });
    set({
      sessionStarted: true,
      stepStatuses: statuses,
      currentStep: step?.key || "ideaRefinement",
    });
  },

  setCurrentStep: (stepKey) => set({ currentStep: stepKey }),

  setLoading: (loading) => set({ isLoading: loading }),

  setError: (error) => set({ error }),

  clearError: () => set({ error: null }),

  // Called when a step is successfully submitted
  onStepComplete: (stepKey, data, sessionSteps, context) => {
    const statuses = {};
    sessionSteps.forEach((s) => { statuses[s.key] = s.status; });

    // Find the next active step
    const nextActive = sessionSteps.find((s) => s.status === "active");

    set((state) => ({
      stepStatuses: statuses,
      stepData: { ...state.stepData, [stepKey]: data },
      context: context || state.context,
      currentStep: nextActive?.key || stepKey,
      isLoading: false,
      error: null,
    }));
  },

  // Called when user clicks to edit a previous step
  onStepEdit: (stepKey, invalidatedSteps) => {
    set((state) => {
      const newStatuses = { ...state.stepStatuses };
      newStatuses[stepKey] = "active";
      invalidatedSteps.forEach((key) => {
        if (newStatuses[key] !== "locked") {
          newStatuses[key] = "stale";
        }
      });

      // Clear stale step data
      const newStepData = { ...state.stepData };
      invalidatedSteps.forEach((key) => { delete newStepData[key]; });

      return {
        stepStatuses: newStatuses,
        stepData: newStepData,
        currentStep: stepKey,
      };
    });
  },

  // For streaming content — update as sections come in
  initStreamingContent: (productType) =>
    set({
      streamingContent: {
        productType,
        sections: {},
        progress: [],
        isDone: false,
      },
    }),

  addStreamingSection: (sectionKey, data) =>
    set((state) => ({
      streamingContent: {
        ...state.streamingContent,
        sections: { ...state.streamingContent.sections, [sectionKey]: data },
      },
    })),

  addStreamingProgress: (message) =>
    set((state) => ({
      streamingContent: {
        ...state.streamingContent,
        progress: [...(state.streamingContent?.progress || []), message],
      },
    })),

  finalizeStreaming: (content) =>
    set((state) => ({
      streamingContent: { ...state.streamingContent, isDone: true },
      stepData: { ...state.stepData, content },
    })),

  reset: () =>
    set({
      productType: null,
      sessionStarted: false,
      currentStep: null,
      stepStatuses: {},
      stepData: {},
      context: {},
      isLoading: false,
      error: null,
      streamingContent: null,
    }),
}));
