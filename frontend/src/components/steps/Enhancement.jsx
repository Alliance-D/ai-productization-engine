import { useState } from "react";
import { usePipelineStore } from "../../store/pipelineStore";
import { submitEnhancements, getContext, getSession } from "../../api/client";
import { StepHeader, ErrorBox, LoadingButton, ChecklistDisplay, SectionDivider } from "../ui/shared";

// ─── Display components ───────────────────────────────────────────────────────

function ScenarioCard({ scenario, type }) {
  return (
    <div className="border border-ink-700 rounded-xl p-4 bg-ink-800/30 space-y-2">
      <p className="text-ink-100 text-sm font-medium">{scenario.persona}</p>
      <div className="grid grid-cols-2 gap-2 text-xs">
        <div>
          <p className="text-ink-600 mb-0.5">Situation</p>
          <p className="text-ink-400">{scenario.situation}</p>
        </div>
        <div>
          <p className="text-ink-600 mb-0.5">{type === "ebook" ? "Application" : "Adaptation"}</p>
          <p className="text-ink-400">{scenario.application || scenario.adaptation}</p>
        </div>
      </div>
      {scenario.timeline && (
        <div className="text-xs">
          <span className="text-ink-600">Timeline: </span>
          <span className="text-ink-400">{scenario.timeline}</span>
        </div>
      )}
      <div className="p-2 bg-sage-600/8 border border-sage-600/20 rounded-lg">
        <p className="text-xs text-sage-400 mb-0.5">Outcome</p>
        <p className="text-ink-300 text-xs">{scenario.outcome}</p>
      </div>
    </div>
  );
}

function ResourceItem({ item }) {
  const typeColors = {
    tool:     "bg-gold-500/10 text-gold-400 border-gold-500/20",
    book:     "bg-ink-700 text-ink-400 border-ink-600",
    website:  "bg-sage-600/10 text-sage-400 border-sage-600/20",
    template: "bg-ink-700 text-ink-400 border-ink-600",
    app:      "bg-gold-500/10 text-gold-400 border-gold-500/20",
    service:  "bg-ink-700 text-ink-400 border-ink-600",
  };
  return (
    <div className="flex items-start gap-3 py-2 border-b border-ink-800 last:border-0">
      <span className={`text-xs px-2 py-0.5 rounded border flex-shrink-0 ${typeColors[item.type] || typeColors.tool}`}>
        {item.type}
      </span>
      <div>
        <p className="text-ink-200 text-sm font-medium">{item.name}</p>
        <p className="text-ink-500 text-xs">{item.why}</p>
      </div>
    </div>
  );
}

function EnhancementDisplay({ data, productType }) {
  const isEbook = productType === "ebook";
  const [openSection, setOpenSection] = useState("checklist");

  const sections = [
    { key: "checklist",   label: "Master Checklist",   icon: "☑" },
    { key: "framework",   label: isEbook ? "Framework" : "Progress Tracker", icon: "⚙" },
    { key: "scenarios",   label: "Real-World Scenarios", icon: "👤" },
    { key: "quickwins",   label: "Quick Wins",           icon: "⚡" },
    { key: "resources",   label: isEbook ? "Resources" : "Toolkit", icon: "🛠" },
  ];

  return (
    <div className="space-y-2">
      {sections.map((sec) => (
        <div key={sec.key} className="step-card overflow-hidden">
          <button
            onClick={() => setOpenSection(openSection === sec.key ? null : sec.key)}
            className="w-full flex items-center justify-between text-left"
          >
            <span className="text-sm font-medium text-ink-200">
              {sec.icon} {sec.label}
            </span>
            <span className="text-ink-500 text-xs">
              {openSection === sec.key ? "▲" : "▼"}
            </span>
          </button>

          {openSection === sec.key && (
            <div className="mt-4 animate-fade-in">
              {sec.key === "checklist" && data.masterChecklist && (
                <>
                  <p className="text-gold-300 font-display text-base mb-3">{data.masterChecklist.title}</p>
                  <ChecklistDisplay items={data.masterChecklist.items} />
                </>
              )}

              {sec.key === "framework" && isEbook && data.framework && (
                <>
                  <p className="text-gold-300 font-display text-base mb-1">{data.framework.name}</p>
                  <p className="text-ink-400 text-sm mb-3">{data.framework.description}</p>
                  <ol className="space-y-1.5">
                    {data.framework.steps?.map((s, i) => (
                      <li key={i} className="flex gap-2 text-sm text-ink-300">
                        <span className="text-gold-500 font-mono flex-shrink-0">{i + 1}.</span>
                        {s}
                      </li>
                    ))}
                  </ol>
                </>
              )}

              {sec.key === "framework" && !isEbook && data.progressTracker && (
                <>
                  <p className="text-gold-300 font-display text-base mb-3">{data.progressTracker.title}</p>
                  <div className="space-y-3">
                    {data.progressTracker.milestones?.map((m, i) => (
                      <div key={i} className="border border-ink-700 rounded-xl p-3">
                        <p className="text-ink-100 text-sm font-medium mb-1">{m.milestone}</p>
                        <p className="text-ink-400 text-xs mb-1">{m.indicator}</p>
                        <p className="text-sage-400 text-xs">🎉 {m.celebration}</p>
                      </div>
                    ))}
                  </div>
                </>
              )}

              {sec.key === "scenarios" && data.scenarios && (
                <div className="space-y-3">
                  {data.scenarios.map((s, i) => (
                    <ScenarioCard key={i} scenario={s} type={productType} />
                  ))}
                </div>
              )}

              {sec.key === "quickwins" && data.quickWins && (
                <div className="space-y-2">
                  {data.quickWins.map((win, i) => (
                    <div key={i} className="flex gap-2 text-sm text-ink-300">
                      <span className="text-gold-500 flex-shrink-0 font-mono">{i + 1}.</span>
                      {win}
                    </div>
                  ))}
                </div>
              )}

              {sec.key === "resources" && isEbook && data.resourceList && (
                <>
                  <p className="text-ink-400 text-xs mb-3">{data.resourceList.title}</p>
                  <div>
                    {data.resourceList.items?.map((item, i) => (
                      <ResourceItem key={i} item={item} />
                    ))}
                  </div>
                </>
              )}

              {sec.key === "resources" && !isEbook && data.toolkitList && (
                <>
                  <p className="text-ink-400 text-xs mb-3">{data.toolkitList.title}</p>
                  <div>
                    {data.toolkitList.items?.map((item, i) => (
                      <div key={i} className="flex items-start gap-3 py-2 border-b border-ink-800 last:border-0">
                        <span className="text-xs px-2 py-0.5 rounded border bg-gold-500/10 text-gold-400 border-gold-500/20 flex-shrink-0">
                          {item.type}
                        </span>
                        <div>
                          <p className="text-ink-200 text-sm font-medium">{item.name}</p>
                          <p className="text-ink-500 text-xs">{item.why}</p>
                          <p className="text-ink-600 text-xs">Used in: {item.phase}</p>
                        </div>
                      </div>
                    ))}
                  </div>
                </>
              )}
            </div>
          )}
        </div>
      ))}
    </div>
  );
}

