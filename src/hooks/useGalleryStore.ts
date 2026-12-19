import { create } from 'zustand';
import { devtools, persist } from 'zustand/middleware';
import type { ComponentMetadata, ComponentCategory } from '../types/component';
import type { FilterState, SortField, SortOrder } from '../types/app-state';

interface GalleryStore {
  components: ComponentMetadata[];
  filters: FilterState;
  searchQuery: string;
  currentPage: number;
  itemsPerPage: number;
  totalCount: number;
  sortField: SortField;
  sortOrder: SortOrder;
  isLoading: boolean;
  error: string | undefined;

  setComponents: (components: ComponentMetadata[]) => void;
  setFilters: (filters: Partial<FilterState>) => void;
  setSearchQuery: (query: string) => void;
  setCurrentPage: (page: number) => void;
  setItemsPerPage: (count: number) => void;
  setSortField: (field: SortField) => void;
  setSortOrder: (order: SortOrder) => void;
  setLoading: (isLoading: boolean) => void;
  setError: (error: string | undefined) => void;
  reset: () => void;
  addComponent: (component: ComponentMetadata) => void;
  removeComponent: (id: string) => void;
  updateComponent: (id: string, updates: Partial<ComponentMetadata>) => void;
  addComponents: (components: ComponentMetadata[]) => void;
}

const initialState = {
  components: [],
  filters: {
    categories: [],
    tags: [],
  },
  searchQuery: '',
  currentPage: 1,
  itemsPerPage: 12,
  totalCount: 0,
  sortField: 'createdAt' as SortField,
  sortOrder: 'desc' as SortOrder,
  isLoading: false,
  error: undefined,
};

export const useGalleryStore = create<GalleryStore>()(
  devtools(
    persist(
      (set, get) => ({
        ...initialState,

        setComponents: (components) => {
          set(
            {
              components,
              totalCount: components.length,
              isLoading: false,
              error: undefined,
            },
            false,
            'gallery/setComponents'
          );
        },

        setFilters: (filters) => {
          set(
            (state) => ({
              filters: { ...state.filters, ...filters },
              currentPage: 1,
            }),
            false,
            'gallery/setFilters'
          );
        },

        setSearchQuery: (query) => {
          set(
            {
              searchQuery: query,
              currentPage: 1,
            },
            false,
            'gallery/setSearchQuery'
          );
        },

        setCurrentPage: (page) => {
          const { totalCount, itemsPerPage } = get();
          const maxPage = Math.max(1, Math.ceil(totalCount / itemsPerPage));
          const validPage = Math.min(Math.max(1, page), maxPage);

          set(
            { currentPage: validPage },
            false,
            'gallery/setCurrentPage'
          );
        },

        setItemsPerPage: (count) => {
          const validCount = Math.max(1, Math.min(100, count));
          set(
            {
              itemsPerPage: validCount,
              currentPage: 1,
            },
            false,
            'gallery/setItemsPerPage'
          );
        },

        setSortField: (field) => {
          set(
            { sortField: field, currentPage: 1 },
            false,
            'gallery/setSortField'
          );
        },

        setSortOrder: (order) => {
          set(
            { sortOrder: order, currentPage: 1 },
            false,
            'gallery/setSortOrder'
          );
        },

        setLoading: (isLoading) => {
          set(
            { isLoading },
            false,
            'gallery/setLoading'
          );
        },

        setError: (error) => {
          set(
            { error, isLoading: false },
            false,
            'gallery/setError'
          );
        },

        reset: () => {
          set(
            initialState,
            false,
            'gallery/reset'
          );
        },

        addComponent: (component) => {
          set(
            (state) => {
              const isDuplicate = state.components.some(c => c.id === component.id);

              if (isDuplicate) {
                return state;
              }

              return {
                components: [component, ...state.components],
                totalCount: state.components.length + 1,
                error: undefined,
              };
            },
            false,
            'gallery/addComponent'
          );
        },

        removeComponent: (id) => {
          set(
            (state) => ({
              components: state.components.filter(c => c.id !== id),
              totalCount: Math.max(0, state.components.length - 1),
            }),
            false,
            'gallery/removeComponent'
          );
        },

        updateComponent: (id, updates) => {
          set(
            (state) => ({
              components: state.components.map(c =>
                c.id === id ? { ...c, ...updates, updatedAt: new Date().toISOString() } : c
              ),
            }),
            false,
            'gallery/updateComponent'
          );
        },

        addComponents: (newComponents) => {
          set(
            (state) => {
              const existingIds = new Set(state.components.map(c => c.id));
              const uniqueComponents = newComponents.filter(
                c => !existingIds.has(c.id)
              );

              return {
                components: [...uniqueComponents, ...state.components],
                totalCount: state.components.length + uniqueComponents.length,
                error: undefined,
              };
            },
            false,
            'gallery/addComponents'
          );
        },
      }),
      {
        name: 'gallery-storage',
        partialize: (state) => ({
          filters: state.filters,
          searchQuery: state.searchQuery,
          itemsPerPage: state.itemsPerPage,
          sortField: state.sortField,
          sortOrder: state.sortOrder,
        }),
      }
    ),
    { name: 'GalleryStore' }
  )
);

