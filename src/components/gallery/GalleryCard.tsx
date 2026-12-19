import React, { useState, useRef, useEffect } from 'react';
import { Button } from '../ui/Button';
import { LoadingSpinner } from '../common/LoadingSpinner';
import { ErrorFallback } from '../common/ErrorFallback';
import type { ComponentMetadata } from '../../types/component';

export interface GalleryCardProps {
  component: ComponentMetadata;
  onClick: () => void;
}

export const GalleryCard = React.memo(function GalleryCard({
  component,
  onClick,
}: GalleryCardProps): JSX.Element {
  const [isLoading, setIsLoading] = useState(true);
  const [hasError, setHasError] = useState(false);
  const [error, setError] = useState<Error | null>(null);
  const iframeRef = useRef<HTMLIFrameElement>(null);

  useEffect(() => {
    setIsLoading(true);
    setHasError(false);
    setError(null);

    const timer = setTimeout(() => {
      if (isLoading) {
        setIsLoading(false);
      }
    }, 3000);

    return () => clearTimeout(timer);
  }, [component.id]);

  const handleLoad = () => {
    setIsLoading(false);
    setHasError(false);
  };

  const handleError = () => {
    setIsLoading(false);
    setHasError(true);
    setError(new Error('Failed to render component preview'));
  };

  const handleRetry = () => {
    setIsLoading(true);
    setHasError(false);
    setError(null);
    if (iframeRef.current) {
      iframeRef.current.src = iframeRef.current.src;
    }
  };

  const iframeContent = `
    <!DOCTYPE html>
    <html lang="en">
      <head>
        <meta charset="UTF-8">
        <meta name="viewport" content="width=device-width, initial-scale=1.0">
        <style>
          * { margin: 0; padding: 0; box-sizing: border-box; }
          body {
            font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
            padding: 16px;
            display: flex;
            align-items: center;
            justify-content: center;
            min-height: 200px;
          }
          ${component.css}
        </style>
      </head>
      <body>
        ${component.html}
        ${component.javascript ? `<script>${component.javascript}</script>` : ''}
      </body>
    </html>
  `;

  const encodedContent = `data:text/html;charset=utf-8,${encodeURIComponent(iframeContent)}`;

  return (
    <article className="bg-white border border-gray-200 rounded-lg overflow-hidden hover:shadow-lg transition-shadow duration-200">
      <div className="relative h-48 bg-gray-50 border-b border-gray-200">
        {isLoading && (
          <div className="absolute inset-0 flex items-center justify-center">
            <LoadingSpinner size="sm" text="Loading preview..." />
          </div>
        )}
        {hasError && error ? (
          <div className="absolute inset-0 p-2">
            <ErrorFallback error={error} onRetry={handleRetry} />
          </div>
        ) : (
          <iframe
            ref={iframeRef}
            src={encodedContent}
            title={`Preview of ${component.name}`}
            className="w-full h-full border-0"
            sandbox="allow-scripts allow-same-origin"
            onLoad={handleLoad}
            onError={handleError}
            style={{ display: isLoading ? 'none' : 'block' }}
          />
        )}
      </div>

      <div className="p-4 space-y-3">
        <div>
          <h3 className="text-lg font-semibold text-gray-900 truncate" title={component.name}>
            {component.name}
          </h3>
          <p className="text-sm text-gray-600 line-clamp-2 mt-1" title={component.description}>
            {component.description}
          </p>
        </div>

        <div className="flex flex-wrap gap-2">
          {component.tags.slice(0, 3).map((tag) => (
            <span
              key={tag}
              className="inline-block px-2 py-1 text-xs font-medium bg-gray-100 text-gray-700 rounded"
            >
              {tag}
            </span>
          ))}
          {component.tags.length > 3 && (
            <span className="inline-block px-2 py-1 text-xs font-medium bg-gray-100 text-gray-700 rounded">
              +{component.tags.length - 3}
            </span>
          )}
        </div>

        <div className="flex items-center justify-between pt-2">
          <span className="text-xs text-gray-500">{component.category}</span>
          <Button onClick={onClick} variant="primary" size="sm">
            View Details
          </Button>
        </div>
      </div>
    </article>
  );
});
