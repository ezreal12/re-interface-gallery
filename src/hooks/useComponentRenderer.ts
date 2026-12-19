import { create } from 'zustand';
import { devtools } from 'zustand/middleware';
import { RenderError } from '../types/errors';

interface RendererStore {
  renderingComponentId: string | null;
  isRendering: boolean;
  renderError: RenderError | null;
  renderTimeout: number;
  renderProgress: number;
  renderStartTime: number | null;

  startRender: (componentId: string, timeout?: number) => void;
  endRender: (componentId: string) => void;
  setRenderError: (componentId: string, error: RenderError) => void;
  setRenderProgress: (progress: number) => void;
  clearError: () => void;
  reset: () => void;
}

const DEFAULT_RENDER_TIMEOUT = 5000;

const initialState = {
  renderingComponentId: null,
  isRendering: false,
  renderError: null,
  renderTimeout: DEFAULT_RENDER_TIMEOUT,
  renderProgress: 0,
  renderStartTime: null,
};

export const useComponentRenderer = create<RendererStore>()(
  devtools(
    (set, get) => ({
      ...initialState,

      startRender: (componentId, timeout = DEFAULT_RENDER_TIMEOUT) => {
        const state = get();

        if (state.isRendering && state.renderingComponentId !== componentId) {
          console.warn(
            `Render already in progress for component ${state.renderingComponentId}. Aborting current render.`
          );
        }

        set(
          {
            renderingComponentId: componentId,
            isRendering: true,
            renderError: null,
            renderTimeout: timeout,
            renderProgress: 0,
            renderStartTime: Date.now(),
          },
          false,
          'renderer/startRender'
        );

        const timeoutId = setTimeout(() => {
          const currentState = get();
          if (
            currentState.isRendering &&
            currentState.renderingComponentId === componentId
          ) {
            const timeoutError = RenderError.fromJavaScriptError(
              '',
              new Error(`Render timeout after ${timeout}ms`)
            );
            get().setRenderError(componentId, timeoutError);
          }
        }, timeout);

        if (typeof window !== 'undefined') {
          (window as any).__rendererTimeoutId = timeoutId;
        }
      },

      endRender: (componentId) => {
        const state = get();

        if (state.renderingComponentId !== componentId) {
          console.warn(
            `Attempted to end render for ${componentId}, but currently rendering ${state.renderingComponentId}`
          );
          return;
        }

        if (typeof window !== 'undefined' && (window as any).__rendererTimeoutId) {
          clearTimeout((window as any).__rendererTimeoutId);
          delete (window as any).__rendererTimeoutId;
        }

        set(
          {
            renderingComponentId: null,
            isRendering: false,
            renderError: null,
            renderProgress: 100,
            renderStartTime: null,
          },
          false,
          'renderer/endRender'
        );
      },

      setRenderError: (componentId, error) => {
        const state = get();

        if (state.renderingComponentId !== componentId) {
          console.warn(
            `Attempted to set error for ${componentId}, but currently rendering ${state.renderingComponentId}`
          );
          return;
        }

        if (typeof window !== 'undefined' && (window as any).__rendererTimeoutId) {
          clearTimeout((window as any).__rendererTimeoutId);
          delete (window as any).__rendererTimeoutId;
        }

        set(
          {
            renderingComponentId: null,
            isRendering: false,
            renderError: error,
            renderProgress: 0,
            renderStartTime: null,
          },
          false,
          'renderer/setRenderError'
        );
      },

      setRenderProgress: (progress) => {
        const validProgress = Math.max(0, Math.min(100, progress));
        set(
          { renderProgress: validProgress },
          false,
          'renderer/setRenderProgress'
        );
      },

      clearError: () => {
        set(
          { renderError: null },
          false,
          'renderer/clearError'
        );
      },

      reset: () => {
        if (typeof window !== 'undefined' && (window as any).__rendererTimeoutId) {
          clearTimeout((window as any).__rendererTimeoutId);
          delete (window as any).__rendererTimeoutId;
        }

        set(
          initialState,
          false,
          'renderer/reset'
        );
      },
    }),
    { name: 'RendererStore' }
  )
);

export const selectIsRenderingComponent = (
  state: RendererStore,
  componentId: string
): boolean => {
  return state.isRendering && state.renderingComponentId === componentId;
};

export const selectRenderDuration = (state: RendererStore): number => {
  if (!state.renderStartTime) return 0;
  return Date.now() - state.renderStartTime;
};

export const selectHasRenderError = (state: RendererStore): boolean => {
  return state.renderError !== null;
};

export const selectRenderErrorForComponent = (
  state: RendererStore,
  componentId: string | null
): RenderError | null => {
  if (!componentId) return null;
  if (state.renderingComponentId === componentId || state.renderError) {
    return state.renderError;
  }
  return null;
};
