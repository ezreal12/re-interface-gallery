import { create } from 'zustand';
import { devtools } from 'zustand/middleware';
import type { ComponentMetadata } from '../types/component';
import type { DetailModalTab } from '../types/app-state';

interface DetailStore {
  isOpen: boolean;
  selectedComponentId: string | null;
  activeTab: DetailModalTab;
  isFullscreen: boolean;
  isLoading: boolean;
  renderError: string | undefined;

  openModal: (componentId: string, tab?: DetailModalTab) => void;
  closeModal: () => void;
  setActiveTab: (tab: DetailModalTab) => void;
  toggleFullscreen: () => void;
  setLoading: (isLoading: boolean) => void;
  setRenderError: (error: string | undefined) => void;
  reset: () => void;
}

const initialState = {
  isOpen: false,
  selectedComponentId: null,
  activeTab: 'preview' as DetailModalTab,
  isFullscreen: false,
  isLoading: false,
  renderError: undefined,
};

export const useDetailStore = create<DetailStore>()(
  devtools(
    (set) => ({
      ...initialState,

      openModal: (componentId, tab = 'preview') => {
        set(
          {
            isOpen: true,
            selectedComponentId: componentId,
            activeTab: tab,
            isLoading: true,
            renderError: undefined,
            isFullscreen: false,
          },
          false,
          'detail/openModal'
        );
      },

      closeModal: () => {
        set(
          {
            isOpen: false,
            selectedComponentId: null,
            activeTab: 'preview',
            isFullscreen: false,
            isLoading: false,
            renderError: undefined,
          },
          false,
          'detail/closeModal'
        );
      },

      setActiveTab: (tab) => {
        set(
          { activeTab: tab },
          false,
          'detail/setActiveTab'
        );
      },

      toggleFullscreen: () => {
        set(
          (state) => ({ isFullscreen: !state.isFullscreen }),
          false,
          'detail/toggleFullscreen'
        );
      },

      setLoading: (isLoading) => {
        set(
          { isLoading },
          false,
          'detail/setLoading'
        );
      },

      setRenderError: (error) => {
        set(
          { renderError: error, isLoading: false },
          false,
          'detail/setRenderError'
        );
      },

      reset: () => {
        set(
          initialState,
          false,
          'detail/reset'
        );
      },
    }),
    { name: 'DetailStore' }
  )
);

export const selectSelectedComponent = (
  detailState: DetailStore,
  components: ComponentMetadata[]
): ComponentMetadata | undefined => {
  if (!detailState.selectedComponentId) {
    return undefined;
  }
  return components.find((c) => c.id === detailState.selectedComponentId);
};

export const selectIsModalReady = (state: DetailStore): boolean => {
  return state.isOpen && !state.isLoading && !state.renderError;
};