export const selectFilteredComponents = (state: GalleryStore): ComponentMetadata[] => {
  let filtered = [...state.components];

  if (state.filters.categories.length > 0) {
    filtered = filtered.filter((c) =>
      state.filters.categories.includes(c.category)
    );
  }

  if (state.filters.tags.length > 0) {
    filtered = filtered.filter((c) =>
      state.filters.tags.some((tag) => c.tags.includes(tag))
    );
  }

  if (state.filters.author) {
    filtered = filtered.filter((c) =>
      c.author.toLowerCase().includes(state.filters.author!.toLowerCase())
    );
  }

  if (state.filters.dateFrom) {
    filtered = filtered.filter((c) => c.createdAt >= state.filters.dateFrom!);
  }

  if (state.filters.dateTo) {
    filtered = filtered.filter((c) => c.createdAt <= state.filters.dateTo!);
  }

  if (state.searchQuery) {
    const query = state.searchQuery.toLowerCase();
    filtered = filtered.filter(
      (c) =>
        c.name.toLowerCase().includes(query) ||
        c.description.toLowerCase().includes(query) ||
        c.tags.some((tag) => tag.toLowerCase().includes(query))
    );
  }

  filtered.sort((a, b) => {
    const field = state.sortField;
    const order = state.sortOrder === 'asc' ? 1 : -1;

    let aVal: string | number;
    let bVal: string | number;

    if (field === 'name' || field === 'author' || field === 'category') {
      aVal = a[field].toLowerCase();
      bVal = b[field].toLowerCase();
    } else if (field === 'createdAt') {
      aVal = a.createdAt;
      bVal = b.createdAt;
    } else {
      return 0;
    }

    if (aVal < bVal) return -order;
    if (aVal > bVal) return order;
    return 0;
  });

  return filtered;
};

export const selectPaginatedComponents = (state: GalleryStore): ComponentMetadata[] => {
  const filtered = selectFilteredComponents(state);
  const start = (state.currentPage - 1) * state.itemsPerPage;
  const end = start + state.itemsPerPage;
  return filtered.slice(start, end);
};

export const selectTotalPages = (state: GalleryStore): number => {
  const filtered = selectFilteredComponents(state);
  return Math.max(1, Math.ceil(filtered.length / state.itemsPerPage));
};

export const selectAllTags = (state: GalleryStore): string[] => {
  const tags = new Set<string>();
  state.components.forEach((c) => c.tags.forEach((tag) => tags.add(tag)));
  return Array.from(tags).sort();
};

export const selectAllCategories = (state: GalleryStore): ComponentCategory[] => {
  const categories = new Set<ComponentCategory>();
  state.components.forEach((c) => categories.add(c.category));
  return Array.from(categories).sort();
};
