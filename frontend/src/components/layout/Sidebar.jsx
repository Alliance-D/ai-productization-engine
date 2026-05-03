/**
 * Sidebar Component
 * Step tracker showing current progress through pipeline
 */

export default function Sidebar({ steps, currentStep }) {
  return (
    <aside className="sidebar">
      <div className="steps-container">
        {steps.map((step, index) => (
          <div
            key={index}
            className={`step-item ${index === currentStep ? 'active' : ''} ${
              index < currentStep ? 'completed' : ''
            }`}
          >
            <span className="step-number">{index + 1}</span>
            <span className="step-label">{step}</span>
          </div>
        ))}
      </div>
    </aside>
  );
}
