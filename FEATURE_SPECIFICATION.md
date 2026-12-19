# UI Component Gallery - Feature Specification

**Version:** 1.0.0
**Project:** UI Component Gallery Demo
**Last Updated:** 2025-11-22

---

## Table of Contents

1. [Executive Summary](#1-executive-summary)
2. [Feature Overview](#2-feature-overview)
3. [Detailed Feature Specifications](#3-detailed-feature-specifications)
4. [Data Structures](#4-data-structures)
5. [State Management](#5-state-management)
6. [API & Module Reference](#6-api--module-reference)
7. [Security Features](#7-security-features)
8. [Performance Optimizations](#8-performance-optimizations)

---

## 1. Executive Summary

### 1.1 Project Purpose

The UI Component Gallery is a demonstration application showcasing reusable UI components built with React and TypeScript. It provides:

- **Safe Component Rendering:** Isolated iframe-based rendering with sandbox security
- **Component Discovery:** Search, filter, and browse UI components
- **Code Inspection:** View HTML, CSS, and JavaScript source code
- **Interactive Preview:** Live component demonstrations
- **State Persistence:** User preferences saved across sessions

### 1.2 Key Technologies

| Technology | Version | Purpose |
|------------|---------|---------|
| React | 18.3.1 | UI framework |
| TypeScript | 5.3.3 | Type safety |
| Vite | 5.0.11 | Build tool & dev server |
| Zustand | 4.5.0 | State management |
| Tailwind CSS | 3.4.1 | Styling framework |
| Zod | 3.22.4 | Runtime validation |
| DOMPurify | 3.0.8 | HTML sanitization |
| Prism.js | 1.29.0 | Syntax highlighting |
| Vitest | 1.0.4 | Testing framework |

### 1.3 Core Features

1. **Gallery Display** - Responsive grid layout with component cards
2. **Search & Filter** - Real-time search with category/tag filtering
3. **Detail Modal** - Tabbed interface for component inspection
4. **Safe Rendering** - Sandboxed iframe component rendering
5. **Theme Support** - Light/dark mode with persistence
6. **State Persistence** - LocalStorage for user preferences
7. **Type Safety** - Full TypeScript coverage with strict mode
8. **Error Handling** - Comprehensive error boundaries and fallbacks

### 1.4 Version Information

- **Current Version:** 1.0.0
- **Environment:** Development
- **Build Status:** Phase 4 Complete
- **Mock Data:** 12 sample components included

---

## 2. Feature Overview

### 2.1 Gallery Display

**Feature ID:** `FEAT-001`
**Status:** ✅ Implemented

#### Description
Displays UI components in a responsive grid layout with thumbnail previews, metadata, and interactive cards.

#### Components Involved
- `GalleryContainer.tsx` - Main container component
- `GalleryGrid.tsx` - Grid layout component
- `GalleryCard.tsx` - Individual card component

#### Technical Details
- **Layout:** CSS Grid with responsive breakpoints
- **Columns:** 1 (mobile) to 3 (desktop)
- **Items Per Page:** 12 (configurable)
- **Loading State:** Spinner with message
- **Empty State:** Custom message with actions

#### Third-Party Libraries
- Tailwind CSS for styling
- React for component rendering

---

### 2.2 Component Search

**Feature ID:** `FEAT-002`
**Status:** ✅ Implemented

#### Description
Real-time search functionality with debounced input for finding components by name, description, tags, category, or author.

#### Components Involved
- `SearchInput.tsx` - Search input component
- `useGalleryStore.ts` - State management
- `debounce.ts` - Debouncing utility

#### Technical Specifications

**Debounce Timing:**
- **Delay:** 300ms
- **Purpose:** Prevent excessive re-renders during typing
- **Implementation:** `setTimeout` with cleanup

**Search Algorithm:**
```typescript
// Searches across multiple fields
function searchComponents(query: string): ComponentMetadata[] {
  const lowerQuery = query.toLowerCase();
  return components.filter(c =>
    c.name.toLowerCase().includes(lowerQuery) ||
    c.description.toLowerCase().includes(lowerQuery) ||
    c.tags.some(tag => tag.toLowerCase().includes(lowerQuery)) ||
    c.category.toLowerCase().includes(lowerQuery) ||
    c.author.toLowerCase().includes(lowerQuery)
  );
}
```

**Behavior:**
- **Case-insensitive:** All searches converted to lowercase
- **Partial matching:** "but" matches "button"
- **Multi-field:** Searches name, description, tags, category, author
- **Real-time:** Results update as you type (after debounce)
- **Clear function:** X button to reset search

**Performance:**
- Debounced to avoid excessive filtering
- Re-renders only changed components
- Memoized selectors for efficiency

---

### 2.3 Filter System

**Feature ID:** `FEAT-003`
**Status:** ✅ Implemented

#### Description
Multi-select filter system for categories and tags with combined filter logic.

#### Components Involved
- `FilterBar.tsx` - Filter UI component
- `useGalleryStore.ts` - Filter state management
- `selectFilteredComponents` - Filter selector

#### Filter Types

**1. Category Filter**
- **Type:** Multi-select
- **Logic:** OR (any selected category matches)
- **Available Categories:** button, form, card, layout, animation, navigation, modal, table, list
- **Visual:** Blue pill buttons when active

**2. Tag Filter**
- **Type:** Multi-select
- **Logic:** OR (any selected tag matches)
- **Available Tags:** Dynamic (extracted from components)
- **Visual:** Green pill buttons when active

#### Filter Algorithm

```typescript
function filterComponents(state: GalleryStore): ComponentMetadata[] {
  let filtered = [...state.components];

  // Category filter (OR logic)
  if (state.filters.categories.length > 0) {
    filtered = filtered.filter(c =>
      state.filters.categories.includes(c.category)
    );
  }

  // Tag filter (OR logic)
  if (state.filters.tags.length > 0) {
    filtered = filtered.filter(c =>
      state.filters.tags.some(tag => c.tags.includes(tag))
    );
  }

  // Author filter (exact match)
  if (state.filters.author) {
    filtered = filtered.filter(c =>
      c.author.toLowerCase().includes(state.filters.author!.toLowerCase())
    );
  }

  // Date range filters
  if (state.filters.dateFrom) {
    filtered = filtered.filter(c => c.createdAt >= state.filters.dateFrom!);
  }

  if (state.filters.dateTo) {
    filtered = filtered.filter(c => c.createdAt <= state.filters.dateTo!);
  }

  // Search query (combines with filters)
  if (state.searchQuery) {
    const query = state.searchQuery.toLowerCase();
    filtered = filtered.filter(c =>
      c.name.toLowerCase().includes(query) ||
      c.description.toLowerCase().includes(query) ||
      c.tags.some(tag => tag.toLowerCase().includes(query))
    );
  }

  return filtered;
}
```

#### Combined Behavior
- **Categories + Tags:** Component must match BOTH a category AND a tag
- **Filters + Search:** Search query further narrows filter results
- **Reset:** "Clear All" button removes all filters and search

---

### 2.4 Sorting System

**Feature ID:** `FEAT-004`
**Status:** ✅ Implemented

#### Description
Sort components by name, creation date, author, or category in ascending/descending order.

#### Sort Options

| Sort Field | Type | Default Order | Description |
|------------|------|---------------|-------------|
| `name` | String | Ascending | Alphabetical by name |
| `createdAt` | Date | Descending | Newest first |
| `author` | String | Ascending | Alphabetical by author |
| `category` | String | Ascending | Alphabetical by category |

#### Implementation

```typescript
function sortComponents(
  components: ComponentMetadata[],
  sortField: SortField,
  sortOrder: SortOrder
): ComponentMetadata[] {
  return [...components].sort((a, b) => {
    const order = sortOrder === 'asc' ? 1 : -1;

    let aVal = a[sortField];
    let bVal = b[sortField];

    // Convert to lowercase for string comparisons
    if (typeof aVal === 'string') {
      aVal = aVal.toLowerCase();
      bVal = (bVal as string).toLowerCase();
    }

    if (aVal < bVal) return -order;
    if (aVal > bVal) return order;
    return 0;
  });
}
```

#### Behavior
- **Default:** Created date, descending (newest first)
- **Persistent:** Sort preference saved to localStorage
- **Stable:** Maintains relative order for equal items
- **Case-insensitive:** String sorting ignores case

---

### 2.5 Pagination

**Feature ID:** `FEAT-005`
**Status:** ✅ Implemented

#### Description
Paginate component results to improve performance and user experience.

#### Configuration

```typescript
const PAGINATION_CONFIG = {
  itemsPerPage: 12,        // Default items per page
  maxItemsPerPage: 100,    // Maximum allowed
  minItemsPerPage: 1,      // Minimum allowed
  showPageNumbers: true,   // Show page indicator
  showQuickJump: false     // Quick jump (production: false)
}
```

#### Implementation

```typescript
function paginateComponents(
  components: ComponentMetadata[],
  currentPage: number,
  itemsPerPage: number
): ComponentMetadata[] {
  const start = (currentPage - 1) * itemsPerPage;
  const end = start + itemsPerPage;
  return components.slice(start, end);
}

function calculateTotalPages(
  totalItems: number,
  itemsPerPage: number
): number {
  return Math.max(1, Math.ceil(totalItems / itemsPerPage));
}
```

#### Features
- **Previous/Next buttons:** Navigate between pages
- **Page indicator:** "Page X of Y"
- **Disabled states:** Buttons disabled at boundaries
- **Auto-scroll:** Scrolls to top on page change
- **Smooth scroll:** CSS smooth scrolling behavior
- **Reset on filter:** Returns to page 1 when filters change

---

### 2.6 Component Detail Modal

**Feature ID:** `FEAT-006`
**Status:** ✅ Implemented

#### Description
Modal dialog displaying component details with tabbed interface for preview, HTML, CSS, and JavaScript.

#### Components Involved
- `DetailModal.tsx` - Modal wrapper
- `DetailView.tsx` - Tabbed content view
- `ComponentPreview.tsx` - Live preview renderer
- `CodeViewer.tsx` - Syntax-highlighted code display
- `MetadataPanel.tsx` - Component metadata sidebar
- `Modal.tsx` - Base modal UI component

#### Tabs

**1. Preview Tab** (Default)
- Live component rendering in sandboxed iframe
- Interactive: buttons work, animations play, forms submit
- Loading state with spinner
- Error state with message
- Timeout: 5000ms (5 seconds)

**2. HTML Tab**
- Displays component HTML source code
- Syntax highlighting via Prism.js
- Language: `language-html`
- Line numbers: Optional
- Copy-friendly formatting

**3. CSS Tab**
- Displays component CSS styles
- Syntax highlighting via Prism.js
- Language: `language-css`
- Includes animations and keyframes
- Formatted and indented

**4. JavaScript Tab**
- Displays JavaScript code (if present)
- Syntax highlighting via Prism.js
- Language: `language-javascript`
- May be empty for CSS-only components
- Shows event listeners and logic

#### Modal Behavior

**Opening:**
- Click any component card
- Modal fades in with animation
- Default tab: Preview
- Component loads asynchronously

**Closing:**
- Click X button (top-right)
- Click outside modal (overlay click)
- Press ESC key
- Modal fades out
- State is reset

**Keyboard Support:**
- ESC: Close modal
- Tab: Navigate between tabs and buttons
- Enter: Activate focused element

---

### 2.7 Component Rendering

**Feature ID:** `FEAT-007`
**Status:** ✅ Implemented

#### Description
Safe, isolated rendering of user-provided HTML/CSS/JavaScript in sandboxed iframes.

#### Components Involved
- `ComponentRenderer.tsx` - Main renderer
- `SandboxFrame.tsx` - Iframe wrapper
- `RendererErrorBoundary.tsx` - Error handling
- `sanitizer.ts` - HTML/CSS sanitization

#### Security Model

**Sandbox Flags:**
```typescript
const SANDBOX_FLAGS = [
  'allow-scripts',      // Allow JavaScript execution
  'allow-same-origin'   // Allow same-origin (for styles)
];
```

**Sanitization:**
- **HTML:** DOMPurify with strict config
- **CSS:** Custom sanitizer removes `@import` and `url()` with external URLs
- **JavaScript:** Executed in isolated iframe context

#### Rendering Process

```
1. Receive HTML/CSS/JavaScript
2. Sanitize HTML with DOMPurify
3. Sanitize CSS (remove dangerous patterns)
4. Create iframe element
5. Set sandbox attributes
6. Write content to iframe:
   - Full HTML document structure
   - <style> tag with CSS
   - <script> tag with JavaScript
   - Component HTML in <body>
7. Monitor for load/error events
8. Apply timeout (5000ms)
9. Display result or error
```

#### Error Handling

**Timeout Error:**
```typescript
class TimeoutError extends RenderError {
  constructor(timeout: number) {
    super(`Component failed to render within ${timeout}ms`);
    this.code = 'TIMEOUT';
  }
}
```

**Render Error:**
```typescript
class RenderError extends Error {
  constructor(message: string) {
    super(message);
    this.name = 'RenderError';
    this.code = 'RENDER_ERROR';
  }
}
```

**Error States:**
- Loading timeout (>5000ms)
- Sanitization failure
- JavaScript execution error
- Invalid HTML/CSS

#### Performance

- **Timeout:** 5000ms default (configurable)
- **Lazy loading:** Components render only when visible
- **Isolation:** Each component in separate iframe
- **Cleanup:** Iframes removed when modal closes

---

### 2.8 Theme System

**Feature ID:** `FEAT-008`
**Status:** ✅ Implemented

#### Description
Light/dark theme support with system preference detection and persistence.

#### Implementation

**Theme Types:**
```typescript
type Theme = 'light' | 'dark' | 'auto';
```

**Theme Detection:**
```typescript
function getSystemTheme(): 'light' | 'dark' {
  return window.matchMedia('(prefers-color-scheme: dark)').matches
    ? 'dark'
    : 'light';
}
```

**Theme Application:**
```typescript
function applyTheme(theme: 'light' | 'dark'): void {
  const root = document.documentElement;
  if (theme === 'dark') {
    root.classList.add('dark');
  } else {
    root.classList.remove('dark');
  }
}
```

#### Features

**Toggle Behavior:**
- Light → Dark → Light (cycles)
- Auto mode follows system preference
- Immediate visual update
- No page reload required

**Persistence:**
- Saved to localStorage: `ui-storage`
- Restored on page load
- Survives browser restart

**System Preference:**
- Listens to `prefers-color-scheme` media query
- Auto-updates when system theme changes
- Respects user's OS/browser settings

**CSS Variables:**
- Tailwind dark mode utilities
- Custom CSS variables for colors
- Smooth transitions between themes

---

### 2.9 State Persistence

**Feature ID:** `FEAT-009`
**Status:** ✅ Implemented

#### Description
Persist user preferences and state to browser localStorage using Zustand middleware.

#### Persisted State

**Gallery Store:**
```typescript
{
  filters: FilterState,        // Selected categories and tags
  searchQuery: string,          // Current search text
  itemsPerPage: number,         // Pagination preference
  sortField: SortField,         // Sort column
  sortOrder: SortOrder          // Sort direction
}
```

**UI Store:**
```typescript
{
  theme: Theme,                 // Light/dark/auto
  sidebarOpen: boolean,         // Sidebar visibility
  gridColumns: number,          // Grid column count
  compactMode: boolean,         // Compact card mode
  showThumbnails: boolean,      // Show/hide thumbnails
  animationsEnabled: boolean    // Enable/disable animations
}
```

#### Storage Keys

- `gallery-storage` - Gallery preferences
- `ui-storage` - UI preferences

#### Implementation

```typescript
persist(
  (set, get) => ({ /* store implementation */ }),
  {
    name: 'gallery-storage',
    partialize: (state) => ({
      // Select only serializable state
      filters: state.filters,
      searchQuery: state.searchQuery,
      itemsPerPage: state.itemsPerPage,
      sortField: state.sortField,
      sortOrder: state.sortOrder
    })
  }
)
```

#### Behavior

- **Auto-save:** Writes to localStorage on state changes
- **Auto-restore:** Reads from localStorage on initialization
- **Selective:** Only important state is persisted
- **Versioned:** Can migrate between versions
- **Fallback:** Gracefully handles missing/corrupted data

---

### 2.10 Loading States

**Feature ID:** `FEAT-010`
**Status:** ✅ Implemented

#### Description
Visual feedback during asynchronous operations.

#### Loading Indicators

**1. Gallery Loading**
```tsx
<LoadingSpinner size="lg" text="Loading components..." />
```
- Displayed on initial component load
- Centered in viewport
- Spinner animation
- Descriptive text

**2. Component Rendering**
```tsx
<div className="component-renderer__loading">
  <div className="component-renderer__spinner" />
  <div className="component-renderer__loading-text">
    Loading component...
  </div>
</div>
```
- Shown while iframe loads
- Overlay on preview area
- Disappears when render completes

**3. Skeleton Loading** (Future)
- Placeholder cards while loading
- Mimics card structure
- Shimmer animation effect

#### Implementation

```typescript
// LoadingSpinner component
interface LoadingSpinnerProps {
  size?: 'sm' | 'md' | 'lg';
  text?: string;
}

export function LoadingSpinner({
  size = 'md',
  text
}: LoadingSpinnerProps) {
  return (
    <div className={`loading-spinner loading-spinner--${size}`}>
      <div className="spinner" />
      {text && <p className="loading-text">{text}</p>}
    </div>
  );
}
```

---

### 2.11 Error Handling

**Feature ID:** `FEAT-011`
**Status:** ✅ Implemented

#### Description
Comprehensive error handling with fallback UI and error boundaries.

#### Error Types

**1. Render Errors**
```typescript
class RenderError extends Error {
  code: string;
  details?: unknown;

  constructor(message: string) {
    super(message);
    this.name = 'RenderError';
    this.code = 'RENDER_ERROR';
  }

  static fromHTMLError(html: string, error: Error): RenderError {
    const err = new RenderError(`Invalid HTML: ${error.message}`);
    err.details = { html, originalError: error };
    return err;
  }
}
```

**2. Timeout Errors**
```typescript
class TimeoutError extends RenderError {
  constructor(timeout: number) {
    super(`Component failed to render within ${timeout}ms`);
    this.code = 'TIMEOUT';
    this.details = { timeout };
  }
}
```

**3. Validation Errors**
```typescript
interface ValidationError {
  field: string;
  message: string;
  code: string;
}
```

#### Error Boundaries

**RendererErrorBoundary:**
```tsx
<RendererErrorBoundary
  onError={handleError}
  fallback={<ErrorMessage />}
>
  <ComponentRenderer {...props} />
</RendererErrorBoundary>
```

**App-Level ErrorBoundary:**
```tsx
<ErrorBoundary>
  <AppContent />
</ErrorBoundary>
```

#### Error UI

**EmptyState Component:**
```tsx
<EmptyState
  title="Error Loading Components"
  description={errorMessage}
  action={{
    label: 'Try Again',
    onClick: retryHandler
  }}
/>
```

**Error Display:**
- Icon: ⚠️ warning symbol
- Title: Clear error message
- Description: Technical details
- Action: Retry or dismiss button

---

## 3. Detailed Feature Specifications

### 3.1 Component Card

**Visual Structure:**
```
┌─────────────────────────────┐
│  [Thumbnail - 300x200]      │  ← SVG placeholder
├─────────────────────────────┤
│  Component Name             │  ← h3, bold, truncated
│  Short description...       │  ← p, 2 lines max
│                             │
│  By: Author Name            │  ← Small text
│  [Category Badge]           │  ← Colored pill
│  tag1 · tag2 · tag3        │  ← Dot-separated
│  📅 2024-01-15              │  ← ISO date
└─────────────────────────────┘
    ↑                     ↑
   Hover: lift          Click: modal
```

**Interactions:**
- **Hover:** Card elevates with shadow
- **Click:** Opens detail modal
- **Keyboard:** Tab to focus, Enter to activate
- **Touch:** Tap to activate (mobile)

**Responsive:**
- Desktop: 3 columns, ~350px wide
- Tablet: 2 columns
- Mobile: 1 column, full width

---

### 3.2 Search Input Component

**Implementation:**
```tsx
export function SearchInput(): JSX.Element {
  const [localValue, setLocalValue] = useState('');
  const setSearchQuery = useGalleryStore(state => state.setSearchQuery);

  useEffect(() => {
    const timeoutId = setTimeout(() => {
      setSearchQuery(localValue);
    }, 300); // Debounce delay

    return () => clearTimeout(timeoutId);
  }, [localValue, setSearchQuery]);

  return (
    <Input
      value={localValue}
      onChange={e => setLocalValue(e.target.value)}
      placeholder="Search components..."
      icon={<SearchIcon />}
    />
  );
}
```

**Features:**
- Debounced input (300ms)
- Clear button (X icon)
- Search icon indicator
- Placeholder text
- Accessible (aria-label)

---

### 3.3 Filter Bar Component

**State Management:**
```typescript
interface FilterState {
  categories: ComponentCategory[];  // Selected categories
  tags: string[];                   // Selected tags
  author?: string;                  // Optional author filter
  dateFrom?: string;                // Optional start date
  dateTo?: string;                  // Optional end date
}
```

**Category Toggle:**
```typescript
function handleCategoryToggle(category: ComponentCategory) {
  const newCategories = filters.categories.includes(category)
    ? filters.categories.filter(c => c !== category)
    : [...filters.categories, category];
  setFilters({ categories: newCategories });
}
```

**Tag Toggle:**
```typescript
function handleTagToggle(tag: string) {
  const newTags = filters.tags.includes(tag)
    ? filters.tags.filter(t => t !== tag)
    : [...filters.tags, tag];
  setFilters({ tags: newTags });
}
```

---

### 3.4 Code Viewer Component

**Implementation:**
```tsx
export function CodeViewer({
  code,
  language
}: CodeViewerProps): JSX.Element {
  const highlightedCode = useMemo(() => {
    return Prism.highlight(
      code,
      Prism.languages[language],
      language
    );
  }, [code, language]);

  return (
    <pre className={`language-${language}`}>
      <code dangerouslySetInnerHTML={{ __html: highlightedCode }} />
    </pre>
  );
}
```

**Languages Supported:**
- `html` - HTML markup
- `css` - CSS styles
- `javascript` - JavaScript code

**Features:**
- Syntax highlighting (Prism.js)
- Line numbers (optional)
- Copy button (optional)
- Scrollable for long code
- Monospace font
- Dark/light theme support

---

## 4. Data Structures

### 4.1 ComponentMetadata

**Type Definition:**
```typescript
interface ComponentMetadata {
  id: string;              // UUID v4
  name: string;            // 1-100 chars
  description: string;     // 1-500 chars
  author: string;          // 1-100 chars
  category: ComponentCategory;
  tags: string[];          // Min 1 tag
  createdAt: string;       // ISO 8601 datetime
  updatedAt?: string;      // ISO 8601 datetime (optional)
  thumbnail: string;       // URL or data URI
  preview?: string;        // Optional preview URL
  html: string;            // Component HTML (min 1 char)
  css: string;             // Component CSS (min 1 char)
  javascript?: string;     // Optional JavaScript
  metadata?: Record<string, unknown>; // Optional extra data
}
```

**Validation:**
```typescript
const ComponentMetadataSchema = z.object({
  id: z.string().uuid(),
  name: z.string().min(1).max(100),
  description: z.string().min(1).max(500),
  author: z.string().min(1).max(100),
  html: z.string().min(1),
  css: z.string().min(1),
  javascript: z.string().optional(),
  tags: z.array(z.string()).min(1),
  category: ComponentCategorySchema,
  thumbnail: z.string().url().or(z.string().startsWith('data:image/')),
  preview: z.string().optional(),
  createdAt: z.string().datetime(),
  updatedAt: z.string().datetime().optional(),
  metadata: z.record(z.string(), z.unknown()).optional()
});
```

### 4.2 ComponentCategory

**Enum:**
```typescript
type ComponentCategory =
  | 'button'
  | 'form'
  | 'card'
  | 'layout'
  | 'animation'
  | 'navigation'
  | 'modal'
  | 'table'
  | 'list'
  | 'other';
```

### 4.3 GalleryItem

**Simplified View:**
```typescript
interface GalleryItem {
  id: string;
  name: string;
  description: string;
  author: string;
  thumbnail: string;
  category: ComponentCategory;
  tags: string[];
  createdAt: string;
  previewUrl?: string;
}
```

**Transformation:**
```typescript
function toGalleryItem(metadata: ComponentMetadata): GalleryItem {
  return {
    id: metadata.id,
    name: metadata.name,
    description: metadata.description,
    author: metadata.author,
    thumbnail: metadata.thumbnail,
    category: metadata.category,
    tags: metadata.tags,
    createdAt: metadata.createdAt,
    previewUrl: metadata.preview
  };
}
```

### 4.4 RenderableComponent

**Rendering Data:**
```typescript
interface RenderableComponent {
  id: string;
  html: string;
  css: string;
  javascript?: string;
  sandboxFlags: string[];  // Default: ['allow-scripts', 'allow-same-origin']
  timeout: number;         // Default: 5000ms
}
```

---

## 5. State Management

### 5.1 Gallery Store

**Store Structure:**
```typescript
interface GalleryStore {
  // Data
  components: ComponentMetadata[];

  // Filters
  filters: FilterState;
  searchQuery: string;

  // Pagination
  currentPage: number;
  itemsPerPage: number;
  totalCount: number;

  // Sorting
  sortField: SortField;
  sortOrder: SortOrder;

  // UI State
  isLoading: boolean;
  error: string | undefined;

  // Actions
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
}
```

**Selectors:**
```typescript
// Filtered components based on search and filters
export const selectFilteredComponents = (state: GalleryStore): ComponentMetadata[];

// Paginated subset of filtered components
export const selectPaginatedComponents = (state: GalleryStore): ComponentMetadata[];

// Total number of pages
export const selectTotalPages = (state: GalleryStore): number;

// All unique tags across all components
export const selectAllTags = (state: GalleryStore): string[];

// All unique categories across all components
export const selectAllCategories = (state: GalleryStore): ComponentCategory[];
```

### 5.2 Detail Store

**Store Structure:**
```typescript
interface DetailStore {
  // Modal State
  isOpen: boolean;
  selectedComponentId: string | null;

  // Tab State
  activeTab: DetailModalTab;
  isFullscreen: boolean;

  // Rendering State
  isLoading: boolean;
  renderError: string | undefined;

  // Actions
  openModal: (componentId: string, tab?: DetailModalTab) => void;
  closeModal: () => void;
  setActiveTab: (tab: DetailModalTab) => void;
  toggleFullscreen: () => void;
  setLoading: (isLoading: boolean) => void;
  setRenderError: (error: string | undefined) => void;
  reset: () => void;
}
```

**Tab Types:**
```typescript
type DetailModalTab = 'preview' | 'html' | 'css' | 'js' | 'info';
```

### 5.3 UI Store

**Store Structure:**
```typescript
interface UIStore {
  // Theme
  theme: Theme;

  // Layout
  isMobile: boolean;
  sidebarOpen: boolean;
  gridColumns: number;

  // Display Options
  compactMode: boolean;
  showThumbnails: boolean;
  animationsEnabled: boolean;

  // Actions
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
```

**Auto-detection:**
```typescript
// Mobile detection
window.addEventListener('resize', () => {
  const isMobile = window.innerWidth < 768;
  useUIStore.getState().setIsMobile(isMobile);
});

// System theme detection
const mediaQuery = window.matchMedia('(prefers-color-scheme: dark)');
mediaQuery.addEventListener('change', (e) => {
  if (useUIStore.getState().theme === 'auto') {
    applyTheme(e.matches ? 'dark' : 'light');
  }
});
```

---

## 6. API & Module Reference

### 6.1 ComponentsLoader

**Purpose:** Load and manage component metadata

**Methods:**

```typescript
class ComponentsLoaderClass {
  // Load all components
  async loadComponents(): Promise<ComponentMetadata[]>;

  // Get component by ID
  getComponentById(id: string): ComponentMetadata | null;

  // Filter components
  filterComponents(filters: FilterCriteria): ComponentMetadata[];

  // Search components
  searchComponents(query: string): ComponentMetadata[];

  // Get by tag
  getComponentsByTag(tag: string): ComponentMetadata[];

  // Get by category
  getComponentsByCategory(category: string): ComponentMetadata[];

  // Get by author
  getComponentsByAuthor(author: string): ComponentMetadata[];

  // Paginate
  paginateComponents(
    components: ComponentMetadata[],
    page: number,
    pageSize: number
  ): PaginatedResult<ComponentMetadata>;

  // Sort
  sortComponents(
    components: ComponentMetadata[],
    sortBy: keyof ComponentMetadata,
    order: 'asc' | 'desc'
  ): ComponentMetadata[];

  // Utilities
  getAllTags(): string[];
  getAllCategories(): string[];
  getAllAuthors(): string[];
  getTotalCount(): number;
  clearCache(): void;
}

export const ComponentsLoader = new ComponentsLoaderClass();
```

### 6.2 Sanitizer Module

**Purpose:** Sanitize HTML and CSS for safe rendering

**Functions:**

```typescript
// Sanitize HTML using DOMPurify
export function sanitizeHTML(html: string): string;

// Sanitize CSS (remove dangerous patterns)
export function sanitizeCSS(css: string): string;

// Validate HTML structure
export function validateHTML(html: string): ValidationResult;

// Validate CSS syntax
export function validateCSS(css: string): ValidationResult;
```

**DOMPurify Config:**
```typescript
const SANITIZE_CONFIG = {
  ALLOWED_TAGS: ['div', 'span', 'p', 'a', 'button', 'input', ...],
  ALLOWED_ATTR: ['class', 'id', 'href', 'type', 'placeholder', ...],
  FORBID_TAGS: ['script', 'iframe', 'object', 'embed'],
  FORBID_ATTR: ['onclick', 'onerror', 'onload'],
  ALLOW_DATA_ATTR: false,
  SAFE_FOR_TEMPLATES: true
};
```

### 6.3 Code Formatter

**Purpose:** Format and highlight code

**Functions:**

```typescript
// Format HTML with indentation
export function formatHTML(html: string): string;

// Format CSS with indentation
export function formatCSS(css: string): string;

// Format JavaScript
export function formatJavaScript(js: string): string;

// Highlight code with Prism
export function highlightCode(code: string, language: string): string;
```

### 6.4 Validation Module

**Purpose:** Validate component data

**Functions:**

```typescript
// Validate component metadata
export function validateComponentMetadata(
  data: unknown
): ComponentValidationResult;

// Validate renderable component
export function validateRenderableComponent(
  data: unknown
): ComponentValidationResult;

// Validate filter state
export function validateFilterState(
  data: unknown
): ComponentValidationResult;
```

---

## 7. Security Features

### 7.1 HTML Sanitization

**Library:** DOMPurify 3.0.8

**Configuration:**
```typescript
const config = {
  ALLOWED_TAGS: [...whitelist],
  FORBID_TAGS: ['script', 'iframe', 'object', 'embed'],
  FORBID_ATTR: ['onclick', 'onerror', 'onload'],
  ALLOW_DATA_ATTR: false
};
```

**Process:**
1. Parse HTML string
2. Remove dangerous tags
3. Remove dangerous attributes
4. Remove event handlers
5. Remove data URIs (except images)
6. Return sanitized HTML

### 7.2 CSS Sanitization

**Custom Sanitizer:**
```typescript
export function sanitizeCSS(css: string): string {
  // Remove @import statements
  css = css.replace(/@import\s+/gi, '');

  // Remove url() with external URLs
  css = css.replace(/url\(['"]?(?!data:)[^)]+['"]?\)/gi, '');

  // Remove expression()
  css = css.replace(/expression\s*\(/gi, '');

  return css;
}
```

**Removed Patterns:**
- `@import` - Prevents loading external stylesheets
- `url(http://...)` - Prevents external resource loading
- `expression(...)` - IE-specific JavaScript execution
- `behavior:` - IE-specific behaviors

### 7.3 Iframe Sandboxing

**Sandbox Attributes:**
```html
<iframe sandbox="allow-scripts allow-same-origin">
```

**Restrictions:**
- No top-level navigation
- No form submission to external sites
- No pointer lock
- No popups
- Scripts run in unique origin

**Allowed:**
- JavaScript execution (allow-scripts)
- Same-origin access (allow-same-origin)

### 7.4 Content Security Policy

**Production CSP:**
```typescript
{
  enableCSP: true,
  allowedScriptSources: ["'self'", "'unsafe-inline'"],
  allowedStyleSources: ["'self'", "'unsafe-inline'"],
  maxHTMLSize: 1048576,    // 1MB
  maxCSSSize: 524288,      // 512KB
  maxJavaScriptSize: 524288 // 512KB
}
```

**Development CSP:**
```typescript
{
  enableCSP: false,
  allowedScriptSources: ["'self'", "'unsafe-inline'", "'unsafe-eval'"],
  allowedStyleSources: ["'self'", "'unsafe-inline'"]
}
```

### 7.5 Size Limits

**Maximum Sizes:**
```typescript
const MAX_HTML_SIZE = 1048576;      // 1MB
const MAX_CSS_SIZE = 524288;        // 512KB
const MAX_JAVASCRIPT_SIZE = 524288; // 512KB
const MAX_COMPONENT_SIZE = 2097152; // 2MB total
```

**Validation:**
```typescript
function validateSize(content: string, maxSize: number): boolean {
  const size = new Blob([content]).size;
  return size <= maxSize;
}
```

---

## 8. Performance Optimizations

### 8.1 Code Splitting

**Route-based:**
- Main bundle: App shell, routing, state
- Component bundle: UI components
- Vendor bundle: React, libraries

**Component-level:**
```typescript
const DetailModal = lazy(() => import('./DetailModal'));
const CodeViewer = lazy(() => import('./CodeViewer'));
```

### 8.2 Memoization

**Component Memoization:**
```typescript
export const GalleryCard = memo(function GalleryCard(props) {
  // Component implementation
}, arePropsEqual);
```

**Value Memoization:**
```typescript
const filteredComponents = useMemo(() => {
  return selectFilteredComponents(galleryState);
}, [galleryState.components, galleryState.filters, galleryState.searchQuery]);
```

**Callback Memoization:**
```typescript
const handleCardClick = useCallback((id: string) => {
  openModal(id);
}, [openModal]);
```

### 8.3 Debouncing

**Search Input:**
```typescript
const SEARCH_DEBOUNCE_MS = 300;

useEffect(() => {
  const timeoutId = setTimeout(() => {
    setSearchQuery(localValue);
  }, SEARCH_DEBOUNCE_MS);

  return () => clearTimeout(timeoutId);
}, [localValue]);
```

**Scroll Events:**
```typescript
const SCROLL_THROTTLE_MS = 100;

const handleScroll = throttle(() => {
  // Scroll handling
}, SCROLL_THROTTLE_MS);
```

### 8.4 Virtual Scrolling

**Configuration:**
```typescript
{
  enableVirtualization: true,  // Production
  lazyLoadImages: true,        // Production
  cacheEnabled: true,
  cacheTTL: 300000            // 5 minutes
}
```

**Implementation:** (Planned)
- Render only visible items
- 10-item buffer above/below viewport
- Recycle DOM nodes
- Smooth scrolling

### 8.5 Image Optimization

**Lazy Loading:**
```html
<img loading="lazy" src={thumbnail} alt={name} />
```

**Placeholder:**
```typescript
const THUMBNAIL_PLACEHOLDER = 'data:image/svg+xml,...';
```

### 8.6 Bundle Optimization

**Vite Config:**
```typescript
{
  build: {
    minify: 'terser',
    sourcemap: false,
    rollupOptions: {
      output: {
        manualChunks: {
          'react-vendor': ['react', 'react-dom'],
          'ui-vendor': ['zustand', 'prismjs']
        }
      }
    }
  }
}
```

**Tree Shaking:**
- ES modules for all code
- Named imports from libraries
- Unused code eliminated

### 8.7 Caching

**Browser Caching:**
```typescript
{
  cacheEnabled: true,
  cacheTTL: 300000  // 5 minutes
}
```

**Service Worker:** (Planned)
- Cache static assets
- Offline support
- Background sync

---

## Appendix A: Configuration Reference

### Development Config
```typescript
{
  version: '1.0.0',
  environment: 'development',
  render: {
    timeout: 10000,
    enableJavaScript: true,
    enableStyleIsolation: true
  },
  pagination: {
    itemsPerPage: 12,
    showPageNumbers: true,
    showQuickJump: true
  },
  performance: {
    enableVirtualization: false,
    lazyLoadImages: false,
    debounceSearchMs: 300,
    cacheEnabled: true
  },
  security: {
    enableCSP: false,
    sanitizeHTML: false
  },
  features: {
    enableDebugMode: true,
    enableExperimentalFeatures: true
  }
}
```

### Production Config
```typescript
{
  version: '1.0.0',
  environment: 'production',
  render: {
    timeout: 5000,
    enableJavaScript: true,
    enableStyleIsolation: true
  },
  pagination: {
    itemsPerPage: 12,
    showPageNumbers: true,
    showQuickJump: false
  },
  performance: {
    enableVirtualization: true,
    lazyLoadImages: true,
    debounceSearchMs: 300,
    cacheEnabled: true
  },
  security: {
    enableCSP: true,
    sanitizeHTML: true
  },
  features: {
    enableDebugMode: false,
    enableExperimentalFeatures: false
  }
}
```

---

**End of Feature Specification**

For user-facing documentation, see `USER_GUIDE.md`
For development setup, see `SETUP_GUIDE.md`
