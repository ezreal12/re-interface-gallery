import { Button } from '../ui/Button';

export interface RenderError extends Error {
  componentStack?: string;
}

export interface ErrorFallbackProps {
  error: Error | RenderError;
  onRetry?: () => void;
}

export function ErrorFallback({ error, onRetry }: ErrorFallbackProps): JSX.Element {
  return (
    <div className="flex flex-col items-center justify-center min-h-[400px] p-8">
      <div className="bg-red-50 border border-red-200 rounded-lg p-6 max-w-2xl w-full">
        <div className="flex items-start">
          <div className="flex-shrink-0">
            <svg
              className="h-6 w-6 text-red-600"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z"
              />
            </svg>
          </div>
          <div className="ml-3 flex-1">
            <h3 className="text-lg font-medium text-red-800">
              An error occurred
            </h3>
            <div className="mt-2 text-sm text-red-700">
              <p className="font-mono bg-red-100 p-2 rounded">
                {error.message}
              </p>
            </div>
            {onRetry && (
              <div className="mt-4">
                <Button onClick={onRetry} variant="secondary" size="sm">
                  Try Again
                </Button>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
