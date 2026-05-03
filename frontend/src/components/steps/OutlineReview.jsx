import { useState } from "react";
import { usePipelineStore } from "../../store/pipelineStore";
import { submitOutline, getContext } from "../../api/client";
import {
  StepHeader, ErrorBox, LoadingButton, EditButton, SectionDivider
} from "../ui/shared";

// ─── Ebook Outline Editor ─────────────────────────────────────────────────────

function EbookOutlineEditor({ outline, onChange }) {
  const chapters = outline?.chapters || [];

  const updateChapter = (i, field, val) => {
    const updated = chapters.map((ch, idx) =>
      idx === i ? { ...ch, [field]: val } : ch
    );
    onChange({ ...outline, chapters: updated });
  };

  const updateKeyPoint = (ci, pi, val) => {
    const updated = chapters.map((ch, idx) => {
      if (idx !== ci) return ch;
      const pts = ch.keyPoints.map((p, pi2) => (pi2 === pi ? val : p));
      return { ...ch, keyPoints: pts };
    });
    onChange({ ...outline, chapters: updated });
  };

  const addKeyPoint = (ci) => {
    const updated = chapters.map((ch, idx) =>
      idx === ci ? { ...ch, keyPoints: [...(ch.keyPoints || []), ""] } : ch
    );
    onChange({ ...outline, chapters: updated });
  };

  const removeKeyPoint = (ci, pi) => {
    const updated = chapters.map((ch, idx) =>
      idx === ci ? { ...ch, keyPoints: ch.keyPoints.filter((_, i) => i !== pi) } : ch
    );
    onChange({ ...outline, chapters: updated });
  };

  return (
    <div className="space-y-3">
      {chapters.map((ch, i) => (
        <div key={i} className="step-card">
          <div className="flex items-start gap-3 mb-3">
            <span className="text-xs font-mono text-gold-500 bg-gold-500/10 px-2 py-1 rounded-lg mt-0.5 flex-shrink-0">
              Ch.{ch.index}
            </span>
            <input
              className="input-field flex-1 font-medium"
              value={ch.title}
              onChange={(e) => updateChapter(i, "title", e.target.value)}
              placeholder="Chapter title"
            />
          </div>
          <textarea
            className="textarea-field h-16 text-xs mb-3"
            value={ch.description}
            onChange={(e) => updateChapter(i, "description", e.target.value)}
            placeholder="Chapter description..."
          />
          <div className="space-y-1.5">
            <p className="text-xs text-ink-600 mb-1">Key Points</p>
            {(ch.keyPoints || []).map((pt, pi) => (
              <div key={pi} className="flex gap-2">
                <input
                  className="input-field flex-1 text-xs"
                  value={pt}
                  onChange={(e) => updateKeyPoint(i, pi, e.target.value)}
                  placeholder="Key point..."
                />
                <button
                  onClick={() => removeKeyPoint(i, pi)}
                  className="text-ink-600 hover:text-red-400 transition-colors px-1"
                >
                  ✕
                </button>
              </div>
            ))}
            <button
              onClick={() => addKeyPoint(i)}
              className="text-xs text-ink-500 hover:text-gold-400 transition-colors"
            >
              + Add point
            </button>
          </div>
        </div>
      ))}
    </div>
  );
}

// ─── Blueprint Outline Editor ─────────────────────────────────────────────────

