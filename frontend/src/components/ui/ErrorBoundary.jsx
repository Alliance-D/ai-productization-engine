import { Component } from "react";

export default class ErrorBoundary extends Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false, error: null, errorInfo: null };
  }

  static getDerivedStateFromError(error) {
    return { hasError: true, error };
  }

  componentDidCatch(error, errorInfo) {
    this.setState({ errorInfo });
    console.error("[ErrorBoundary]", error, errorInfo);
  }

  handleReset = () => {
    this.setState({ hasError: false, error: null, errorInfo: null });
  };

  handleHardReset = () => {
    // Clear Zustand store and reload
    try {
      // Reset the pipeline store
      const { usePipelineStore } = require("../store/pipelineStore");
      usePipelineStore.getState().reset();
    } catch {}
    window.location.reload();
  };

  render() {
    if (!this.state.hasError) return this.props.children;

    const isDev = import.meta.env.DEV;

    return (
      <div className="min-h-screen flex items-center justify-center p-8 bg-ink-950">
        <div className="max-w-lg w-full text-center">
          {/* Icon */}
          <div className="w-16 h-16 bg-red-500/10 border border-red-500/20 rounded-2xl flex items-center justify-center mx-auto mb-6">
            <svg className="w-8 h-8 text-red-400" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M12 9v3.75m-9.303 3.376c-.866 1.5.217 3.374 1.948 3.374h14.71c1.73 0 2.813-1.874 1.948-3.374L13.949 3.378c-.866-1.5-3.032-1.5-3.898 0L2.697 16.126zM12 15.75h.007v.008H12v-.008z" />
            </svg>
          </div>

          <h2 className="font-display text-2xl text-ink-100 mb-2">Something went wrong</h2>
          <p className="text-ink-400 text-sm mb-6 leading-relaxed">
            An unexpected error occurred in the interface. Your pipeline progress is saved in your session — you can try recovering without losing work.
          </p>

          {/* Error detail in dev */}
          {isDev && this.state.error && (
            <div className="mb-6 p-4 bg-ink-900 border border-ink-700 rounded-xl text-left">
              <p className="text-xs font-mono text-red-400 mb-2">{this.state.error.toString()}</p>
              {this.state.errorInfo && (
                <pre className="text-xs text-ink-500 overflow-auto max-h-32 whitespace-pre-wrap">
                  {this.state.errorInfo.componentStack?.slice(0, 500)}
                </pre>
              )}
            </div>
          )}

          <div className="flex gap-3 justify-center">
            <button
              onClick={this.handleReset}
              className="btn-primary"
            >
              Try to recover
            </button>
            <button
              onClick={this.handleHardReset}
              className="btn-secondary"
            >
              Start over
            </button>
          </div>
        </div>
      </div>
    );
  }
}
