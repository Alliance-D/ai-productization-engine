import { useState } from "react";
import { usePipelineStore } from "../../store/pipelineStore";
import { submitSellReady, getContext, getSession } from "../../api/client";
import { StepHeader, ErrorBox, LoadingButton, Spinner } from "../ui/shared";
import { downloadPDF } from "../../utils/exportUtils";

// ─── Copy button ──────────────────────────────────────────────────────────────

function CopyButton({ text }) {
  const [copied, setCopied] = useState(false);
  const handle = () => {
    navigator.clipboard.writeText(text);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };
  return (
    <button
      onClick={handle}
      className="text-xs text-ink-500 hover:text-gold-400 transition-colors flex items-center gap-1"
    >
      {copied ? "✓ Copied" : "Copy"}
    </button>
  );
}

// ─── Section wrapper ──────────────────────────────────────────────────────────

function SellSection({ label, children, copyText }) {
  return (
    <div className="step-card mb-4">
      <div className="flex items-center justify-between mb-3">
        <p className="text-xs text-gold-500 font-medium uppercase tracking-wider">{label}</p>
        {copyText && <CopyButton text={copyText} />}
      </div>
      {children}
    </div>
  );
}

// ─── Full sell-ready display ──────────────────────────────────────────────────

function SellReadyDisplay({ data }) {
  const [selectedTitle, setSelectedTitle] = useState(0);

  return (
    <div className="space-y-0 animate-fade-in">
      {data.launchTagline && (
        <div className="mb-6 text-center py-6 border border-gold-500/20 rounded-2xl bg-gold-500/5">
          <p className="text-xs text-gold-500 uppercase tracking-widest mb-2">Launch Tagline</p>
          <p className="font-display text-2xl text-gold-200 italic">"{data.launchTagline}"</p>
        </div>
      )}

      <SellSection label="Title Options">
        <div className="space-y-2">
          {data.titles?.map((title, i) => (
            <button
              key={i}
              onClick={() => setSelectedTitle(i)}
              className={`w-full text-left p-3 rounded-xl border transition-all ${
                selectedTitle === i
                  ? "border-gold-500/50 bg-gold-500/8 text-gold-100"
                  : "border-ink-700 bg-ink-800/40 text-ink-300 hover:border-ink-600"
              }`}
            >
              <div className="flex items-start gap-2">
                <span className={`text-xs mt-0.5 flex-shrink-0 ${selectedTitle === i ? "text-gold-500" : "text-ink-600"}`}>{i + 1}.</span>
                <span className="text-sm font-medium leading-snug">{title}</span>
              </div>
            </button>
          ))}
        </div>
        {data.titles?.[selectedTitle] && (
          <div className="mt-2 flex justify-end">
            <CopyButton text={data.titles[selectedTitle]} />
          </div>
        )}
      </SellSection>

      {data.subtitle && (
        <SellSection label="Subtitle" copyText={data.subtitle}>
          <p className="text-ink-200 text-sm">{data.subtitle}</p>
        </SellSection>
      )}

      <SellSection label="Opening Hook" copyText={data.hook}>
        <p className="text-ink-200 text-sm leading-relaxed italic">"{data.hook}"</p>
      </SellSection>

      <SellSection label="Product Description (Sales Page)" copyText={data.productDescription}>
        <p className="text-ink-200 text-sm leading-7 whitespace-pre-line">{data.productDescription}</p>
      </SellSection>

      {data.bulletBenefits?.length > 0 && (
        <SellSection label="Benefit Bullets" copyText={data.bulletBenefits.join("\n")}>
          <ul className="space-y-2">
            {data.bulletBenefits.map((b, i) => (
              <li key={i} className="flex gap-2 text-sm text-ink-300">
                <span className="text-gold-500 flex-shrink-0 mt-0.5">→</span>
                {b}
              </li>
            ))}
          </ul>
        </SellSection>
      )}

      {data.targetAudienceStatement && (
        <SellSection label="Target Audience Statement" copyText={data.targetAudienceStatement}>
          <p className="text-ink-200 text-sm leading-relaxed">{data.targetAudienceStatement}</p>
        </SellSection>
      )}

      {data.pricingPositioning && (
        <SellSection label="Pricing Positioning">
          <div className="space-y-2">
            <div className="flex items-center gap-3">
              <span className="font-display text-2xl text-gold-300">{data.pricingPositioning.suggestedRange}</span>
              <span className="text-xs text-ink-500">suggested price range</span>
            </div>
            <p className="text-ink-400 text-sm">{data.pricingPositioning.rationale}</p>
            <div className="p-2.5 bg-ink-800/60 border border-ink-700 rounded-lg">
              <p className="text-xs text-ink-500 mb-0.5">Value anchor</p>
              <p className="text-ink-300 text-sm italic">"{data.pricingPositioning.anchor}"</p>
            </div>
          </div>
        </SellSection>
      )}
    </div>
  );
}

// ─── Completion banner ────────────────────────────────────────────────────────

