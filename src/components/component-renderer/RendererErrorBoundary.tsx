import { Component, ReactNode, ErrorInfo } from 'react';

export interface RendererErrorBoundaryProps {
  children: ReactNode;
  onError?: (error: Error) => void;
  fallback?: ReactNode;
}

interface RendererErrorBoundaryState {
  hasError: boolean;
  error: Error | null;
}

export class RendererErrorBoundary extends Component<
  RendererErrorBoundaryProps,
  RendererErrorBoundaryState
> {
  constructor(props: RendererErrorBoundaryProps) {
    super(props);
    this.state = {
      hasError: false,
      error: null,
    };
  }

  static getDerivedStateFromError(error: Error): RendererErrorBoundaryState {
    return {
      hasError: true,
      error,
    };
  }

  componentDidCatch(error: Error, errorInfo: ErrorInfo): void {
    console.error('[RendererErrorBoundary] Caught error:', error, errorInfo);

    this.props.onError?.(error);
  }

  render(): ReactNode {
    if (this.state.hasError) {
      if (this.props.fallback) {
        return this.props.fallback;
      }

      return (
        <div className="renderer-error-boundary">
          <div className="renderer-error-boundary__content">
            <div className="renderer-error-boundary__icon">⚠️</div>
            <div className="renderer-error-boundary__title">Rendering Error</div>
            <div className="renderer-error-boundary__message">
              {this.state.error?.message || 'An unexpected error occurred'}
            </div>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}