function BlueprintOutlineEditor({ outline, onChange }) {
  const phases = outline?.phases || [];

  const updatePhase = (pi, field, val) => {
    const updated = phases.map((ph, i) =>
      i === pi ? { ...ph, [field]: val } : ph
    );
    onChange({ ...outline, phases: updated });
  };

  const updateStep = (pi, si, field, val) => {
    const updated = phases.map((ph, i) => {
      if (i !== pi) return ph;
      const steps = ph.steps.map((s, j) =>
        j === si ? { ...s, [field]: val } : s
      );
      return { ...ph, steps };
    });
    onChange({ ...outline, phases: updated });
  };

  const addStep = (pi) => {
    const updated = phases.map((ph, i) => {
      if (i !== pi) return ph;
      const newStep = {
        index: ph.steps.length + 1,
        title: "",
        action: "",
      };
      return { ...ph, steps: [...ph.steps, newStep] };
    });
    onChange({ ...outline, phases: updated });
  };

  const removeStep = (pi, si) => {
    const updated = phases.map((ph, i) => {
      if (i !== pi) return ph;
      return { ...ph, steps: ph.steps.filter((_, j) => j !== si) };
    });
    onChange({ ...outline, phases: updated });
  };

  return (
    <div className="space-y-4">
      {phases.map((ph, pi) => (
        <div key={pi} className="step-card">
          <div className="flex items-start gap-3 mb-3">
            <span className="text-xs font-mono text-gold-500 bg-gold-500/10 px-2 py-1 rounded-lg mt-0.5 flex-shrink-0">
              P{ph.index}
            </span>
            <input
              className="input-field flex-1 font-medium"
              value={ph.title}
              onChange={(e) => updatePhase(pi, "title", e.target.value)}
              placeholder="Phase title..."
            />
          </div>
          <textarea
            className="textarea-field h-14 text-xs mb-3"
            value={ph.description}
            onChange={(e) => updatePhase(pi, "description", e.target.value)}
            placeholder="Phase description..."
          />

          <div className="space-y-2 pl-3 border-l border-ink-700">
            <p className="text-xs text-ink-600 mb-1.5">Steps</p>
            {(ph.steps || []).map((step, si) => (
              <div key={si} className="bg-ink-800/60 rounded-xl p-3 space-y-2">
                <div className="flex gap-2">
                  <span className="text-xs text-ink-600 mt-2.5 flex-shrink-0">
                    {ph.index}.{step.index}
                  </span>
                  <input
                    className="input-field flex-1 text-sm"
                    value={step.title}
                    onChange={(e) => updateStep(pi, si, "title", e.target.value)}
                    placeholder="Step title (start with action verb)..."
                  />
                  <button
                    onClick={() => removeStep(pi, si)}
                    className="text-ink-600 hover:text-red-400 transition-colors text-xs px-1"
                  >
                    ✕
                  </button>
                </div>
                <input
                  className="input-field text-xs text-ink-400"
                  value={step.action}
                  onChange={(e) => updateStep(pi, si, "action", e.target.value)}
                  placeholder="What does completing this step achieve?"
                />
              </div>
            ))}
            <button
              onClick={() => addStep(pi)}
              className="text-xs text-ink-500 hover:text-gold-400 transition-colors"
            >
              + Add step
            </button>
          </div>
        </div>
      ))}
    </div>
  );
}

// ─── Outline Display (read-only) ──────────────────────────────────────────────

function EbookOutlineDisplay({ outline }) {
  return (
    <div className="space-y-2">
      {outline.chapters?.map((ch) => (
        <div key={ch.index} className="flex gap-3 p-3 bg-ink-800/40 rounded-xl border border-ink-800">
          <span className="text-xs font-mono text-gold-500 bg-gold-500/10 px-2 py-0.5 rounded mt-0.5 flex-shrink-0">
            Ch.{ch.index}
          </span>
          <div>
            <p className="text-ink-200 text-sm font-medium">{ch.title}</p>
            <p className="text-ink-500 text-xs mt-0.5">{ch.description}</p>
            <div className="flex flex-wrap gap-1 mt-1.5">
              {ch.keyPoints?.map((pt, i) => (
                <span key={i} className="text-xs bg-ink-800 text-ink-400 border border-ink-700 px-2 py-0.5 rounded">
                  {pt}
                </span>
              ))}
            </div>
          </div>
        </div>
      ))}
    </div>
  );
}

