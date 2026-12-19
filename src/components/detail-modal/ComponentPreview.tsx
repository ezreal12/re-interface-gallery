import { useRef, useState, useEffect } from 'react';
import type { ComponentMetadata } from '@/types/component';
import { toRenderableComponent } from '@/types/component';

interface ComponentPreviewProps {
  component: ComponentMetadata;
}

export function ComponentPreview({ component }: ComponentPreviewProps): JSX.Element {
  const iframeRef = useRef<HTMLIFrameElement>(null);
  const [error, setError] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const iframe = iframeRef.current;
    if (!iframe) return;

    setError(null);
    setIsLoading(true);

    try {
      const renderableComponent = toRenderableComponent(component);

      const htmlContent = `
        <!DOCTYPE html>
        <html lang="en">
        <head>
          <meta charset="UTF-8">
          <meta name="viewport" content="width=device-width, initial-scale=1.0">
          <style>
            * {
              margin: 0;
              padding: 0;
              box-sizing: border-box;
            }
            body {
              padding: 20px;
              font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
            }
            ${renderableComponent.css}
          </style>
        </head>
        <body>
          ${renderableComponent.html}
          ${renderableComponent.javascript ? `<script>${renderableComponent.javascript}</script>` : ''}
        </body>
        </html>
      `;

      const blob = new Blob([htmlContent], { type: 'text/html' });
      const url = URL.createObjectURL(blob);

      iframe.onload = () => {
        setIsLoading(false);
        URL.revokeObjectURL(url);

        try {
          const iframeDoc = iframe.contentDocument || iframe.contentWindow?.document;
          if (iframeDoc) {
            const height = iframeDoc.documentElement.scrollHeight;
            iframe.style.height = `${Math.min(height + 40, 600)}px`;
          }
        } catch (err) {
          console.error('Error adjusting iframe height:', err);
        }
      };

      iframe.onerror = () => {
        setError('Failed to load component preview');
        setIsLoading(false);
      };

      iframe.src = url;

      return () => {
        URL.revokeObjectURL(url);
      };
    } catch (err) {
      console.error('Error rendering component:', err);
      setError(err instanceof Error ? err.message : 'Unknown error occurred');
      setIsLoading(false);
    }
  }, [component]);

  if (error) {
    return (
      <div className="component-preview__error">
        <div className="component-preview__error-icon">⚠️</div>
        <h3>Preview Error</h3>
        <p>{error}</p>
      </div>
    );
  }

  return (
    <div className="component-preview">
      {isLoading && (
        <div className="component-preview__loading">
          <div className="component-preview__spinner"></div>
          <p>Loading preview...</p>
        </div>
      )}
      <iframe
        ref={iframeRef}
        className="component-preview__iframe"
        sandbox="allow-scripts allow-same-origin"
        title={`Preview of ${component.name}`}
        style={{ display: isLoading ? 'none' : 'block' }}
      />
    </div>
  );
}
