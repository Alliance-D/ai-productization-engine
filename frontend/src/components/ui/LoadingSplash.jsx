export default function LoadingSplash({ message = "Starting up..." }) {
  return (
    <div className="min-h-screen flex flex-col items-center justify-center bg-ink-950">
      {/* Animated logo */}
      <div className="mb-8 relative">
        <h1 className="font-display text-5xl text-ink-100">
          <span className="text-gold-500">Forge</span>
        </h1>
        <div className="absolute -bottom-3 left-0 right-0 h-0.5 bg-gradient-to-r from-transparent via-gold-500/50 to-transparent animate-pulse-slow" />
      </div>

      {/* Spinner */}
      <div className="flex items-center gap-3 text-ink-500">
        <svg className="animate-spin w-4 h-4 text-gold-500" fill="none" viewBox="0 0 24 24">
          <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
          <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
        </svg>
        <span className="text-sm">{message}</span>
      </div>
    </div>
  );
}