function CompletionBanner({ productType }) {
  const [downloading, setDownloading] = useState(false);
  const [dlError, setDlError]         = useState(null);
  const [dlSuccess, setDlSuccess]     = useState(null);

  const handleDownload = () => {
    setDlError(null);
    setDlSuccess(null);
    downloadPDF({
      onStart:   () => setDownloading(true),
      onSuccess: (filename) => {
        setDownloading(false);
        setDlSuccess(filename);
      },
      onError: (msg) => {
        setDownloading(false);
        setDlError(msg);
      },
    });
  };

  return (
    <div className="mt-8 p-6 bg-gradient-to-br from-gold-500/10 to-ink-900 border border-gold-500/25 rounded-2xl text-center">
      <div className="text-5xl mb-4">🎉</div>
      <h3 className="font-display text-2xl text-gold-200 mb-2">
        Your {productType === "ebook" ? "Ebook" : "Blueprint"} is Complete
      </h3>
      <p className="text-ink-400 text-sm mb-6 max-w-sm mx-auto">
        Every section written, enhanced, and packaged with professional marketing copy. Ready to export.
      </p>

      {dlError && (
        <p className="text-red-400 text-xs mb-4">{dlError}</p>
      )}
      {dlSuccess && (
        <p className="text-sage-400 text-xs mb-4">✓ Downloaded: {dlSuccess}</p>
      )}

      <button
        onClick={handleDownload}
        disabled={downloading}
        className="btn-primary text-base px-8 py-4 flex items-center gap-2 mx-auto disabled:opacity-60"
      >
        {downloading ? (
          <>
            <Spinner size="sm" />
            Generating PDF...
          </>
        ) : (
          <>
            <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M12 10v6m0 0l-3-3m3 3l3-3m2 8H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
            </svg>
            Download as PDF
          </>
        )}
      </button>

      {downloading && (
        <p className="text-ink-600 text-xs mt-3">This takes 15–30 seconds. Hang tight.</p>
      )}
    </div>
  );
}

// ─── Main component ───────────────────────────────────────────────────────────

export default function SellReady() {
  const { stepData, stepStatuses, productType, onStepComplete } = usePipelineStore();

  const existingData = stepData.sellReady;
  const isCompleted  = stepStatuses.sellReady === "completed";
  const isStale      = stepStatuses.sellReady === "stale";

  const [result, setResult]   = useState(existingData || null);
  const [loading, setLoading] = useState(false);
  const [error, setError]     = useState(null);

  const handleGenerate = async () => {
    setLoading(true);
    setError(null);
    try {
      const { data } = await submitSellReady();
      const ctxRes   = await getContext();
      const sessRes  = await getSession();
      onStepComplete("sellReady", data.data, sessRes.data.session.steps, ctxRes.data.context);
      setResult(data.data);
    } catch (err) {
      setError(err.response?.data?.error || "Failed to generate sell-ready package. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  // ── Completed ──────────────────────────────────────────────────────────
  if (isCompleted && result) {
    return (
      <div className="animate-fade-in">
        <StepHeader
          step="6"
          title="Sell-Ready Package"
          subtitle="Your complete marketing kit — titles, hooks, descriptions, and pricing."
          status="completed"
        />
        <div className="mb-4 flex items-center justify-between">
          <p className="text-ink-500 text-sm">All copy generated. Click any section to copy.</p>
          <button onClick={handleGenerate} disabled={loading} className="btn-secondary text-xs">
            Regenerate
          </button>
        </div>
        <SellReadyDisplay data={result} />
        <CompletionBanner productType={productType} />
      </div>
    );
  }

  // ── Not yet generated ──────────────────────────────────────────────────
  return (
    <div className="animate-fade-in">
      <StepHeader
        step="6"
        title="Sell-Ready Package"
        subtitle="A dedicated AI pass reads your complete product and writes professional marketing copy."
        status={isStale ? "stale" : undefined}
      />

      <div className="step-card text-center py-10 mb-6">
        <div className="text-4xl mb-4">🚀</div>
        <p className="text-ink-200 font-display text-xl mb-2">Make it sellable</p>
        <div className="text-left max-w-sm mx-auto space-y-2 text-sm text-ink-400 mb-4">
          {[
            "3 title options (benefit-led, problem-led, outcome-led)",
            "Compelling subtitle",
            "Opening hook that makes readers feel seen",
            "150-word product description for your sales page",
            "5 benefit bullets in proven copywriting format",
            "Precise target audience statement",
            "Pricing positioning with value anchor",
            "Memorable launch tagline",
          ].map((item, i) => (
            <div key={i} className="flex gap-2">
              <span className="text-gold-500 flex-shrink-0">◇</span>
              {item}
            </div>
          ))}
        </div>
        <p className="text-ink-600 text-xs">This is a full copywriting pass. Takes about 30 seconds.</p>
      </div>

      <ErrorBox message={error} />

      <LoadingButton onClick={handleGenerate} loading={loading} loadingText="Writing your marketing copy...">
        Generate Sell-Ready Package →
      </LoadingButton>
    </div>
  );
}
