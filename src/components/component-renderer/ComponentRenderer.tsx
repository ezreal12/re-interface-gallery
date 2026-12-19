import { useState, useCallback, useMemo } from 'react';
import { SandboxFrame } from './SandboxFrame';
import { RendererErrorBoundary } from './RendererErrorBoundary';
import { sanitizeHTML, sanitizeCSS } from '@/utils/sanitizer';
import { RenderError } from '@/types/errors';
import { RENDER_TIMEOUT } from '@/config/constants';
import './renderer.css';

export interface ComponentRendererProps {
  html: string;
  css: string;
  javascript?: string;
  onError?: (error: RenderError) => void;
  onSuccess?: () => void;
  timeout?: number;
  className?: string;
}

export function ComponentRenderer({
  html,
  css,
  javascript,
  onError,
  onSuccess,
  timeout = RENDER_TIMEOUT,
  className = '',
}: ComponentRendererProps): JSX.Element {
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [renderError, setRenderError] = useState<RenderError | null>(null);

  const sanitizedContent = useMemo(() => {
    try {
      const sanitizedHtml = sanitizeHTML(html);
      const sanitizedCss = sanitizeCSS(css);

      return {
        html: sanitizedHtml,
        css: sanitizedCss,
        javascript: javascript || '',
      };
    } catch (error) {
      const err = error instanceof Error
        ? RenderError.fromHTMLError(html, error)
        : new RenderError('Failed to sanitize content');

      setRenderError(err);
      onError?.(err);

      return null;
    }
  }, [html, css, javascript, onError]);

  const handleLoad = useCallback(() => {
    setIsLoading(false);
    onSuccess?.();
  }, [onSuccess]);

  const handleError = useCallback((error: RenderError) => {
    setIsLoading(false);
    setRenderError(error);
    onError?.(error);
  }, [onError]);

  const handleErrorBoundary = useCallback((error: Error) => {
    const renderErr = error instanceof RenderError
      ? error
      : new RenderError(`Renderer error: ${error.message}`);

    handleError(renderErr);
  }, [handleError]);

  if (!sanitizedContent) {
    return (
      <div className={`component-renderer component-renderer--error ${className}`}>
        <div className="component-renderer__error">
          <div className="component-renderer__error-icon">⚠️</div>
          <div className="component-renderer__error-message">
            {renderError?.message || 'Failed to prepare content'}
          </div>
        </div>
      </div>
    );
  }

  return (
    <RendererErrorBoundary
      onError={handleErrorBoundary}
      fallback={
        <div className="component-renderer__error">
          <div className="component-renderer__error-icon">⚠️</div>
          <div className="component-renderer__error-message">
            {renderError?.message || 'Rendering failed'}
          </div>
        </div>
      }
    >
      <div className={`component-renderer ${isLoading ? 'component-renderer--loading' : ''} ${className}`}>
        {isLoading && (
          <div className="component-renderer__loading">
            <div className="component-renderer__spinner" />
            <div className="component-renderer__loading-text">Loading component...</div>
          </div>
        )}
        <SandboxFrame
          content={sanitizedContent}
          onLoad={handleLoad}
          onError={handleError}
          timeout={timeout}
          className="component-renderer__frame"
        />
      </div>
    </RendererErrorBoundary>
  );
}
