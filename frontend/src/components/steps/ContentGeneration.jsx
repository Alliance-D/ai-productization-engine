import { useState, useEffect, useRef } from "react";
import { usePipelineStore } from "../../store/pipelineStore";
import { streamContent, getContext, getSession } from "../../api/client";
import { StepHeader, ErrorBox, SectionDivider } from "../ui/shared";

// ─── Section renderer ─────────────────────────────────────────────────────────

function NarrativeBlock({ text }) {
  if (!text) return null;
  // Convert **bold:** to styled spans
  const parts = text.split(/(\*\*[^*]+\*\*:?)/g);
  return (
    <p className="text-ink-300 text-sm leading-7 whitespace-pre-line">
      {parts.map((part, i) =>
        /^\*\*/.test(part)
          ? <span key={i} className="text-ink-100 font-semibold">{part.replace(/\*\*/g, "")}</span>
          : part
      )}
    </p>
  );
}

function EbookSectionCard({ sectionKey, data, isNew }) {
  const isIntro      = sectionKey === "introduction";
  const isConclusion = sectionKey === "conclusion";
  const isChapter    = sectionKey.startsWith("chapter_");

  return (
    <div className={`step-card mb-4 ${isNew ? "animate-slide-up" : ""}`}>
      {isIntro && (
        <>
          <p className="text-xs text-gold-500 font-medium mb-2 uppercase tracking-wider">Introduction</p>
          <NarrativeBlock text={data} />
        </>
      )}
      {isConclusion && (
        <>
          <SectionDivider label="Conclusion" />
          <NarrativeBlock text={data} />
        </>
      )}
      {isChapter && data && (
        <>
          <div className="flex items-center gap-2 mb-3">
            <span className="text-xs font-mono text-gold-500 bg-gold-500/10 px-2 py-0.5 rounded">
              Chapter {data.index}
            </span>
            <h3 className="font-display text-lg text-ink-100">{data.title}</h3>
          </div>
          <NarrativeBlock text={data.narrative} />

          {data.example && (
            <div className="mt-4 p-3 bg-ink-800/60 border-l-2 border-gold-500/40 rounded-r-xl">
              <p className="text-xs text-gold-500 mb-1.5 font-medium">Real-World Example</p>
              <p className="text-ink-300 text-sm leading-relaxed">{data.example}</p>
            </div>
          )}

          {data.keyTakeaways?.length > 0 && (
            <div className="mt-4">
              <p className="text-xs text-ink-500 mb-2 font-medium">KEY TAKEAWAYS</p>
              <ul className="space-y-1">
                {data.keyTakeaways.map((t, i) => (
                  <li key={i} className="flex gap-2 text-sm text-ink-300">
                    <span className="text-gold-500 flex-shrink-0">◇</span>
                    {t}
                  </li>
                ))}
              </ul>
            </div>
          )}

          {data.actionItem && (
            <div className="mt-4 p-3 bg-sage-600/8 border border-sage-600/20 rounded-xl">
              <p className="text-xs text-sage-400 mb-1 font-medium">YOUR ACTION ITEM</p>
              <p className="text-ink-200 text-sm">{data.actionItem}</p>
            </div>
          )}
        </>
      )}
    </div>
  );
}

