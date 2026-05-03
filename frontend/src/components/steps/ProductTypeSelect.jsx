import { useState } from "react";
import { usePipelineStore } from "../../store/pipelineStore";
import { startSession } from "../../api/client";

const PRODUCT_TYPES = [
  {
    type: "ebook",
    icon: "📖",
    label: "Ebook",
    description: "A narrative, chapter-based guide with storytelling, examples, and deep explanations.",
    structure: "Chapters → Narrative → Examples → Takeaways",
    best: "Teaching concepts, sharing expertise, telling a transformation story",
  },
  {
    type: "blueprint",
    icon: "⚙️",
    label: "Blueprint",
    description: "A step-by-step action plan with phases, checklists, and concrete deliverables.",
    structure: "Phases → Steps → Checklists → Checkpoints",
    best: "HOW-TO guides, launch plans, systems someone can follow and execute",
  },
];

export default function ProductTypeSelect() {
  const [selected, setSelected] = useState(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState(null);

  const { setProductType, setSessionStarted } = usePipelineStore();

  const handleStart = async () => {
    if (!selected) return;
    setIsLoading(true);
    setError(null);

    try {
      const { data } = await startSession(selected);
      setProductType(selected);
      setSessionStarted(data.session.steps);
    } catch (err) {
      setError("Failed to start session. Please try again.");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex flex-col items-center justify-center p-8">
      {/* Header */}
      <div className="text-center mb-12 animate-fade-in">
        <h1 className="font-display text-5xl text-ink-100 mb-3">
          <span className="text-gold-500">Forge</span>
        </h1>
        <p className="text-ink-400 text-lg font-body max-w-md">
          Turn your idea into a complete, structured, sellable digital product.
        </p>
        <div className="mt-4 flex items-center justify-center gap-2 text-ink-600 text-sm">
          <span>6-step guided pipeline</span>
          <span>·</span>
          <span>AI-powered</span>
          <span>·</span>
          <span>PDF export</span>
        </div>
      </div>

      {/* Product type selection */}
      <div className="w-full max-w-2xl animate-slide-up">
        <p className="text-ink-400 text-sm font-medium text-center mb-4">
          What kind of product do you want to create?
        </p>

        <div className="grid grid-cols-2 gap-4 mb-8">
          {PRODUCT_TYPES.map((product) => (
            <button
              key={product.type}
              onClick={() => setSelected(product.type)}
              className={`
                text-left p-5 rounded-2xl border-2 transition-all duration-200
                ${selected === product.type
                  ? "border-gold-500 bg-gold-500/10"
                  : "border-ink-700 bg-ink-900 hover:border-ink-600"
                }
              `}
            >
              <div className="text-3xl mb-3">{product.icon}</div>
              <div className="font-display text-xl text-ink-100 mb-1">{product.label}</div>
              <p className="text-ink-400 text-sm mb-3">{product.description}</p>
              <div className="space-y-1">
                <div className="text-xs text-ink-500">
                  <span className="text-ink-600">Structure:</span> {product.structure}
                </div>
                <div className="text-xs text-ink-500">
                  <span className="text-ink-600">Best for:</span> {product.best}
                </div>
              </div>
              {selected === product.type && (
                <div className="mt-3 flex items-center gap-1.5 text-gold-400 text-xs font-medium">
                  <svg className="w-3.5 h-3.5" fill="currentColor" viewBox="0 0 20 20">
                    <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
                  </svg>
                  Selected
                </div>
              )}
            </button>
          ))}
        </div>

        {error && (
          <div className="mb-4 p-3 bg-red-500/10 border border-red-500/30 rounded-xl text-red-400 text-sm text-center">
            {error}
          </div>
        )}

        <button
          onClick={handleStart}
          disabled={!selected || isLoading}
          className="btn-primary w-full text-center text-base py-4"
        >
          {isLoading ? (
            <span className="flex items-center justify-center gap-2">
              <svg className="animate-spin w-4 h-4" fill="none" viewBox="0 0 24 24">
                <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
              </svg>
              Starting your pipeline...
            </span>
          ) : (
            `Start Building My ${selected === "ebook" ? "Ebook" : selected === "blueprint" ? "Blueprint" : "Product"} →`
          )}
        </button>
      </div>
    </div>
  );
}
