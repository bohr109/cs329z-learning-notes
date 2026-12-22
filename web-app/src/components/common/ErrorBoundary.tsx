import React from 'react';

interface ErrorBoundaryProps {
  fallbackTitle?: string;
  children: React.ReactNode;
}

interface ErrorBoundaryState {
  hasError: boolean;
  message: string;
}

export class ErrorBoundary extends React.Component<ErrorBoundaryProps, ErrorBoundaryState> {
  constructor(props: ErrorBoundaryProps) {
    super(props);
    this.state = { hasError: false, message: '' };
  }

  static getDerivedStateFromError(error: Error): ErrorBoundaryState {
    return { hasError: true, message: error?.message || 'Unexpected rendering error' };
  }

  componentDidCatch() {
    // Graceful fallback handled in UI
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="flex h-full min-h-[260px] flex-col items-center justify-center rounded-xl border border-red-500/30 bg-ink-900/90 p-6 text-center">
          <div className="mb-2 font-mono text-xs uppercase tracking-widest text-red-400">
            WebGL Seal Fallback
          </div>
          <p className="font-display text-sm font-semibold text-slate-100">
            {this.props.fallbackTitle || '3D Viewport Unavailable'}
          </p>
          <p className="mt-1 max-w-md text-xs text-slate-400">{this.state.message}</p>
        </div>
      );
    }
    return this.props.children;
  }
}
