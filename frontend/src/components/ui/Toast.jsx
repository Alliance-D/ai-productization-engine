import { createContext, useContext, useState, useCallback } from "react";

// ─── Context ──────────────────────────────────────────────────────────────────

const ToastContext = createContext(null);

let toastId = 0;

// ─── Provider ─────────────────────────────────────────────────────────────────

export function ToastProvider({ children }) {
  const [toasts, setToasts] = useState([]);

  const addToast = useCallback(({ message, type = "info", duration = 4000 }) => {
    const id = ++toastId;
    setToasts((prev) => [...prev, { id, message, type }]);

    if (duration > 0) {
      setTimeout(() => {
        setToasts((prev) => prev.filter((t) => t.id !== id));
      }, duration);
    }

    return id;
  }, []);

  const removeToast = useCallback((id) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  return (
    <ToastContext.Provider value={{ addToast, removeToast }}>
      {children}
      <ToastContainer toasts={toasts} onRemove={removeToast} />
    </ToastContext.Provider>
  );
}

// ─── Hook ─────────────────────────────────────────────────────────────────────

export function useToast() {
  const ctx = useContext(ToastContext);
  if (!ctx) throw new Error("useToast must be used within ToastProvider");

  return {
    success: (message, opts) => ctx.addToast({ message, type: "success", ...opts }),
    error:   (message, opts) => ctx.addToast({ message, type: "error",   ...opts }),
    info:    (message, opts) => ctx.addToast({ message, type: "info",    ...opts }),
    warn:    (message, opts) => ctx.addToast({ message, type: "warn",    ...opts }),
    dismiss: ctx.removeToast,
  };
}

// ─── Toast item ───────────────────────────────────────────────────────────────

const typeStyles = {
  success: {
    wrapper: "border-sage-600/40 bg-ink-900",
    icon:    "text-sage-400",
    bar:     "bg-sage-500",
    iconPath: "M5 13l4 4L19 7",
  },
  error: {
    wrapper: "border-red-500/30 bg-ink-900",
    icon:    "text-red-400",
    bar:     "bg-red-500",
    iconPath: "M6 18L18 6M6 6l12 12",
  },
  warn: {
    wrapper: "border-gold-500/30 bg-ink-900",
    icon:    "text-gold-400",
    bar:     "bg-gold-500",
    iconPath: "M12 9v4m0 4h.01M10.29 3.86L1.82 18a2 2 0 001.71 3h16.94a2 2 0 001.71-3L13.71 3.86a2 2 0 00-3.42 0z",
  },
  info: {
    wrapper: "border-ink-700 bg-ink-900",
    icon:    "text-ink-400",
    bar:     "bg-ink-500",
    iconPath: "M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z",
  },
};

function Toast({ toast, onRemove }) {
  const styles = typeStyles[toast.type] || typeStyles.info;

  return (
    <div
      className={`
        relative flex items-start gap-3 px-4 py-3 rounded-xl border shadow-lg
        min-w-[280px] max-w-[380px] animate-slide-up overflow-hidden
        ${styles.wrapper}
      `}
    >
      {/* Icon */}
      <svg className={`w-4 h-4 flex-shrink-0 mt-0.5 ${styles.icon}`} fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
        <path strokeLinecap="round" strokeLinejoin="round" d={styles.iconPath} />
      </svg>

      {/* Message */}
      <p className="text-ink-200 text-sm flex-1 leading-snug">{toast.message}</p>

      {/* Dismiss */}
      <button
        onClick={() => onRemove(toast.id)}
        className="text-ink-600 hover:text-ink-400 transition-colors flex-shrink-0"
      >
        <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
          <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
        </svg>
      </button>

      {/* Bottom progress bar */}
      <div
        className={`absolute bottom-0 left-0 h-0.5 ${styles.bar} opacity-40`}
        style={{ width: "100%", animation: "shrink 4s linear forwards" }}
      />
    </div>
  );
}

// ─── Container ────────────────────────────────────────────────────────────────

function ToastContainer({ toasts, onRemove }) {
  if (!toasts.length) return null;

  return (
    <div className="fixed bottom-6 right-6 z-50 flex flex-col gap-2">
      {toasts.map((toast) => (
        <Toast key={toast.id} toast={toast} onRemove={onRemove} />
      ))}
    </div>
  );
}
