import { useState } from "react";
import { usePipelineStore } from "../../store/pipelineStore";
import { submitIdeaRefinement, getContext } from "../../api/client";
import { StepHeader, ResultField, ErrorBox, LoadingButton, EditButton } from "../ui/shared";

export default function IdeaRefinement() {
  const { stepData, stepStatuses, onStepComplete, onStepEdit } = usePipelineStore();

  const existingData = stepData.ideaRefinement;
  const isCompleted  = stepStatuses.ideaRefinement === "completed";
  const isStale      = stepStatuses.ideaRefinement === "stale";

  const [isEditing, setIsEditing]   = useState(!isCompleted);
  const [rawIdea, setRawIdea]       = useState(existingData?.rawIdea || "");
  const [result, setResult]         = useState(existingData || null);
  const [error, setError]           = useState(null);
  const [loading, setLoading]       = useState(false);

  const handleSubmit = async () => {
    if (!rawIdea.trim() || rawIdea.trim().length < 10) {
      setError("Please describe your idea in a bit more detail.");
      return;
    }
    setLoading(true);
    setError(null);
    try {
      const isEdit = isCompleted || isStale || !!existingData;
      const { data } = await submitIdeaRefinement(rawIdea, isEdit);
      const ctxRes   = await getContext();
      if (isEdit) onStepEdit("ideaRefinement", data.invalidatedSteps || []);
      onStepComplete("ideaRefinement", data.data, data.session.steps, ctxRes.data.context);
      setResult(data.data);
      setIsEditing(false);
    } catch (err) {
      setError(err.response?.data?.error || "Something went wrong. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  // ── Completed view ──────────────────────────────────────────────────────
  if (!isEditing && result) {
    return (
      <div className="animate-fade-in">
        <StepHeader step="1" title="Idea Refinement" subtitle="Your raw idea, sharpened into a specific concept." status="completed" />
        <div className="step-card space-y-4 mb-5">
          <ResultField label="Target Audience" value={result.targetAudience} />
          <ResultField label="Core Problem"    value={result.coreProblem} />
          <ResultField label="Desired Outcome" value={result.desiredOutcome} />
          <div className="pt-3 border-t border-ink-800">
            <p className="label-text">Refined Concept</p>
            <p className="text-gold-300 font-display text-lg italic">"{result.refinedConcept}"</p>
          </div>
        </div>
        <EditButton onClick={() => setIsEditing(true)} />
      </div>
    );
  }

  // ── Input view ──────────────────────────────────────────────────────────
  return (
    <div className="animate-fade-in">
      <StepHeader
        step="1"
        title="Idea Refinement"
        subtitle="Start with your raw idea. The system will transform it into a specific, valuable concept."
        status={isStale ? "stale" : undefined}
      />
      <div className="step-card mb-5">
        <label className="label-text">What's your idea?</label>
        <textarea
          className="textarea-field h-28"
          placeholder={`e.g. "I want to create a freelance ebook" or "A blueprint for launching a digital product"`}
          value={rawIdea}
          onChange={(e) => setRawIdea(e.target.value)}
          onKeyDown={(e) => { if (e.key === "Enter" && (e.metaKey || e.ctrlKey)) handleSubmit(); }}
        />
        <p className="text-ink-600 text-xs mt-2">
          Don't overthink it. A sentence or two is enough — the system will do the refinement.
          <span className="ml-2 text-ink-700">Cmd+Enter to submit</span>
        </p>
      </div>
      <ErrorBox message={error} />
      <div className="flex items-center gap-3">
        <LoadingButton onClick={handleSubmit} loading={loading} loadingText="Refining your idea...">
          Refine My Idea →
        </LoadingButton>
        {(isCompleted || isStale) && (
          <button onClick={() => setIsEditing(false)} className="btn-secondary text-sm">Cancel</button>
        )}
      </div>
    </div>
  );
}
