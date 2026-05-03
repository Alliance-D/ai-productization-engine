/**
 * Shown when backend is unreachable on initial load.
 * Gives the user a clear explanation and retry button.
 */
export default function BackendOfflineBanner({ onRetry }) {
  return (
    <div className="min-h-screen flex items-center justify-center p-8 bg-ink-950">
      <div className="max-w-md w-full text-center">
        <div className="w-16 h-16 bg-ink-900 border border-ink-700 rounded-2xl flex items-center justify-center mx-auto mb-6">
          <svg className="w-7 h-7 text-ink-500" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
            <path strokeLinecap="round" strokeLinejoin="round" d="M3.75 13.5l10.5-11.25L12 10.5h8.25L9.75 21.75 12 13.5H3.75z" />
          </svg>
        </div>

        <h2 className="font-display text-2xl text-ink-200 mb-2">Backend unreachable</h2>
        <p className="text-ink-500 text-sm mb-6 leading-relaxed">
          The API server isn't responding. This usually means the backend service is starting up (Railway spins down inactive services).
        </p>

        <div className="mb-6 p-4 bg-ink-900 border border-ink-800 rounded-xl text-left space-y-2">
          <p className="text-xs text-ink-500 font-medium uppercase tracking-wider mb-3">Possible reasons</p>
          {[
            "Railway service is cold starting (wait 30s and retry)",
            "VITE_API_URL env variable not set in Vercel",
            "Backend not deployed yet",
            "CORS misconfiguration — FRONTEND_URL doesn't match",
          ].map((r, i) => (
            <div key={i} className="flex gap-2 text-sm text-ink-400">
              <span className="text-ink-600 flex-shrink-0">·</span>
              {r}
            </div>
          ))}
        </div>

        <button onClick={onRetry} className="btn-primary w-full">
          Retry connection
        </button>

        <p className="text-ink-700 text-xs mt-4">
          Running locally? Make sure <code className="font-mono text-ink-600">npm run dev</code> is running in <code className="font-mono text-ink-600">/backend</code>
        </p>
      </div>
    </div>
  );
}