function BlueprintOutlineDisplay({ outline }) {
  return (
    <div className="space-y-3">
      {outline.phases?.map((ph) => (
        <div key={ph.index} className="step-card">
          <div className="flex items-center gap-2 mb-2">
            <span className="text-xs font-mono text-gold-500 bg-gold-500/10 px-2 py-0.5 rounded">
              Phase {ph.index}
            </span>
            <p className="text-ink-200 text-sm font-medium">{ph.title}</p>
          </div>
          <p className="text-ink-500 text-xs mb-2">{ph.description}</p>
          <div className="space-y-1 pl-3 border-l border-ink-700">
            {ph.steps?.map((s) => (
              <div key={s.index} className="flex gap-2">
                <span className="text-xs text-ink-600 flex-shrink-0 mt-0.5">
                  {ph.index}.{s.index}
                </span>
                <div>
                  <p className="text-ink-300 text-xs font-medium">{s.title}</p>
                  <p className="text-ink-600 text-xs">{s.action}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      ))}
    </div>
  );
}

// ─── Main Component ───────────────────────────────────────────────────────────

export default function OutlineReview() {
  const { stepData, stepStatuses, onStepComplete, onStepEdit, productType } = usePipelineStore();

  const existingData  = stepData.outline;
  const isCompleted   = stepStatuses.outline === "completed";
  const isStale       = stepStatuses.outline === "stale";
  const isEbook       = productType === "ebook";

  const [isEditing, setIsEditing]       = useState(!isCompleted || isStale);
  const [editedOutline, setEditedOutline] = useState(existingData || null);
  const [result, setResult]             = useState(existingData || null);
  const [generating, setGenerating]     = useState(false);
  const [saving, setSaving]             = useState(false);
  const [error, setError]               = useState(null);
  const [mode, setMode]                 = useState("generate"); // 'generate' | 'edit'

  const handleGenerate = async () => {
    setGenerating(true);
    setError(null);
    try {
      const isEdit = isCompleted || isStale || !!existingData;
      const { data } = await submitOutline({ isEdit });
      const ctxRes   = await getContext();
      if (isEdit) onStepEdit("outline", data.invalidatedSteps || []);
      onStepComplete("outline", data.data, data.session.steps, ctxRes.data.context);
      setResult(data.data);
      setEditedOutline(data.data);
      setIsEditing(false);
    } catch (err) {
      setError(err.response?.data?.error || "Failed to generate outline. Please try again.");
    } finally {
      setGenerating(false);
    }
  };

  const handleSaveEdits = async () => {
    setSaving(true);
    setError(null);
    try {
      const isEdit = isCompleted || isStale || !!existingData;
      const { data } = await submitOutline({ customOutline: editedOutline, isEdit });
      const ctxRes   = await getContext();
      if (isEdit) onStepEdit("outline", data.invalidatedSteps || []);
      onStepComplete("outline", data.data, data.session.steps, ctxRes.data.context);
      setResult(data.data);
      setIsEditing(false);
    } catch (err) {
      setError(err.response?.data?.error || "Failed to save outline.");
    } finally {
      setSaving(false);
    }
  };

  // ── Completed view ──────────────────────────────────────────────────────
  if (!isEditing && result) {
    return (
      <div className="animate-fade-in">
        <StepHeader
          step="3"
          title="Outline"
          subtitle={isEbook ? "Your ebook's chapter structure." : "Your blueprint's phase structure."}
          status="completed"
        />

        {result.suggestedTitle && (
          <div className="mb-4 p-3 bg-ink-800/60 border border-ink-700 rounded-xl">
            <p className="text-xs text-ink-500 mb-0.5">Working Title</p>
            <p className="text-ink-100 font-display text-lg">{result.suggestedTitle}</p>
          </div>
        )}

        <div className="mb-5">
          {isEbook
            ? <EbookOutlineDisplay outline={result} />
            : <BlueprintOutlineDisplay outline={result} />
          }
        </div>

        <EditButton onClick={() => { setIsEditing(true); setMode("edit"); setEditedOutline(result); }} />
      </div>
    );
  }

  // ── Input / editing view ────────────────────────────────────────────────
  return (
    <div className="animate-fade-in">
      <StepHeader
        step="3"
        title="Outline"
        subtitle="Generate a structure, then tweak it if needed. You control the shape of your product."
        status={isStale ? "stale" : undefined}
      />

      {/* Mode tabs */}
      <div className="flex gap-2 mb-5">
        {[
          { key: "generate", label: "🤖 Generate for me" },
          { key: "edit",     label: "✏️ Edit manually" },
        ].map((tab) => (
          <button
            key={tab.key}
            onClick={() => setMode(tab.key)}
            className={`text-sm px-4 py-2 rounded-xl border transition-all ${
              mode === tab.key
                ? "border-gold-500/50 bg-gold-500/8 text-gold-300"
                : "border-ink-700 bg-ink-800/50 text-ink-400 hover:border-ink-600"
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {mode === "generate" && (
        <div className="step-card mb-5 text-center py-8">
          <p className="text-2xl mb-3">📋</p>
          <p className="text-ink-300 text-sm mb-1">
            The AI will generate a{" "}
            {isEbook ? "chapter structure" : "phase-by-step structure"} based on everything defined so far.
          </p>
          <p className="text-ink-500 text-xs">
            After generating, you can switch to Edit mode to fine-tune.
          </p>
        </div>
      )}

      {mode === "edit" && editedOutline && (
        <div className="mb-5">
          {isEbook
            ? <EbookOutlineEditor outline={editedOutline} onChange={setEditedOutline} />
            : <BlueprintOutlineEditor outline={editedOutline} onChange={setEditedOutline} />
          }
        </div>
      )}

      {mode === "edit" && !editedOutline && (
        <div className="step-card mb-5 text-center py-6 text-ink-500 text-sm">
          Generate an outline first, then you can edit it here.
        </div>
      )}

      <ErrorBox message={error} />

      <div className="flex items-center gap-3">
        {mode === "generate" && (
          <LoadingButton onClick={handleGenerate} loading={generating} loadingText="Generating outline...">
            Generate Outline →
          </LoadingButton>
        )}
        {mode === "edit" && editedOutline && (
          <LoadingButton onClick={handleSaveEdits} loading={saving} loadingText="Saving outline...">
            Save Outline →
          </LoadingButton>
        )}
        {(isCompleted || isStale) && (
          <button onClick={() => setIsEditing(false)} className="btn-secondary text-sm">Cancel</button>
        )}
      </div>
    </div>
  );
}