function BlueprintSectionCard({ sectionKey, data, isNew }) {
  const isOverview = sectionKey === "overview";
  const isPhase    = sectionKey.startsWith("phase_");

  return (
    <div className={`step-card mb-4 ${isNew ? "animate-slide-up" : ""}`}>
      {isOverview && (
        <>
          <p className="text-xs text-gold-500 font-medium mb-2 uppercase tracking-wider">Overview</p>
          <NarrativeBlock text={data} />
        </>
      )}
      {isPhase && data && (
        <>
          <div className="flex items-center gap-2 mb-3">
            <span className="text-xs font-mono text-gold-500 bg-gold-500/10 px-2 py-0.5 rounded">
              Phase {data.index}
            </span>
            <h3 className="font-display text-lg text-ink-100">{data.title}</h3>
          </div>
          {data.overview && (
            <p className="text-ink-400 text-sm mb-4 leading-relaxed">{data.overview}</p>
          )}

          <div className="space-y-4">
            {data.steps?.map((step) => (
              <div key={step.index} className="border border-ink-700 rounded-xl p-4 bg-ink-800/30">
                <div className="flex items-center gap-2 mb-2">
                  <span className="text-xs font-mono text-ink-500">{data.index}.{step.index}</span>
                  <p className="text-ink-100 text-sm font-medium">{step.title}</p>
                </div>
                <div className="space-y-3 pl-4 border-l border-ink-700">
                  {step.whatToDo && (
                    <div>
                      <p className="text-xs text-ink-500 mb-1">WHAT TO DO</p>
                      <p className="text-ink-300 text-sm">{step.whatToDo}</p>
                    </div>
                  )}
                  {step.howToDoIt && (
                    <div>
                      <p className="text-xs text-ink-500 mb-1">HOW TO DO IT</p>
                      <p className="text-ink-300 text-sm leading-relaxed">{step.howToDoIt}</p>
                    </div>
                  )}
                  {step.tools?.length > 0 && (
                    <div>
                      <p className="text-xs text-ink-500 mb-1">TOOLS</p>
                      <div className="flex flex-wrap gap-1.5">
                        {step.tools.map((t, i) => (
                          <span key={i} className="text-xs bg-ink-800 border border-ink-700 text-ink-400 px-2 py-0.5 rounded">
                            {t}
                          </span>
                        ))}
                      </div>
                    </div>
                  )}
                  {step.checkpoint && (
                    <div className="p-2.5 bg-sage-600/8 border border-sage-600/20 rounded-lg">
                      <p className="text-xs text-sage-400 mb-0.5 font-medium">✓ CHECKPOINT</p>
                      <p className="text-ink-300 text-xs">{step.checkpoint}</p>
                    </div>
                  )}
                </div>
              </div>
            ))}
          </div>

          {data.phaseChecklist?.length > 0 && (
            <div className="mt-4 p-3 bg-ink-800/60 border border-ink-700 rounded-xl">
              <p className="text-xs text-ink-500 mb-2 font-medium">PHASE CHECKLIST</p>
              <ul className="space-y-1">
                {data.phaseChecklist.map((item, i) => (
                  <li key={i} className="flex gap-2 text-sm text-ink-300">
                    <span className="text-gold-500 flex-shrink-0">□</span>
                    {item}
                  </li>
                ))}
              </ul>
            </div>
          )}
        </>
      )}
    </div>
  );
}

// ─── Progress tracker ─────────────────────────────────────────────────────────

function ProgressLog({ items, currentMessage }) {
  const ref = useRef(null);
  useEffect(() => {
    ref.current?.scrollIntoView({ behavior: "smooth" });
  }, [items, currentMessage]);

  return (
    <div className="step-card mb-5">
      <p className="text-xs text-ink-500 mb-3 uppercase tracking-wider font-medium">Generation Progress</p>
      <div className="space-y-1.5">
        {items.map((msg, i) => (
          <div key={i} className="flex items-center gap-2 text-sm">
            <span className="text-sage-500 flex-shrink-0">✓</span>
            <span className="text-ink-400">{msg}</span>
          </div>
        ))}
        {currentMessage && (
          <div className="flex items-center gap-2 text-sm" ref={ref}>
            <span className="flex-shrink-0">
              <svg className="animate-spin w-3.5 h-3.5 text-gold-500" fill="none" viewBox="0 0 24 24">
                <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
              </svg>
            </span>
            <span className="text-gold-400">{currentMessage}</span>
          </div>
        )}
      </div>
    </div>
  );
}

// ─── Main component ───────────────────────────────────────────────────────────

