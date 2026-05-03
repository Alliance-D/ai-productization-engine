import { useState } from "react";
import { usePipelineStore } from "../../store/pipelineStore";
import { submitProductThinking, getContext } from "../../api/client";
import {
  StepHeader, ResultField, ErrorBox, LoadingButton, EditButton, StaleWarning
} from "../ui/shared";

const TONE_OPTIONS = [
  { value: "conversational", label: "Conversational", desc: "Friendly, like a mentor talking to you" },
  { value: "authoritative",  label: "Authoritative",  desc: "Expert-led, confident, and structured" },
  { value: "motivational",   label: "Motivational",   desc: "Energizing, push-forward, action-focused" },
  { value: "practical",      label: "Practical",      desc: "No fluff, straight to what works" },
  { value: "empathetic",     label: "Empathetic",     desc: "Warm, validating, reader-first" },
];

export default function ProductThinking() {
  const { stepData, stepStatuses, onStepComplete, onStepEdit, productType } = usePipelineStore();

  const existingData = stepData.productThinking;
  const isCompleted = stepStatuses.productThinking === "completed";
  const isStale = stepStatuses.productThinking === "stale";

  const [isEditing, setIsEditing] = useState(!isCompleted || isStale);
  const [form, setForm] = useState({
    beforeState: existingData?.userInputs?.beforeState || "",
    afterState:  existingData?.userInputs?.afterState  || "",
    tone:        existingData?.userInputs?.tone        || "",
  });
  const [result, setResult] = useState(existingData || null);
  const [error, setError]   = useState(null);
  const [loading, setLoading] = useState(false);

  const ideaData = stepData.ideaRefinement;

  const update = (key, val) => setForm((f) => ({ ...f, [key]: val }));

  const handleSubmit = async () => {
    setLoading(true);
    setError(null);
    try {
      const isEdit = isCompleted || isStale || !!existingData;
      const { data } = await submitProductThinking(form, isEdit);
      const ctxRes   = await getContext();

      if (isEdit) onStepEdit("productThinking", data.invalidatedSteps || []);
      onStepComplete("productThinking", data.data, data.session.steps, ctxRes.data.context);
      setResult(data.data);
      setIsEditing(false);
    } catch (err) {
      setError(err.response?.data?.error || "Something went wrong. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  // ── Completed view ────────────────────────────────────────────────────────
  if (!isEditing && result) {
    return (
      <div className="animate-fade-in">
        <StepHeader step="2" title="Product Thinking" subtitle="The transformation your product delivers — defined precisely." status="completed" />

        {/* Promise callout */}
        <div className="mb-5 p-4 bg-gold-500/8 border border-gold-500/20 rounded-2xl">
          <p className="text-xs text-gold-500 font-medium mb-1 uppercase tracking-wider">Product Promise</p>
          <p className="text-gold-200 font-display text-lg leading-snug italic">"{result.productPromise}"</p>
        </div>

        <div className="step-card space-y-4 mb-4">
          {/* Before → After */}
          <div className="grid grid-cols-2 gap-4">
            <div className="p-3 bg-red-500/5 border border-red-500/15 rounded-xl">
              <p className="text-xs text-red-400 font-medium mb-1.5">BEFORE (Reader's Pain)</p>
              <p className="text-ink-300 text-sm leading-relaxed">{result.beforeState}</p>
            </div>
            <div className="p-3 bg-sage-600/5 border border-sage-500/15 rounded-xl">
              <p className="text-xs text-sage-400 font-medium mb-1.5">AFTER (Transformation)</p>
              <p className="text-ink-300 text-sm leading-relaxed">{result.afterState}</p>
            </div>
          </div>
          <ResultField label="Value Proposition" value={result.valueProposition} />
          <div className="flex items-center gap-2">
            <p className="label-text mb-0">Tone:</p>
            <span className="text-xs bg-ink-800 text-gold-400 border border-ink-700 px-2 py-0.5 rounded-md">
              {result.tone}
            </span>
          </div>
        </div>

        <EditButton onClick={() => setIsEditing(true)} />
      </div>
    );
  }

  // ── Input form ────────────────────────────────────────────────────────────
  return (
    <div className="animate-fade-in">
      <StepHeader
        step="2"
        title="Product Thinking"
        subtitle="Define the transformation. Every great product takes someone from a painful BEFORE to a desired AFTER."
        status={isStale ? "stale" : undefined}
      />

      {/* Context card from previous step */}
      {ideaData && (
        <div className="mb-5 p-4 bg-ink-800/60 border border-ink-700 rounded-xl text-sm">
          <p className="text-xs text-ink-500 mb-1.5">Based on your refined concept:</p>
          <p className="text-gold-300 italic font-display">"{ideaData.refinedConcept}"</p>
          <p className="text-ink-500 text-xs mt-1.5">Audience: {ideaData.targetAudience}</p>
        </div>
      )}

      <div className="space-y-4 mb-6">
        {/* Before state */}
        <div className="step-card">
          <label className="label-text">Before State — What's the reader's current painful situation?</label>
          <textarea
            className="textarea-field h-24"
            placeholder={`e.g. "They're undercharging clients, saying yes to everything, and burning out without knowing how to grow consistently."`}
            value={form.beforeState}
            onChange={(e) => update("beforeState", e.target.value)}
          />
          <p className="text-ink-600 text-xs mt-1.5">
            Optional — the AI will infer this from context if left blank. But your input makes it sharper.
          </p>
        </div>

        {/* After state */}
        <div className="step-card">
          <label className="label-text">After State — Where will the reader be after consuming this product?</label>
          <textarea
            className="textarea-field h-24"
            placeholder={`e.g. "They have a clear pricing structure, a defined niche, and the confidence to turn down bad-fit clients."`}
            value={form.afterState}
            onChange={(e) => update("afterState", e.target.value)}
          />
        </div>

        {/* Tone selection */}
        <div className="step-card">
          <label className="label-text">Content Tone</label>
          <div className="grid grid-cols-1 gap-2 mt-1">
            {TONE_OPTIONS.map((opt) => (
              <button
                key={opt.value}
                onClick={() => update("tone", opt.value)}
                className={`text-left px-4 py-2.5 rounded-xl border transition-all duration-150 ${
                  form.tone === opt.value
                    ? "border-gold-500/60 bg-gold-500/8 text-ink-100"
                    : "border-ink-700 bg-ink-800/50 text-ink-400 hover:border-ink-600"
                }`}
              >
                <span className={`font-medium text-sm ${form.tone === opt.value ? "text-gold-400" : ""}`}>
                  {opt.label}
                </span>
                <span className="text-xs text-ink-500 ml-2">— {opt.desc}</span>
              </button>
            ))}
          </div>
          <p className="text-ink-600 text-xs mt-2">Optional — leave unselected and the AI will choose the best fit.</p>
        </div>
      </div>

      <ErrorBox message={error} />

      <div className="flex items-center gap-3">
        <LoadingButton onClick={handleSubmit} loading={loading} loadingText="Defining your product...">
          Define My Product →
        </LoadingButton>
        {(isCompleted || isStale) && (
          <button onClick={() => setIsEditing(false)} className="btn-secondary text-sm">Cancel</button>
        )}
      </div>
    </div>
  );
}
