// ─── Spinner ──────────────────────────────────────────────────────────────────
export function Spinner({ size = "sm" }) {
  const s = size === "sm" ? "w-4 h-4" : "w-5 h-5";
  return (
    <svg className={`animate-spin ${s}`} fill="none" viewBox="0 0 24 24">
      <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
      <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
    </svg>
  );
}

// ─── Error Box ────────────────────────────────────────────────────────────────
export function ErrorBox({ message }) {
  if (!message) return null;
  return (
    <div className="mb-4 p-3 bg-red-500/10 border border-red-500/30 rounded-xl text-red-400 text-sm">
      {message}
    </div>
  );
}

// ─── Step Header ──────────────────────────────────────────────────────────────
export function StepHeader({ step, title, subtitle, status }) {
  return (
    <div className="mb-6">
      <div className="flex items-center gap-2 mb-1">
        <span className="text-xs font-mono text-ink-600 bg-ink-800 px-2 py-0.5 rounded-md">
          Step {step} of 6
        </span>
        {status === "completed" && (
          <span className="text-xs text-sage-500 bg-sage-600/10 border border-sage-600/20 px-2 py-0.5 rounded-md">
            ✓ Completed
          </span>
        )}
        {status === "stale" && (
          <span className="text-xs text-gold-400 bg-gold-500/10 border border-gold-500/20 px-2 py-0.5 rounded-md">
            ↻ Needs regeneration
          </span>
        )}
      </div>
      <h2 className="font-display text-3xl text-ink-100 mb-1">{title}</h2>
      <p className="text-ink-400 text-sm">{subtitle}</p>
    </div>
  );
}

// ─── Result Field ─────────────────────────────────────────────────────────────
export function ResultField({ label, value, mono = false }) {
  return (
    <div>
      <p className="label-text">{label}</p>
      <p className={`text-ink-200 text-sm leading-relaxed ${mono ? "font-mono" : ""}`}>{value}</p>
    </div>
  );
}

// ─── Loading Button ───────────────────────────────────────────────────────────
export function LoadingButton({ onClick, disabled, loading, loadingText, children, className = "" }) {
  return (
    <button
      onClick={onClick}
      disabled={disabled || loading}
      className={`btn-primary flex items-center gap-2 ${className}`}
    >
      {loading ? (
        <>
          <Spinner />
          {loadingText || "Working..."}
        </>
      ) : children}
    </button>
  );
}

// ─── Section Divider ──────────────────────────────────────────────────────────
export function SectionDivider({ label }) {
  return (
    <div className="flex items-center gap-3 my-4">
      <div className="flex-1 h-px bg-ink-800" />
      {label && <span className="text-xs text-ink-600 flex-shrink-0">{label}</span>}
      <div className="flex-1 h-px bg-ink-800" />
    </div>
  );
}

// ─── Tag Badge ────────────────────────────────────────────────────────────────
export function Tag({ children, color = "default" }) {
  const colors = {
    default: "bg-ink-800 text-ink-400 border-ink-700",
    gold:    "bg-gold-500/10 text-gold-400 border-gold-500/20",
    sage:    "bg-sage-600/10 text-sage-400 border-sage-600/20",
    red:     "bg-red-500/10 text-red-400 border-red-500/20",
  };
  return (
    <span className={`text-xs px-2 py-0.5 rounded-md border ${colors[color]}`}>
      {children}
    </span>
  );
}

// ─── Checklist Display ────────────────────────────────────────────────────────
export function ChecklistDisplay({ items, title }) {
  return (
    <div>
      {title && <p className="label-text mb-2">{title}</p>}
      <ul className="space-y-1.5">
        {items?.map((item, i) => (
          <li key={i} className="flex items-start gap-2 text-sm text-ink-300">
            <span className="text-gold-500 mt-0.5 flex-shrink-0">◇</span>
            <span>{item}</span>
          </li>
        ))}
      </ul>
    </div>
  );
}

// ─── Stale Warning Banner ─────────────────────────────────────────────────────
export function StaleWarning({ stepNames }) {
  if (!stepNames?.length) return null;
  return (
    <div className="mb-6 p-4 bg-gold-500/8 border border-gold-500/20 rounded-xl">
      <p className="text-gold-400 text-sm font-medium mb-1">⚠ Downstream steps need regeneration</p>
      <p className="text-ink-400 text-xs">
        Editing this step will require you to regenerate:{" "}
        <span className="text-gold-300">{stepNames.join(" → ")}</span>
      </p>
    </div>
  );
}

// ─── Edit Button ──────────────────────────────────────────────────────────────
export function EditButton({ onClick }) {
  return (
    <button onClick={onClick} className="btn-secondary text-sm flex items-center gap-1.5">
      <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
        <path strokeLinecap="round" strokeLinejoin="round" d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
      </svg>
      Edit this step
    </button>
  );
}
