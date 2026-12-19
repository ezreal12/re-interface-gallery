import { create } from 'zustand';
import { devtools, persist } from 'zustand/middleware';
import type { Theme } from '../types/app-state';

interface UIStore {
  theme: Theme;
  isMobile: boolean;
  sidebarOpen: boolean;
  gridColumns: number;
  compactMode: boolean;
  showThumbnails: boolean;
  animationsEnabled: boolean;

  setTheme: (theme: Theme) => void;
  toggleTheme: () => void;
  setIsMobile: (isMobile: boolean) => void;
  setSidebarOpen: (open: boolean) => void;
  toggleSidebar: () => void;
  setGridColumns: (columns: number) => void;
  setCompactMode: (compact: boolean) => void;
  setShowThumbnails: (show: boolean) => void;
  setAnimationsEnabled: (enabled: boolean) => void;
  reset: () => void;
}

const initialState = {
  theme: 'light' as Theme,
  isMobile: false,
  sidebarOpen: true,
  gridColumns: 3,
  compactMode: false,
  showThumbnails: true,
  animationsEnabled: true,
};

const getSystemTheme = (): 'light' | 'dark' => {
  if (typeof window === 'undefined') return 'light';
  return window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
};

export const useUIStore = create<UIStore>()(
  devtools(
    persist(
      (set, get) => ({
        ...initialState,

        setTheme: (theme) => {
          set(
            { theme },
            false,
            'ui/setTheme'
          );
          applyThemeToDocument(theme === 'auto' ? getSystemTheme() : theme);
        },

        toggleTheme: () => {
          const currentTheme = get().theme;
          let nextTheme: Theme;

          if (currentTheme === 'light') {
            nextTheme = 'dark';
          } else if (currentTheme === 'dark') {
            nextTheme = 'light';
          } else {
            nextTheme = getSystemTheme() === 'dark' ? 'light' : 'dark';
          }

          set(
            { theme: nextTheme },
            false,
            'ui/toggleTheme'
          );
          applyThemeToDocument(nextTheme as 'light' | 'dark');
        },

        setIsMobile: (isMobile) => {
          set(
            (state) => ({
              isMobile,
              sidebarOpen: isMobile ? false : state.sidebarOpen,
              gridColumns: isMobile ? 1 : state.gridColumns,
            }),
            false,
            'ui/setIsMobile'
          );
        },

        setSidebarOpen: (open) => {
          set(
            { sidebarOpen: open },
            false,
            'ui/setSidebarOpen'
          );
        },

        toggleSidebar: () => {
          set(
            (state) => ({ sidebarOpen: !state.sidebarOpen }),
            false,
            'ui/toggleSidebar'
          );
        },

        setGridColumns: (columns) => {
          const validColumns = Math.max(1, Math.min(6, columns));
          set(
            { gridColumns: validColumns },
            false,
            'ui/setGridColumns'
          );
        },

        setCompactMode: (compact) => {
          set(
            { compactMode: compact },
            false,
            'ui/setCompactMode'
          );
        },

        setShowThumbnails: (show) => {
          set(
            { showThumbnails: show },
            false,
            'ui/setShowThumbnails'
          );
        },

        setAnimationsEnabled: (enabled) => {
          set(
            { animationsEnabled: enabled },
            false,
            'ui/setAnimationsEnabled'
          );
        },

        reset: () => {
          set(
            initialState,
            false,
            'ui/reset'
          );
          applyThemeToDocument(initialState.theme === 'auto' ? getSystemTheme() : initialState.theme);
        },
      }),
      {
        name: 'ui-storage',
        partialize: (state) => ({
          theme: state.theme,
          sidebarOpen: state.sidebarOpen,
          gridColumns: state.gridColumns,
          compactMode: state.compactMode,
          showThumbnails: state.showThumbnails,
          animationsEnabled: state.animationsEnabled,
        }),
        onRehydrateStorage: () => (state) => {
          if (state) {
            const effectiveTheme = state.theme === 'auto' ? getSystemTheme() : state.theme;
            applyThemeToDocument(effectiveTheme);
          }
        },
      }
    ),
    { name: 'UIStore' }
  )
);

function applyThemeToDocument(theme: 'light' | 'dark'): void {
  if (typeof document === 'undefined') return;

  const root = document.documentElement;
  if (theme === 'dark') {
    root.classList.add('dark');
  } else {
    root.classList.remove('dark');
  }
}

export const selectEffectiveTheme = (state: UIStore): 'light' | 'dark' => {
  return state.theme === 'auto' ? getSystemTheme() : state.theme;
};

export const selectResponsiveGridColumns = (state: UIStore): number => {
  if (state.isMobile) return 1;
  return state.gridColumns;
};

if (typeof window !== 'undefined') {
  const mediaQuery = window.matchMedia('(prefers-color-scheme: dark)');

  mediaQuery.addEventListener('change', (e) => {
    const state = useUIStore.getState();
    if (state.theme === 'auto') {
      applyThemeToDocument(e.matches ? 'dark' : 'light');
    }
  });

  window.addEventListener('resize', () => {
    const isMobile = window.innerWidth < 768;
    const currentState = useUIStore.getState();
    if (currentState.isMobile !== isMobile) {
      currentState.setIsMobile(isMobile);
    }
  });

  const initialIsMobile = window.innerWidth < 768;
  useUIStore.getState().setIsMobile(initialIsMobile);
}