// ─── Main component ───────────────────────────────────────────────────────────

export default function Enhancement() {
  const { stepData, stepStatuses, productType, onStepComplete } = usePipelineStore();

  const existingData = stepData.enhancements;
  const isCompleted  = stepStatuses.enhancements === "completed";
  const isStale      = stepStatuses.enhancements === "stale";

  const [result, setResult]   = useState(existingData || null);
  const [loading, setLoading] = useState(false);
  const [error, setError]     = useState(null);
  const isEbook = productType === "ebook";

  const handleGenerate = async () => {
    setLoading(true);
    setError(null);
    try {
      const { data } = await submitEnhancements();
      const ctxRes   = await getContext();
      const sessRes  = await getSession();
      onStepComplete("enhancements", data.data, sessRes.data.session.steps, ctxRes.data.context);
      setResult(data.data);
    } catch (err) {
      setError(err.response?.data?.error || "Enhancement generation failed. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  // ── Completed ──────────────────────────────────────────────────────────
  if (isCompleted && result) {
    return (
      <div className="animate-fade-in">
        <StepHeader
          step="5"
          title="Enhancements"
          subtitle="Practical add-ons that make your product more valuable and premium."
          status="completed"
        />
        <div className="mb-4 p-3 bg-ink-800/50 border border-ink-700 rounded-xl flex items-center justify-between">
          <p className="text-ink-400 text-sm">5 enhancement packages added to your product.</p>
          <button onClick={handleGenerate} disabled={loading} className="btn-secondary text-xs">
            Regenerate
          </button>
        </div>
        <EnhancementDisplay data={result} productType={productType} />
      </div>
    );
  }

  // ── Not yet generated ──────────────────────────────────────────────────
  return (
    <div className="animate-fade-in">
      <StepHeader
        step="5"
        title="Enhancements"
        subtitle="Add checklists, frameworks, real-world scenarios, and quick wins that turn good content into a premium product."
        status={isStale ? "stale" : undefined}
      />

      <div className="step-card text-center py-10 mb-6">
        <div className="text-4xl mb-4">⚡</div>
        <p className="text-ink-200 font-display text-xl mb-2">Upgrade your product</p>
        <div className="text-left max-w-sm mx-auto space-y-2 text-sm text-ink-400 mb-4">
          {[
            isEbook ? "Master checklist readers will reference again and again" : "Completion checklist with phase checkpoints",
            isEbook ? "A named framework or system from your content" : "Progress tracker with milestone celebrations",
            "2 real-world scenarios showing how different people use it",
            "5 quick wins to build momentum immediately",
            isEbook ? "Curated resource list" : "Implementation toolkit",
          ].map((item, i) => (
            <div key={i} className="flex gap-2">
              <span className="text-gold-500 flex-shrink-0">◇</span>
              {item}
            </div>
          ))}
        </div>
        <p className="text-ink-600 text-xs">Takes about 30 seconds.</p>
      </div>

      <ErrorBox message={error} />

      <LoadingButton onClick={handleGenerate} loading={loading} loadingText="Adding enhancements...">
        Add Enhancements →
      </LoadingButton>
    </div>
  );
}
