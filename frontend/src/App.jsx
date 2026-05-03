import { useState } from "react";
import { usePipelineStore } from "./store/pipelineStore";
import { useBackendHealth, useSessionRecovery } from "./utils/healthCheck";
import ProductTypeSelect from "./components/steps/ProductTypeSelect";
import StepLayout from "./components/layout/StepLayout";
import IdeaRefinement from "./components/steps/IdeaRefinement";
import ProductThinking from "./components/steps/ProductThinking";
import OutlineReview from "./components/steps/OutlineReview";
import ContentGeneration from "./components/steps/ContentGeneration";
import Enhancement from "./components/steps/Enhancement";
import SellReady from "./components/steps/SellReady";
import LoadingSplash from "./components/ui/LoadingSplash";
import BackendOfflineBanner from "./components/ui/BackendOfflineBanner";
import "./index.css";

// Mock mode banner — shown at top when backend is in MOCK_MODE
function MockModeBanner() {
  return (
    <div className="fixed top-0 left-0 right-0 z-50 bg-gold-500 text-ink-950 text-xs font-medium text-center py-1.5 flex items-center justify-center gap-2">
      <span>⚡</span>
      <span>MOCK MODE — No real AI calls. Using sample data for testing.</span>
      <span>Set <code className="font-mono bg-gold-600/30 px-1 rounded">MOCK_MODE=false</code> in backend/.env to use real AI.</span>
    </div>
  );
}

function StepRouter({ currentStep }) {
  switch (currentStep) {
    case "ideaRefinement":  return <IdeaRefinement />;
    case "productThinking": return <ProductThinking />;
    case "outline":         return <OutlineReview />;
    case "content":         return <ContentGeneration />;
    case "enhancements":    return <Enhancement />;
    case "sellReady":       return <SellReady />;
    default:
      return <div className="text-ink-500 text-sm text-center py-12">Unknown step: {currentStep}</div>;
  }
}

export default function App() {
  const store = usePipelineStore();
  const { sessionStarted, currentStep } = store;

  const [retryKey, setRetryKey]       = useState(0);
  const { status: backendStatus, mockMode } = useBackendHealth();
  const sessionRecovered              = useSessionRecovery(store);

  if (backendStatus === "checking")    return <LoadingSplash message="Connecting to server..." />;
  if (backendStatus === "unreachable") return <BackendOfflineBanner key={retryKey} onRetry={() => setRetryKey(k => k + 1)} />;
  if (!sessionRecovered)               return <LoadingSplash message="Restoring your session..." />;

  return (
    <>
      {mockMode && <MockModeBanner />}
      <div className={mockMode ? "pt-7" : ""}>
        {!sessionStarted
          ? <ProductTypeSelect />
          : <StepLayout><StepRouter currentStep={currentStep} /></StepLayout>
        }
      </div>
    </>
  );
}
