import { z } from 'zod';
import { ComponentMetadata, ComponentCategorySchema } from './component';

export const FilterStateSchema = z.object({
  categories: z.array(ComponentCategorySchema).default([]),
  tags: z.array(z.string()).default([]),
  author: z.string().optional(),
  dateFrom: z.string().datetime().optional(),
  dateTo: z.string().datetime().optional(),
});

export type FilterState = z.infer<typeof FilterStateSchema>;

export const SortOrderSchema = z.enum(['asc', 'desc']);
export type SortOrder = z.infer<typeof SortOrderSchema>;

export const SortFieldSchema = z.enum(['name', 'createdAt', 'author', 'category']);
export type SortField = z.infer<typeof SortFieldSchema>;

export const GalleryStateSchema = z.object({
  components: z.array(z.custom<ComponentMetadata>()),
  filters: FilterStateSchema,
  searchQuery: z.string().default(''),
  currentPage: z.number().int().positive().default(1),
  itemsPerPage: z.number().int().positive().default(12),
  totalCount: z.number().int().nonnegative().default(0),
  sortField: SortFieldSchema.default('createdAt'),
  sortOrder: SortOrderSchema.default('desc'),
  isLoading: z.boolean().default(false),
  error: z.string().optional(),
});

export type GalleryState = z.infer<typeof GalleryStateSchema>;

export const DetailModalTabSchema = z.enum(['preview', 'html', 'css', 'js', 'info']);
export type DetailModalTab = z.infer<typeof DetailModalTabSchema>;

export const DetailModalStateSchema = z.object({
  isOpen: z.boolean().default(false),
  selectedComponentId: z.string().uuid().optional(),
  activeTab: DetailModalTabSchema.default('preview'),
  isFullscreen: z.boolean().default(false),
  renderError: z.string().optional(),
});

export type DetailModalState = z.infer<typeof DetailModalStateSchema>;

export const ThemeSchema = z.enum(['light', 'dark', 'auto']);
export type Theme = z.infer<typeof ThemeSchema>;

export const UIStateSchema = z.object({
  theme: ThemeSchema.default('light'),
  isMobile: z.boolean().default(false),
  sidebarOpen: z.boolean().default(true),
  gridColumns: z.number().int().min(1).max(6).default(3),
  compactMode: z.boolean().default(false),
  showThumbnails: z.boolean().default(true),
  animationsEnabled: z.boolean().default(true),
});

export type UIState = z.infer<typeof UIStateSchema>;

export const AppStateSchema = z.object({
  gallery: GalleryStateSchema,
  detailModal: DetailModalStateSchema,
  ui: UIStateSchema,
  initialized: z.boolean().default(false),
  lastUpdated: z.string().datetime().optional(),
});

export type AppState = z.infer<typeof AppStateSchema>;

export const UserPreferencesSchema = z.object({
  theme: ThemeSchema,
  itemsPerPage: z.number().int().positive(),
  defaultSortField: SortFieldSchema,
  defaultSortOrder: SortOrderSchema,
  gridColumns: z.number().int().min(1).max(6),
  compactMode: z.boolean(),
  showThumbnails: z.boolean(),
  animationsEnabled: z.boolean(),
});

export type UserPreferences = z.infer<typeof UserPreferencesSchema>;

export function createInitialGalleryState(): GalleryState {
  return {
    components: [],
    filters: {
      categories: [],
      tags: [],
    },
    searchQuery: '',
    currentPage: 1,
    itemsPerPage: 12,
    totalCount: 0,
    sortField: 'createdAt',
    sortOrder: 'desc',
    isLoading: false,
  };
}

export function createInitialDetailModalState(): DetailModalState {
  return {
    isOpen: false,
    activeTab: 'preview',
    isFullscreen: false,
  };
}

export function createInitialUIState(): UIState {
  return {
    theme: 'light',
    isMobile: false,
    sidebarOpen: true,
    gridColumns: 3,
    compactMode: false,
    showThumbnails: true,
    animationsEnabled: true,
  };
}

export function createInitialAppState(): AppState {
  return {
    gallery: createInitialGalleryState(),
    detailModal: createInitialDetailModalState(),
    ui: createInitialUIState(),
    initialized: false,
    lastUpdated: new Date().toISOString(),
  };
}

export function getDefaultUserPreferences(): UserPreferences {
  return {
    theme: 'light',
    itemsPerPage: 12,
    defaultSortField: 'createdAt',
    defaultSortOrder: 'desc',
    gridColumns: 3,
    compactMode: false,
    showThumbnails: true,
    animationsEnabled: true,
  };
}
