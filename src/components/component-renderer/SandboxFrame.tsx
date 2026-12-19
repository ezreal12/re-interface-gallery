import { useRef, useState, useCallback, useEffect } from 'react';
import { SandboxManager } from '@/modules/sandbox-manager';
import { RenderError, TimeoutError, SandboxError } from '@/types/errors';
import { RENDER_TIMEOUT } from '@/config/constants';
import { generateUUID } from '@/utils/id-generator';

export interface SandboxFrameProps {
  content: {
    html: string;
    css: string;
    javascript?: string;
  };
  onLoad?: () => void;
  onError?: (error: RenderError) => void;
  timeout?: number;
  id?: string;
  className?: string;
}

export function SandboxFrame({
  content,
  onLoad,
  onError,
  timeout = RENDER_TIMEOUT,
  id,
  className = '',
}: SandboxFrameProps): JSX.Element {
  const containerRef = useRef<HTMLDivElement>(null);
  const iframeRef = useRef<HTMLIFrameElement | null>(null);
  const sandboxIdRef = useRef<string>(id || `sandbox-${generateUUID()}`);
  const timeoutIdRef = useRef<NodeJS.Timeout | null>(null);
  const [loaded, setLoaded] = useState<boolean>(false);

  const cleanup = useCallback(() => {
    if (timeoutIdRef.current) {
      clearTimeout(timeoutIdRef.current);
      timeoutIdRef.current = null;
    }

    if (iframeRef.current && containerRef.current?.contains(iframeRef.current)) {
      containerRef.current.removeChild(iframeRef.current);
      iframeRef.current = null;
    }

    try {
      SandboxManager.destroySandboxFrame(sandboxIdRef.current);
    } catch (error) {
      console.error('[SandboxFrame] Cleanup error:', error);
    }
  }, []);

  useEffect(() => {
    const sandboxId = sandboxIdRef.current;

    try {
      const iframe = SandboxManager.createSandboxFrame(
        sandboxId,
        content.html,
        content.css,
        content.javascript,
        { timeout }
      );

      iframeRef.current = iframe;

      iframe.onload = () => {
        if (timeoutIdRef.current) {
          clearTimeout(timeoutIdRef.current);
          timeoutIdRef.current = null;
        }
        setLoaded(true);
        onLoad?.();
      };

      iframe.onerror = (event) => {
        cleanup();
        const error = SandboxError.iframeCreationFailed(
          new Error(`Iframe error: ${event}`)
        );
        onError?.(error as unknown as RenderError);
      };

      if (containerRef.current) {
        containerRef.current.appendChild(iframe);
      }

      timeoutIdRef.current = setTimeout(() => {
        if (!loaded) {
          cleanup();
          const timeoutError = TimeoutError.renderTimeout(sandboxId, timeout);
          onError?.(timeoutError as unknown as RenderError);
        }
      }, timeout);
    } catch (error) {
      cleanup();
      const sandboxError = error instanceof SandboxError
        ? error
        : SandboxError.iframeCreationFailed(
            error instanceof Error ? error : new Error(String(error))
          );
      onError?.(sandboxError as unknown as RenderError);
    }

    return cleanup;
  }, [content, timeout, onLoad, onError, loaded, cleanup]);

  return (
    <div
      ref={containerRef}
      className={`sandbox-frame ${className}`}
      style={{
        width: '100%',
        height: '100%',
        position: 'relative',
        overflow: 'hidden',
      }}
    />
  );
}
