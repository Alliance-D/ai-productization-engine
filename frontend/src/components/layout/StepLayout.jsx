import { useState } from "react";
import { usePipelineStore } from "../../store/pipelineStore";
import { downloadPDF } from "../../utils/exportUtils";
import { Spinner } from "../ui/shared";

const statusConfig = {
  locked:    { color: "text-ink-600", bg: "bg-ink-800",      border: "border-ink-700",      dot: "bg-ink-700" },
  active:    { color: "text-gold-400", bg: "bg-ink-800",     border: "border-gold-500/50",  dot: "bg-gold-500 animate-pulse" },
  completed: { color: "text-ink-300", bg: "bg-ink-800/50",   border: "border-sage-600/40",  dot: "bg-sage-500" },
  stale:     { color: "text-ink-500", bg: "bg-ink-800/50",   border: "border-ink-700",      dot: "bg-gold-600/60" },
};

function DownloadButton({ hasContent }) {
  const [downloading, setDownloading] = useState(false);
  const [status, setStatus] = useState(null); // null | 'success' | 'error'
  const [msg, setMsg] = useState("");

  if (!hasContent) return null;

  const handle = () => {
    setStatus(null);
    downloadPDF({
      onStart:   () => setDownloading(true),
      onSuccess: (filename) => { setDownloading(false); setStatus("success"); setMsg(filename); },
      onError:   (err)      => { setDownloading(false); setStatus("error");   setMsg(err); },
    });
  };

  return (
    <div className="mb-4">
      <button
        onClick={handle}
        disabled={downloading}
        className="w-full flex items-center justify-center gap-2 px-3 py-2.5 bg-gold-500 hover:bg-gold-400
                   text-ink-950 font-semibold text-xs rounded-xl transition-all disabled:opacity-60"
      >
        {downloading ? (
          <><Spinner size="sm" /> Generating PDF...</>
        ) : (
          <>
            <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M12 10v6m0 0l-3-3m3 3l3-3m2 8H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
            </svg>
            Download PDF
          </>
        )}
      </button>
      {status === "success" && <p className="text-sage-500 text-xs text-center mt-1.5">✓ Downloaded!</p>}
      {status === "error"   && <p className="text-red-400 text-xs text-center mt-1.5">{msg}</p>}
    </div>
  );
}

export default function StepLayout({ children }) {
  const { getSteps, currentStep, setCurrentStep, stepData } = usePipelineStore();
  const steps = getSteps();

  const hasContent  = !!stepData.content;
  const completedCount = steps.filter((s) => s.status === "completed").length;
  const progress = Math.round((completedCount / steps.length) * 100);

  const handleStepClick = (step) => {
    if (["completed", "stale", "active"].includes(step.status)) {
      setCurrentStep(step.key);
    }
  };

  return (
    <div className="min-h-screen flex">
      {/* ── Sidebar ─────────────────────────────────────────────── */}
      <aside className="w-72 border-r border-ink-800 flex flex-col p-6 sticky top-0 h-screen overflow-y-auto">
        {/* Logo */}
        <div className="mb-8">
          <h1 className="font-display text-2xl text-ink-100">
            <span className="text-gold-500">Forge</span>
          </h1>
          <p className="text-ink-500 text-xs mt-1 font-body">AI Productization Engine</p>
        </div>

        {/* Progress bar */}
        <div className="mb-5">
          <div className="flex justify-between text-xs text-ink-500 mb-2">
            <span>Progress</span>
            <span>{progress}%</span>
          </div>
          <div className="h-1.5 bg-ink-800 rounded-full overflow-hidden">
            <div
              className="h-full bg-gradient-to-r from-gold-600 to-gold-400 rounded-full transition-all duration-700"
              style={{ width: `${progress}%` }}
            />
          </div>
        </div>

        {/* Steps */}
        <nav className="flex-1 space-y-1 mb-5">
          {steps.map((step, i) => {
            const config     = statusConfig[step.status];
            const isClickable = ["completed", "stale", "active"].includes(step.status);
            const isCurrent  = step.key === currentStep;

            return (
              <button
                key={step.key}
                onClick={() => handleStepClick(step)}
                disabled={!isClickable}
                className={`
                  w-full text-left px-3 py-2.5 rounded-xl border transition-all duration-200
                  ${config.bg} ${config.border}
                  ${isClickable ? "cursor-pointer hover:border-ink-600" : "cursor-not-allowed opacity-40"}
                  ${isCurrent ? "ring-1 ring-gold-500/30" : ""}
                `}
              >
                <div className="flex items-center gap-3">
                  <div className="flex-shrink-0 relative w-4 h-4 flex items-center justify-center">
                    {step.status === "completed" ? (
                      <svg className="w-4 h-4 text-sage-500" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
                        <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
                      </svg>
                    ) : (
                      <div className={`w-2 h-2 rounded-full ${config.dot}`} />
                    )}
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className={`text-xs font-medium truncate ${config.color}`}>
                      {step.icon} {step.label}
                    </div>
                    <div className="text-ink-600 text-xs">Step {i + 1}</div>
                  </div>
                  {step.status === "stale" && (
                    <span className="text-xs bg-gold-600/20 text-gold-400 px-1.5 py-0.5 rounded flex-shrink-0">↻</span>
                  )}
                </div>
              </button>
            );
          })}
        </nav>

        {/* Download button — appears as soon as content is generated */}
        <DownloadButton hasContent={hasContent} />

        {/* Footer hint */}
        <div className="pt-4 border-t border-ink-800">
          <p className="text-ink-700 text-xs leading-relaxed">
            Click any completed step to edit. Edits regenerate downstream steps.
          </p>
        </div>
      </aside>

      {/* ── Main Content ─────────────────────────────────────────── */}
      <main className="flex-1 overflow-y-auto">
        <div className="max-w-3xl mx-auto px-8 py-10">
          {children}
        </div>
      </main>
    </div>
  );
}