export default function ContentGeneration() {
  const {
    stepData, stepStatuses, productType,
    onStepComplete, initStreamingContent,
    addStreamingSection, addStreamingProgress, finalizeStreaming,
    streamingContent,
  } = usePipelineStore();

  const isCompleted = stepStatuses.content === "completed";
  const isStale     = stepStatuses.content === "stale";
  const existingData = stepData.content;

  const [started, setStarted]           = useState(false);
  const [isDone, setIsDone]             = useState(isCompleted && !!existingData);
  const [sections, setSections]         = useState({});
  const [sectionOrder, setSectionOrder] = useState([]);
  const [progressLog, setProgressLog]   = useState([]);
  const [currentMsg, setCurrentMsg]     = useState(null);
  const [error, setError]               = useState(null);
  const isEbook = productType === "ebook";

  // If already completed, show existing content
  useEffect(() => {
    if (isCompleted && existingData) {
      const built = {};
      const order = [];
      if (isEbook) {
        if (existingData.introduction) { built["introduction"] = existingData.introduction; order.push("introduction"); }
        existingData.chapters?.forEach((ch) => {
          built[`chapter_${ch.index}`] = ch;
          order.push(`chapter_${ch.index}`);
        });
        if (existingData.conclusion) { built["conclusion"] = existingData.conclusion; order.push("conclusion"); }
      } else {
        if (existingData.overview) { built["overview"] = existingData.overview; order.push("overview"); }
        existingData.phases?.forEach((ph) => {
          built[`phase_${ph.index}`] = ph;
          order.push(`phase_${ph.index}`);
        });
      }
      setSections(built);
      setSectionOrder(order);
      setIsDone(true);
    }
  }, []);

  const handleStartGeneration = () => {
    setStarted(true);
    setError(null);
    setSections({});
    setSectionOrder([]);
    setProgressLog([]);
    setCurrentMsg(null);
    initStreamingContent(productType);

    const cancel = streamContent({
      onProgress: (message) => {
        setCurrentMsg(message);
      },
      onSection: (sectionKey, data) => {
        setProgressLog((prev) => [...prev, `Completed: ${sectionKey.replace(/_/g, " ")}`]);
        setCurrentMsg(null);
        setSections((prev) => ({ ...prev, [sectionKey]: data }));
        setSectionOrder((prev) => [...prev, sectionKey]);
        addStreamingSection(sectionKey, data);
      },
      onDone: async (content) => {
        setCurrentMsg(null);
        setIsDone(true);
        finalizeStreaming(content);
        // Sync session
        try {

          const ctxRes = await getContext();

          const sessRes = await getSession();
          onStepComplete("content", content, sessRes.data.session.steps, ctxRes.data.context);
        } catch (e) {
          console.error("Failed to sync session after content generation", e);
        }
      },
      onError: (msg) => {
        setError(msg || "Content generation failed. Please try again.");
        setCurrentMsg(null);
      },
    });
  };

  // ── Not started yet ─────────────────────────────────────────────────────
  if (!started && !isDone) {
    return (
      <div className="animate-fade-in">
        <StepHeader
          step="4"
          title="Content Generation"
          subtitle="The engine will write your full product section by section. Watch it build in real time."
        />

        <div className="step-card text-center py-10 mb-6">
          <div className="text-4xl mb-4">✍️</div>
          <p className="text-ink-200 font-display text-xl mb-2">Ready to write your {isEbook ? "ebook" : "blueprint"}</p>
          <p className="text-ink-400 text-sm max-w-sm mx-auto mb-1">
            This will generate all {isEbook ? "chapters" : "phases"} with full content — narrative, examples, and action items.
          </p>
          <p className="text-ink-600 text-xs">This takes 1–3 minutes. You'll see each section appear as it's written.</p>
        </div>

        <ErrorBox message={error} />

        <button onClick={handleStartGeneration} className="btn-primary text-base px-8 py-3.5">
          Generate Full Content →
        </button>
      </div>
    );
  }

  // ── Streaming / done ────────────────────────────────────────────────────
  return (
    <div className="animate-fade-in">
      <StepHeader
        step="4"
        title="Content Generation"
        subtitle={isDone ? "Your full product content — ready to review." : "Writing your content section by section..."}
        status={isDone ? "completed" : undefined}
      />

      {/* Progress log — shown while streaming */}
      {!isDone && (
        <ProgressLog items={progressLog} currentMessage={currentMsg} />
      )}

      {/* Sections render as they come in */}
      <div className="space-y-0">
        {sectionOrder.map((key, i) => (
          isEbook
            ? <EbookSectionCard key={key} sectionKey={key} data={sections[key]} isNew={i === sectionOrder.length - 1 && !isDone} />
            : <BlueprintSectionCard key={key} sectionKey={key} data={sections[key]} isNew={i === sectionOrder.length - 1 && !isDone} />
        ))}
      </div>

      {/* Done state */}
      {isDone && (
        <div className="mt-6 p-4 bg-sage-600/8 border border-sage-600/20 rounded-2xl flex items-center justify-between">
          <div>
            <p className="text-sage-400 font-medium text-sm">✓ Content fully generated</p>
            <p className="text-ink-500 text-xs mt-0.5">
              {sectionOrder.length} sections written. Continue to add enhancements.
            </p>
          </div>
          <button
            onClick={() => {
              setStarted(false);
              setIsDone(false);
              setSections({});
              setSectionOrder([]);
            }}
            className="btn-secondary text-xs"
          >
            Regenerate
          </button>
        </div>
      )}

      <ErrorBox message={error} />
    </div>
  );
}
