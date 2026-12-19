# Implementation Specification: UI Component Gallery Demo

**Module Version**: 1.0.0
**Status**: ACTIVE
**Last Updated**: 2025-11-21
**Implementation Team**: Frontend Engineers
**Related Contract**: `CONTRACT_SPECIFICATION.md`

---

## Table of Contents

1. [Architecture Overview](#architecture-overview)
2. [System Design](#system-design)
3. [Technology Stack](#technology-stack)
4. [Folder Structure & Module Organization](#folder-structure--module-organization)
5. [Module Specifications](#module-specifications)
6. [Data Flow & State Management](#data-flow--state-management)
7. [Implementation Details](#implementation-details)
8. [Security Implementation](#security-implementation)
9. [Output Files (Single Source of Truth)](#output-files-single-source-of-truth)
10. [Test Plan](#test-plan)
11. [Development & Deployment Guide](#development--deployment-guide)

---

## Architecture Overview

### System Architecture Diagram

```
┌──────────────────────────────────────────────────────────────────┐
│                    Browser / DOM Tree                            │
├──────────────────────────────────────────────────────────────────┤
│                                                                  │
│  ┌────────────────────────────────────────────────────────────┐ │
│  │                    React Application                       │ │
│  │                    (Main Component Tree)                   │ │
│  ├────────────────────────────────────────────────────────────┤ │
│  │                                                            │ │
│  │  ┌──────────────────────────────────────────────────────┐ │ │
│  │  │              App Root (App.tsx)                      │ │ │
│  │  │              ├─ StateProvider                        │ │ │
│  │  │              ├─ GalleryContainer                     │ │ │
│  │  │              └─ DetailModal                          │ │ │
│  │  └──────────────────────────────────────────────────────┘ │ │
│  │                         ▲                                  │ │
│  │                         │                                  │ │
│  │         ┌───────────────┴────────────────┐               │ │
│  │         ▼                                 ▼               │ │
│  │  ┌────────────────────┐        ┌──────────────────────┐  │ │
│  │  │ GalleryContainer   │        │  DetailModal         │  │ │
│  │  ├────────────────────┤        ├──────────────────────┤  │ │
│  │  │ ├─ GalleryGrid     │        │ ├─ DetailView       │  │ │
│  │  │ │  ├─ GalleryCard  │        │ │  ├─ Preview       │  │ │
│  │  │ │  └─ GalleryCard  │        │ │  ├─ CodeViewer    │  │ │
│  │  │ ├─ FilterBar       │        │ │  └─ MetadataPanel │  │ │
│  │  │ └─ SearchInput     │        │ └─ CloseButton      │  │ │
│  │  └────────────────────┘        └──────────────────────┘  │ │
│  │                                                            │ │
│  └────────────────────────────────────────────────────────────┘ │
│                                                                  │
│  ┌────────────────────────────────────────────────────────────┐ │
│  │         State Management Layer (Zustand Store)            │ │
│  │  ├─ useGalleryStore (components, filters, selection)     │ │
│  │  ├─ useDetailStore (modal state, selected component)     │ │
│  │  └─ useUIStore (theme, preferences)                      │ │
│  └────────────────────────────────────────────────────────────┘ │
│                                                                  │
│  ┌────────────────────────────────────────────────────────────┐ │
│  │         Services Layer                                    │ │
│  │  ├─ ComponentsLoader (load/search/validate components)  │ │
│  │  ├─ Utils (sanitize, format code, extract scripts)     │ │
│  │  └─ Config (application configuration)                 │ │
│  └────────────────────────────────────────────────────────────┘ │
│                                                                  │
└──────────────────────────────────────────────────────────────────┘

┌──────────────────────────────────────────────────────────────────┐
│                  Sandboxed iframe (Per Component)                │
├──────────────────────────────────────────────────────────────────┤
│                                                                  │
│  ┌────────────────────────────────────────────────────────────┐ │
│  │         ComponentRenderer (iframe.contentDocument)         │ │
│  │  ├─ Injected HTML (user component)                        │ │
│  │  ├─ Scoped CSS (style tag)                                │ │
│  │  ├─ JavaScript (worker-based or direct execution)         │ │
│  │  └─ DOM APIs (limited subset)                             │ │
│  │  RESTRICTIONS:                                             │ │
│  │  └─ No window.parent access                               │ │
│  │  └─ No localStorage/cookies                               │ │
│  │  └─ Limited to 5s execution time                          │ │
│  └────────────────────────────────────────────────────────────┘ │
│                                                                  │
└──────────────────────────────────────────────────────────────────┘

┌──────────────────────────────────────────────────────────────────┐
│                   Data Sources                                   │
├──────────────────────────────────────────────────────────────────┤
│                                                                  │
│  Phase 1 (Current):                                            │
│  ├─ Mock Data (src/mocks/mock_components.ts)                 │
│  └─ localStorage (optional caching)                           │
│                                                                  │
│  Phase 2 (Future):                                             │
│  └─ Backend API (REST/GraphQL)                               │
│                                                                  │
└──────────────────────────────────────────────────────────────────┘
```

---

## System Design

### Key Design Decisions

#### 1. iframe-Based Component Isolation

**Decision**: Render components in sandboxed iframes

**Rationale**:
- Complete JavaScript isolation from main app
- CSS scoping prevents style conflicts
- Prevents access to parent DOM and sensitive APIs
- Allows safe execution of untrusted code

**Trade-offs**:
- ✓ Maximum security
- ✓ Style isolation
- ✗ Slightly slower rendering
- ✗ Limited cross-iframe communication

**Implementation**:
```typescript
<iframe
  sandbox="allow-scripts allow-forms allow-modals allow-popups"
  srcDoc={generateSandboxContent(html, css, javascript)}
  style={{ border: 'none', width: '100%', height: '100%' }}
/>
```

#### 2. Zustand for State Management

**Decision**: Use Zustand instead of Context API

**Rationale**:
- Minimal boilerplate vs Context API
- Better performance (fine-grained subscriptions)
- Easier to test and debug
- Smaller bundle size (~2KB)

**Store Structure**:
```typescript
useGalleryStore: {
  components, selectedComponentId, filters, loading, error,
  setComponents, setSelectedComponent, setFilters, getFilteredComponents
}
useDetailStore: {
  isOpen, selectedComponent, setOpen, setSelectedComponent
}
```

#### 3. Mock Data Strategy

**Decision**: In-memory mock data with optional localStorage persistence

**Rationale**:
- No backend dependency in Phase 1
- Instant load times
- Easy to switch to API in Phase 2

**Data Source Hierarchy**:
1. Check localStorage cache
2. If empty, load from mock_components.ts
3. Validate schema
4. Cache in memory and localStorage

#### 4. Component Rendering Architecture

**Decision**: Inject HTML/CSS directly into iframe.contentDocument with optional Web Worker for JavaScript

**Flow**:
```
User Component Code
  ├─ HTML → Parse and inject to iframe.contentDocument.body
  ├─ CSS → Wrap with <style> tag, inject to iframe.contentDocument.head
  └─ JavaScript → Execute in iframe context (with 5s timeout)
         ├─ If script error → Show error UI
         ├─ If timeout → Abort execution
         └─ If success → Render normally
```

#### 5. Error Handling Strategy

**Approach**: Try-catch at component level, fallback UI for each failure mode

**Boundaries**:
- Gallery card render error → Show placeholder
- Modal load error → Show error message
- Component code error → Show code viewer instead of preview

---

## Technology Stack

### Core Dependencies

| Layer | Technology | Version | Purpose |
|-------|-----------|---------|---------|
| **Framework** | React | ^18.0.0 | UI framework |
| **Language** | TypeScript | ^5.0.0 | Type safety |
| **State** | Zustand | ^4.0.0 | State management |
| **Build** | Vite | ^5.0.0 | Development/production build |
| **Styling** | Tailwind CSS | ^3.0.0 | Utility-first CSS |
| **Code Highlight** | Prism.js | ^1.29.0 | Syntax highlighting |
| **HTML Sanitize** | DOMPurify | ^3.0.0 | XSS prevention |

### DevDependencies

| Tool | Version | Purpose |
|------|---------|---------|
| @testing-library/react | ^14.0.0 | Component testing |
| @testing-library/jest-dom | ^6.0.0 | DOM assertions |
| Vitest | ^1.0.0 | Unit testing framework |
| ESLint | ^8.0.0 | Code linting |
| Prettier | ^3.0.0 | Code formatting |
| TypeScript ESLint | ^6.0.0 | TS linting rules |

### Browser Support

- Chrome 90+
- Firefox 88+
- Safari 14+
- Edge 90+
- ES2020+ target

---

## Folder Structure & Module Organization

### Complete Directory Structure

```
gall_project/
├── src/
│   ├── components/
│   │   ├── ui/
│   │   │   ├── Button.tsx
│   │   │   ├── Modal.tsx
│   │   │   ├── Input.tsx
│   │   │   ├── Grid.tsx
│   │   │   ├── Container.tsx
│   │   │   ├── Tabs.tsx
│   │   │   └── styles/
│   │   │       └── ui.css
│   │   │
│   │   ├── gallery/
│   │   │   ├── GalleryContainer.tsx
│   │   │   ├── GalleryGrid.tsx
│   │   │   ├── GalleryCard.tsx
│   │   │   ├── FilterBar.tsx
│   │   │   ├── SearchInput.tsx
│   │   │   └── gallery.css
│   │   │
│   │   ├── detail-modal/
│   │   │   ├── DetailModal.tsx
│   │   │   ├── DetailView.tsx
│   │   │   ├── CodeViewer.tsx
│   │   │   ├── MetadataPanel.tsx
│   │   │   ├── ComponentPreview.tsx
│   │   │   └── detail-modal.css
│   │   │
│   │   ├── component-renderer/
│   │   │   ├── ComponentRenderer.tsx
│   │   │   ├── SandboxFrame.tsx
│   │   │   ├── RendererErrorBoundary.tsx
│   │   │   └── renderer.css
│   │   │
│   │   └── common/
│   │       ├── ErrorFallback.tsx
│   │       ├── LoadingSpinner.tsx
│   │       └── EmptyState.tsx
│   │
│   ├── hooks/
│   │   ├── useGalleryStore.ts
│   │   ├── useDetailStore.ts
│   │   ├── useUIStore.ts
│   │   ├── useComponentRenderer.ts
│   │   └── useSearch.ts
│   │
│   ├── modules/
│   │   ├── components-loader.ts
│   │   ├── component-validator.ts
│   │   └── sandbox-manager.ts
│   │
│   ├── utils/
│   │   ├── sanitizer.ts
│   │   ├── code-formatter.ts
│   │   ├── script-extractor.ts
│   │   ├── id-generator.ts
│   │   └── debounce.ts
│   │
│   ├── types/
│   │   ├── component.ts
│   │   ├── app-state.ts
│   │   ├── errors.ts
│   │   └── config.ts
│   │
│   ├── mocks/
│   │   ├── mock-components.ts
│   │   ├── mock-data.ts
│   │   └── mock-errors.ts
│   │
│   ├── config/
│   │   ├── app-config.ts
│   │   └── constants.ts
│   │
│   ├── App.tsx
│   ├── App.css
│   ├── main.tsx
│   └── index.css
│
├── public/
│   ├── index.html
│   └── vite.svg
│
├── tests/
│   ├── unit/
│   │   ├── components-loader.test.ts
│   │   ├── sanitizer.test.ts
│   │   ├── component-validator.test.ts
│   │   └── debounce.test.ts
│   │
│   ├── integration/
│   │   ├── gallery-flow.test.tsx
│   │   ├── detail-modal.test.tsx
│   │   └── component-renderer.test.tsx
│   │
│   └── e2e/
│       └── gallery-workflow.test.ts
│
├── .github/
│   └── workflows/
│       ├── test.yml
│       ├── lint.yml
│       └── build.yml
│
├── .eslintrc.json
├── .prettierrc.json
├── tsconfig.json
├── vitest.config.ts
├── vite.config.ts
├── package.json
├── package-lock.json
├── .gitignore
├── README.md
├── CONTRACT_SPECIFICATION.md
└── IMPLEMENTATION_SPECIFICATION.md (this file)
```

---

## Module Specifications

### Module 1: UI Shell (ui/)

**Responsibility**: Reusable UI component library

**Components**:

#### Button.tsx
```typescript
interface ButtonProps {
  children: React.ReactNode;
  onClick?: () => void;
  variant?: 'primary' | 'secondary' | 'ghost';
  size?: 'sm' | 'md' | 'lg';
  disabled?: boolean;
  type?: 'button' | 'submit' | 'reset';
  className?: string;
}

export function Button({
  children, onClick, variant = 'primary', size = 'md',
  disabled = false, type = 'button', className = ''
}: ButtonProps): JSX.Element
```

**Styles**: Tailwind utility classes (no external CSS)

---

#### Modal.tsx
```typescript
interface ModalProps {
  isOpen: boolean;
  onClose: () => void;
  title?: string;
  children: React.ReactNode;
  size?: 'sm' | 'md' | 'lg';
  closeButton?: boolean;
}

export function Modal({
  isOpen, onClose, title, children, size = 'md', closeButton = true
}: ModalProps): JSX.Element | null
```

**Behavior**:
- Render as portal (outside main DOM)
- Keyboard trap (Tab navigation confined)
- Escape key closes modal
- Focus restoration on close
- Backdrop click closes modal

---

#### Other UI Components

- **Input.tsx**: Text input with label and validation
- **Grid.tsx**: Responsive grid layout helper
- **Container.tsx**: Max-width wrapper
- **Tabs.tsx**: Tab navigation component

---

### Module 2: Gallery (components/gallery/)

**Responsibility**: Display components in grid with filtering/search

**Components**:

#### GalleryContainer.tsx
```typescript
interface GalleryContainerProps {
  onComponentClick?: (component: ComponentDefinition) => void;
  onError?: (error: AppError) => void;
}

export function GalleryContainer(props: GalleryContainerProps): JSX.Element
```

**Behavior**:
- Load components on mount
- Manage gallery state (filters, selection)
- Render search, filters, and grid
- Handle error states

**Implementation**:
```typescript
useEffect(() => {
  const load = async () => {
    try {
      setLoading(true);
      const components = await loadComponents();
      setComponents(components);
    } catch (error) {
      handleError(error);
    } finally {
      setLoading(false);
    }
  };
  load();
}, []);
```

---

#### GalleryGrid.tsx
```typescript
interface GalleryGridProps {
  components: ComponentDefinition[];
  onComponentClick: (component: ComponentDefinition) => void;
  loading?: boolean;
}

export function GalleryGrid(props: GalleryGridProps): JSX.Element
```

**Behavior**:
- Responsive grid layout (1/2/3/4 columns)
- Render GalleryCard for each component
- Show loading state while components load
- Show empty state if no components

---

#### GalleryCard.tsx
```typescript
interface GalleryCardProps {
  component: ComponentDefinition;
  onClick: (component: ComponentDefinition) => void;
}

export function GalleryCard(props: GalleryCardProps): JSX.Element
```

**Render**:
- Thumbnail image (if available)
- Component name
- Author name
- Short description
- Tags
- Hover effect

---

#### FilterBar.tsx
```typescript
interface FilterBarProps {
  availableTags: string[];
  selectedTags: string[];
  onTagChange: (tags: string[]) => void;
}

export function FilterBar(props: FilterBarProps): JSX.Element
```

**Behavior**:
- Display available tags as checkbox buttons
- Support multi-select (AND logic)
- Update parent state on selection

---

#### SearchInput.tsx
```typescript
interface SearchInputProps {
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
  debounceMs?: number;
}

export function SearchInput(props: SearchInputProps): JSX.Element
```

**Behavior**:
- Debounced search input (300ms default)
- Trigger parent onChange after debounce
- Clear button to reset search

---

### Module 3: Component Renderer (components/component-renderer/)

**Responsibility**: Safely render HTML/CSS/JavaScript in iframe

**Components**:

#### ComponentRenderer.tsx
```typescript
interface ComponentRendererProps {
  html: string;
  css: string;
  javascript?: string;
  timeout?: number;
  onError?: (error: RenderError) => void;
  onLoad?: () => void;
}

export function ComponentRenderer(props: ComponentRendererProps): JSX.Element
```

**Algorithm**:
1. Sanitize HTML input using DOMPurify
2. Validate CSS syntax
3. Generate iframe sandbox content
4. Inject HTML/CSS into iframe.contentDocument
5. Execute JavaScript with 5s timeout
6. If error, show error fallback
7. If timeout, abort and show timeout message

**Implementation**:
```typescript
const generateSandboxContent = (html: string, css: string, javascript?: string) => {
  const sanitized = sanitizeHTML(html);
  const wrappedCSS = `<style>${css}</style>`;
  const scriptTag = javascript ? `<script>${javascript}<\/script>` : '';

  return `
    <!DOCTYPE html>
    <html>
      <head>
        <meta charset="UTF-8">
        ${wrappedCSS}
      </head>
      <body>
        ${sanitized}
        ${scriptTag}
      </body>
    </html>
  `;
};
```

**Error Handling**:
- HTML parse error → Show error message
- CSS validation error → Show error + code
- Script error → Show error + fallback UI
- Script timeout → Show timeout message

---

#### SandboxFrame.tsx
```typescript
interface SandboxFrameProps {
  html: string;
  css: string;
  javascript?: string;
  timeout?: number;
  onError?: (error: RenderError) => void;
  onLoad?: () => void;
}

export function SandboxFrame(props: SandboxFrameProps): JSX.Element
```

**Behavior**:
- Create iframe with sandbox attribute
- Set srcDoc with component content
- Monitor for errors/timeout
- Handle load event

**Sandbox Attributes**:
```typescript
const SANDBOX_PERMISSIONS = [
  'allow-scripts',      // Allow JavaScript
  'allow-forms',        // Allow form submission
  'allow-modals',       // Allow window.alert, etc.
  'allow-popups',       // Allow window.open
  // NOT included:
  // 'allow-same-origin'   // Prevent parent DOM access
  // 'allow-top-navigation' // Prevent navigation
].join(' ');
```

---

#### RendererErrorBoundary.tsx

**Responsibility**: Catch React rendering errors

**Behavior**:
- Catch rendering errors in ComponentRenderer
- Display error UI
- Log error for debugging

---

### Module 4: Detail Modal (components/detail-modal/)

**Responsibility**: Display component details with code viewer

**Components**:

#### DetailModal.tsx
```typescript
interface DetailModalProps {
  component: ComponentDefinition;
  isOpen: boolean;
  onClose: () => void;
}

export function DetailModal(props: DetailModalProps): JSX.Element | null
```

**Render**:
- Modal container with title
- Three tabs: Preview, HTML, CSS, JavaScript
- Metadata panel (author, tags, created date)
- Close button and keyboard support

---

#### DetailView.tsx

**Render**:
- ComponentPreview: Live rendering in iframe
- CodeViewer: Code display with highlighting
- MetadataPanel: Component metadata

---

#### CodeViewer.tsx
```typescript
interface CodeViewerProps {
  code: string;
  language: 'html' | 'css' | 'javascript';
  title?: string;
  copyable?: boolean;
}

export function CodeViewer(props: CodeViewerProps): JSX.Element
```

**Behavior**:
- Syntax highlighting via Prism.js
- Scrollable code container (max-height: 400px)
- Copy-to-clipboard button
- Line numbers
- Preserve formatting

**Implementation**:
```typescript
import Prism from 'prismjs';
import 'prismjs/themes/prism-tomorrow.css';
import 'prismjs/components/prism-markup';
import 'prismjs/components/prism-css';
import 'prismjs/components/prism-javascript';

const highlighted = Prism.highlight(
  code,
  Prism.languages[language],
  language
);
```

---

#### MetadataPanel.tsx
```typescript
interface MetadataPanelProps {
  component: ComponentDefinition;
}

export function MetadataPanel(props: MetadataPanelProps): JSX.Element
```

**Display**:
- Author name
- Created date (formatted)
- Version
- Category
- Tags as badge buttons
- License
- Dependencies (if present)

---

### Module 5: Components Loader (modules/components-loader.ts)

**Responsibility**: Load and manage component data

**Functions**:

```typescript
// Load all components
export async function loadComponents(): Promise<ComponentDefinition[]> {
  // 1. Check localStorage cache
  const cached = localStorage.getItem('components_cache');
  if (cached) {
    try {
      const components = JSON.parse(cached);
      if (validateComponents(components)) return components;
    } catch (e) {
      // Fall through to load fresh
    }
  }

  // 2. Load from mock data
  const components = MOCK_COMPONENTS;

  // 3. Validate schema
  const validated = components.filter(validateComponent);

  // 4. Cache in localStorage
  try {
    localStorage.setItem(
      'components_cache',
      JSON.stringify(validated),
      // 1 hour expiry
    );
  } catch (e) {
    // Silently fail if quota exceeded
  }

  return validated;
}

// Load single component by ID
export async function loadComponentById(
  id: string
): Promise<ComponentDefinition | null> {
  const components = await loadComponents();
  return components.find(c => c.id === id) || null;
}

// Search components
export function searchComponents(
  query: string,
  components: ComponentDefinition[]
): ComponentDefinition[] {
  const q = query.toLowerCase();
  return components.filter(c =>
    c.name.toLowerCase().includes(q) ||
    c.description.toLowerCase().includes(q) ||
    c.author.toLowerCase().includes(q)
  );
}

// Filter by tags (AND logic)
export function filterByTags(
  tags: string[],
  components: ComponentDefinition[]
): ComponentDefinition[] {
  if (tags.length === 0) return components;
  return components.filter(c =>
    tags.every(tag => c.tags?.includes(tag))
  );
}

// Validate component schema
export function validateComponent(
  data: unknown
): data is ComponentDefinition {
  if (!isObject(data)) return false;
  return (
    typeof data.id === 'string' &&
    typeof data.name === 'string' &&
    typeof data.description === 'string' &&
    typeof data.author === 'string' &&
    typeof data.html === 'string' &&
    typeof data.css === 'string' &&
    typeof data.createdAt === 'string'
  );
}
```

---

### Module 6: State Management (hooks/)

**Responsibility**: Global state using Zustand

**Stores**:

#### useGalleryStore
```typescript
interface GalleryStore {
  // State
  components: ComponentDefinition[];
  selectedComponentId: string | null;
  filters: { tags: string[]; search: string };
  loading: boolean;
  error: AppError | null;

  // Actions
  setComponents: (components: ComponentDefinition[]) => void;
  setSelectedComponent: (id: string | null) => void;
  setFilters: (filters: Partial<GalleryStore['filters']>) => void;
  setLoading: (loading: boolean) => void;
  setError: (error: AppError | null) => void;

  // Computed
  getFilteredComponents: () => ComponentDefinition[];
  getSelectedComponent: () => ComponentDefinition | null;
}

export const useGalleryStore = create<GalleryStore>((set, get) => ({
  components: [],
  selectedComponentId: null,
  filters: { tags: [], search: '' },
  loading: false,
  error: null,

  setComponents: (components) => set({ components }),
  setSelectedComponent: (id) => set({ selectedComponentId: id }),
  setFilters: (filters) => set(state => ({
    filters: { ...state.filters, ...filters }
  })),
  setLoading: (loading) => set({ loading }),
  setError: (error) => set({ error }),

  getFilteredComponents: () => {
    const state = get();
    let filtered = state.components;

    if (state.filters.search) {
      filtered = searchComponents(state.filters.search, filtered);
    }

    if (state.filters.tags.length > 0) {
      filtered = filterByTags(state.filters.tags, filtered);
    }

    return filtered;
  },

  getSelectedComponent: () => {
    const state = get();
    return state.components.find(c => c.id === state.selectedComponentId) || null;
  },
}));
```

#### useDetailStore
```typescript
interface DetailStore {
  isOpen: boolean;
  selectedComponent: ComponentDefinition | null;

  setOpen: (open: boolean) => void;
  setSelectedComponent: (component: ComponentDefinition | null) => void;
  toggleOpen: () => void;
}

export const useDetailStore = create<DetailStore>((set) => ({
  isOpen: false,
  selectedComponent: null,

  setOpen: (open) => set({ isOpen: open }),
  setSelectedComponent: (component) => set({ selectedComponent: component }),
  toggleOpen: () => set(state => ({ isOpen: !state.isOpen })),
}));
```

---

### Module 7: Utilities (utils/)

**Responsibility**: Helper functions

#### sanitizer.ts
```typescript
import DOMPurify from 'dompurify';

const SANITIZE_CONFIG = {
  ALLOWED_TAGS: [
    'p', 'br', 'span', 'div', 'section', 'article',
    'h1', 'h2', 'h3', 'h4', 'h5', 'h6',
    'ul', 'ol', 'li', 'dl', 'dt', 'dd',
    'button', 'input', 'form', 'label', 'textarea',
    'img', 'svg', 'canvas',
    'table', 'thead', 'tbody', 'tr', 'td', 'th',
  ],
  ALLOWED_ATTR: ['class', 'id', 'style', 'title', 'alt', 'src', 'type', 'placeholder'],
  KEEP_CONTENT: true,
};

export function sanitizeHTML(html: string): string {
  return DOMPurify.sanitize(html, SANITIZE_CONFIG);
}
```

#### code-formatter.ts
```typescript
export function formatCode(code: string, language: string): string {
  // Trim and ensure newlines
  return code.trim();
}

export function getLanguageLabel(lang: 'html' | 'css' | 'javascript'): string {
  return { html: 'HTML', css: 'CSS', javascript: 'JavaScript' }[lang];
}
```

#### script-extractor.ts
```typescript
export function extractScripts(html: string): string[] {
  const parser = new DOMParser();
  const doc = parser.parseFromString(html, 'text/html');
  const scripts = Array.from(doc.querySelectorAll('script'));
  return scripts.map(s => s.textContent || '');
}
```

#### id-generator.ts
```typescript
export function generateComponentId(): string {
  return 'comp_' + crypto.randomUUID();
}
```

#### debounce.ts
```typescript
export function debounce<T extends (...args: any[]) => any>(
  func: T,
  wait: number
): (...args: Parameters<T>) => void {
  let timeout: NodeJS.Timeout;

  return function executedFunction(...args: Parameters<T>) {
    const later = () => {
      clearTimeout(timeout);
      func(...args);
    };

    clearTimeout(timeout);
    timeout = setTimeout(later, wait);
  };
}
```

---

### Module 8: Types (types/)

**Responsibility**: TypeScript type definitions

#### component.ts
```typescript
export interface ComponentDefinition {
  id: string;
  name: string;
  description: string;
  author: string;
  html: string;
  css: string;
  createdAt: string;
  javascript?: string;
  thumbnail?: string;
  tags?: string[];
  version?: string;
  category?: string;
  license?: string;
  dependencies?: string[];
  metadata?: Record<string, any>;
}

export interface GalleryItem {
  id: string;
  name: string;
  description: string;
  author: string;
  thumbnail?: string;
  tags?: string[];
  category?: string;
}
```

#### app-state.ts
```typescript
export interface GalleryState {
  components: ComponentDefinition[];
  selectedComponentId: string | null;
  filters: {
    tags: string[];
    search: string;
  };
  loading: boolean;
  error: AppError | null;
}
```

#### errors.ts
```typescript
export type ErrorSeverity = 'info' | 'warning' | 'error' | 'critical';

export type ErrorCode =
  | 'ERR_COMPONENT_LOAD_FAILED'
  | 'ERR_COMPONENT_RENDER_FAILED'
  | 'ERR_INVALID_COMPONENT_SCHEMA'
  | 'ERR_SANITIZATION_FAILED'
  | 'ERR_MODAL_LOAD_FAILED'
  | 'ERR_SEARCH_TIMEOUT';

export interface RenderError {
  type: 'html' | 'css' | 'javascript' | 'timeout';
  message: string;
  originalError?: Error;
}

export interface AppError {
  code: ErrorCode;
  message: string;
  severity: ErrorSeverity;
  context?: {
    componentId?: string;
    details?: Record<string, any>;
  };
  timestamp: string;
}
```

#### config.ts
```typescript
export interface AppConfig {
  dataSource: 'mock' | 'api' | 'localStorage';
  apiBaseUrl?: string;
  renderTimeout: number;
  maxComponentSize: number;
  itemsPerPage: number;
  gridColumns: {
    mobile: number;
    tablet: number;
    desktop: number;
  };
  enableSandbox: boolean;
  sanitizeHTML: boolean;
  allowedScriptAPIs: string[];
  features: {
    codeHighlight: boolean;
    componentSearch: boolean;
    tagFilters: boolean;
    copyCode: boolean;
  };
}

export const defaultConfig: AppConfig = {
  dataSource: 'mock',
  renderTimeout: 5000,
  maxComponentSize: 1000000,
  itemsPerPage: 0,
  gridColumns: { mobile: 1, tablet: 2, desktop: 3 },
  enableSandbox: true,
  sanitizeHTML: true,
  allowedScriptAPIs: ['DOM', 'Events'],
  features: {
    codeHighlight: true,
    componentSearch: true,
    tagFilters: true,
    copyCode: true,
  },
};
```

---

### Module 9: Mock Data (mocks/)

**Responsibility**: Sample data for development

#### mock-components.ts
```typescript
export const MOCK_COMPONENTS: ComponentDefinition[] = [
  {
    id: 'comp-001',
    name: 'Gradient Button',
    description: 'Modern button with gradient background and hover effect',
    author: 'Alice Designer',
    html: `<button class="btn-gradient">
      <span>Click Me</span>
    </button>`,
    css: `.btn-gradient {
      background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
      border: none;
      padding: 12px 24px;
      color: white;
      border-radius: 4px;
      cursor: pointer;
      font-size: 16px;
      font-weight: 600;
      transition: all 0.3s ease;
    }
    .btn-gradient:hover {
      transform: translateY(-2px);
      box-shadow: 0 4px 12px rgba(0,0,0,0.2);
    }`,
    javascript: `const btn = document.querySelector('.btn-gradient');
    btn.addEventListener('click', () => {
      btn.style.transform = 'scale(0.95)';
      setTimeout(() => {
        btn.style.transform = '';
      }, 100);
    });`,
    tags: ['button', 'gradient', 'interactive'],
    version: '1.0.0',
    category: 'button',
    createdAt: '2025-01-15T10:30:00Z',
  },
  // ... more sample components
];

export function getMockComponents(): ComponentDefinition[] {
  return MOCK_COMPONENTS;
}
```

---

## Data Flow & State Management

### User Interaction Flow

```
1. User opens app
   ├─ App.tsx mounts
   ├─ GalleryContainer loads components
   ├─ useGalleryStore.setLoading(true)
   ├─ loadComponents() fetches mock data
   ├─ Schema validation
   ├─ useGalleryStore.setComponents(validated)
   └─ useGalleryStore.setLoading(false)

2. User searches/filters
   ├─ SearchInput onChange
   ├─ debounce(300ms)
   ├─ useGalleryStore.setFilters({ search: query })
   ├─ GalleryGrid re-renders with getFilteredComponents()
   └─ Grid updates automatically

3. User clicks component card
   ├─ GalleryCard onClick
   ├─ useGalleryStore.setSelectedComponent(id)
   ├─ useDetailStore.setOpen(true)
   ├─ useDetailStore.setSelectedComponent(component)
   └─ DetailModal renders

4. Modal opens (detail view)
   ├─ DetailModal mounts
   ├─ ComponentRenderer initializes
   ├─ Generate sandbox content
   ├─ Inject iframe.srcDoc
   ├─ Execute JavaScript (with 5s timeout)
   ├─ Show preview + code tabs
   └─ CodeViewer applies syntax highlighting

5. User closes modal
   ├─ DetailModal onClose
   ├─ useDetailStore.setOpen(false)
   ├─ Focus restored to gallery
   └─ State maintained for next open
```

---

## Implementation Details

### Security Implementation

#### XSS Prevention

**Layer 1: Input Sanitization**
```typescript
const sanitized = sanitizeHTML(userProvidedHTML);
// Removes: <script>, <iframe>, on* handlers, javascript: URLs
```

**Layer 2: iframe Sandbox**
```typescript
<iframe
  sandbox="allow-scripts allow-forms allow-modals allow-popups"
  // NOT: allow-same-origin, allow-top-navigation
/>
```

**Layer 3: Content Security Policy (future)**
```
Content-Security-Policy: default-src 'self'; script-src 'unsafe-inline' blob:; style-src 'unsafe-inline'
```

---

#### Script Timeout

**Implementation**:
```typescript
const executeWithTimeout = (script: string, timeout: number): Promise<void> => {
  return Promise.race([
    executeScript(script),
    new Promise((_, reject) =>
      setTimeout(() => reject(new Error('Script timeout')), timeout)
    ),
  ]);
};
```

---

### Performance Optimization

#### Lazy Loading
```typescript
// Load components on demand (Phase 2)
const components = React.lazy(() => import('./components/gallery'));
```

#### Memoization
```typescript
export const GalleryCard = React.memo(function GalleryCard(props) {
  // Component will only re-render if props change
});
```

#### Code Splitting
```typescript
// In vite.config.ts
rollupOptions: {
  output: {
    manualChunks: {
      'vendor': ['react', 'react-dom'],
      'ui': ['prismjs', 'dompurify'],
    }
  }
}
```

---

## Output Files (Single Source of Truth)

**CRITICAL**: This section defines the exact files that must be generated/created for this module to be complete and functional.

### Core Application Files

#### Public Assets
- `public/index.html` - Main HTML entry point
- `public/vite.svg` - Favicon/logo

#### React Application
- `src/main.tsx` - App entry point (React.createRoot)
- `src/App.tsx` - Root component with StateProvider
- `src/App.css` - Global application styles
- `src/index.css` - Global CSS reset/variables

---

#### UI Components (src/components/ui/)
- `src/components/ui/Button.tsx` - Reusable button component
- `src/components/ui/Modal.tsx` - Modal dialog component
- `src/components/ui/Input.tsx` - Text input component
- `src/components/ui/Grid.tsx` - Grid layout helper
- `src/components/ui/Container.tsx` - Container wrapper
- `src/components/ui/Tabs.tsx` - Tab navigation component
- `src/components/ui/styles/ui.css` - UI component styles

---

#### Gallery Module (src/components/gallery/)
- `src/components/gallery/GalleryContainer.tsx` - Main gallery container
- `src/components/gallery/GalleryGrid.tsx` - Grid layout for components
- `src/components/gallery/GalleryCard.tsx` - Individual component card
- `src/components/gallery/FilterBar.tsx` - Tag filter component
- `src/components/gallery/SearchInput.tsx` - Search/filter input
- `src/components/gallery/gallery.css` - Gallery styles

---

#### Detail Modal Module (src/components/detail-modal/)
- `src/components/detail-modal/DetailModal.tsx` - Modal wrapper
- `src/components/detail-modal/DetailView.tsx` - Detail content layout
- `src/components/detail-modal/CodeViewer.tsx` - Code display component
- `src/components/detail-modal/MetadataPanel.tsx` - Metadata display
- `src/components/detail-modal/ComponentPreview.tsx` - Live preview
- `src/components/detail-modal/detail-modal.css` - Modal styles

---

#### Component Renderer Module (src/components/component-renderer/)
- `src/components/component-renderer/ComponentRenderer.tsx` - Main renderer
- `src/components/component-renderer/SandboxFrame.tsx` - iframe wrapper
- `src/components/component-renderer/RendererErrorBoundary.tsx` - Error boundary
- `src/components/component-renderer/renderer.css` - Renderer styles

---

#### Common Components (src/components/common/)
- `src/components/common/ErrorFallback.tsx` - Error display fallback
- `src/components/common/LoadingSpinner.tsx` - Loading indicator
- `src/components/common/EmptyState.tsx` - Empty gallery state

---

#### Hooks (src/hooks/)
- `src/hooks/useGalleryStore.ts` - Gallery state management (Zustand)
- `src/hooks/useDetailStore.ts` - Detail modal state (Zustand)
- `src/hooks/useUIStore.ts` - UI state (theme, preferences)
- `src/hooks/useComponentRenderer.ts` - Component rendering hook
- `src/hooks/useSearch.ts` - Search functionality hook

---

#### Modules (src/modules/)
- `src/modules/components-loader.ts` - Component data loading
- `src/modules/component-validator.ts` - Schema validation
- `src/modules/sandbox-manager.ts` - iframe sandbox management

---

#### Utilities (src/utils/)
- `src/utils/sanitizer.ts` - HTML sanitization (DOMPurify)
- `src/utils/code-formatter.ts` - Code formatting utilities
- `src/utils/script-extractor.ts` - JavaScript extraction
- `src/utils/id-generator.ts` - UUID generation
- `src/utils/debounce.ts` - Debounce function

---

#### Types (src/types/)
- `src/types/component.ts` - Component interface definitions
- `src/types/app-state.ts` - Application state types
- `src/types/errors.ts` - Error type definitions
- `src/types/config.ts` - Configuration types

---

#### Mock Data (src/mocks/)
- `src/mocks/mock-components.ts` - Sample component definitions
- `src/mocks/mock-data.ts` - Gallery dataset
- `src/mocks/mock-errors.ts` - Error scenario examples

---

#### Configuration (src/config/)
- `src/config/app-config.ts` - Application configuration
- `src/config/constants.ts` - Application constants

---

#### Test Files (tests/)
- `tests/unit/components-loader.test.ts` - Loader tests
- `tests/unit/sanitizer.test.ts` - Sanitizer tests
- `tests/unit/component-validator.test.ts` - Validator tests
- `tests/unit/debounce.test.ts` - Debounce tests
- `tests/integration/gallery-flow.test.tsx` - Gallery workflow tests
- `tests/integration/detail-modal.test.tsx` - Modal tests
- `tests/integration/component-renderer.test.tsx` - Renderer tests
- `tests/e2e/gallery-workflow.test.ts` - End-to-end tests

---

#### Build & Config Files
- `package.json` - Dependencies and scripts
- `tsconfig.json` - TypeScript configuration
- `vite.config.ts` - Vite build configuration
- `vitest.config.ts` - Vitest test configuration
- `.eslintrc.json` - ESLint rules
- `.prettierrc.json` - Prettier formatting rules
- `.gitignore` - Git ignore rules

---

#### Documentation
- `README.md` - Project documentation
- `CONTRACT_SPECIFICATION.md` - External contract
- `IMPLEMENTATION_SPECIFICATION.md` - Implementation guide (this file)

---

**Total File Count**: ~70 files

**Critical Files** (must exist for app to run):
1. `src/main.tsx`
2. `src/App.tsx`
3. `src/components/gallery/GalleryContainer.tsx`
4. `src/components/detail-modal/DetailModal.tsx`
5. `src/components/component-renderer/ComponentRenderer.tsx`
6. `src/mocks/mock-components.ts`
7. `public/index.html`
8. `package.json`
9. `vite.config.ts`
10. `tsconfig.json`

---

## Test Plan

### Traceability Matrix (Contract → Tests)

| Contract CR | Test Case | Test Type | Status |
|------------|-----------|-----------|--------|
| CR-01 | test_gallery_displays_all_components | Integration | REQUIRED |
| CR-02 | test_click_card_opens_modal | Integration | REQUIRED |
| CR-03 | test_modal_displays_code | Integration | REQUIRED |
| CR-04 | test_component_isolates_in_iframe | Integration | REQUIRED |
| CR-05 | test_search_filters_components | Unit | REQUIRED |
| CR-06 | test_tag_filter_and_logic | Unit | REQUIRED |
| CR-07 | test_error_messages_display | Integration | REQUIRED |
| CR-08 | test_escape_closes_modal | Integration | REQUIRED |
| CR-09 | test_responsive_layout | Integration | REQUIRED |
| CR-10 | test_code_syntax_highlighting | Integration | REQUIRED |

---

### Unit Tests

#### components-loader.test.ts
```typescript
describe('Components Loader', () => {
  test('loadComponents returns array', async () => {
    const components = await loadComponents();
    expect(Array.isArray(components)).toBe(true);
  });

  test('loadComponents validates schema', async () => {
    const components = await loadComponents();
    components.forEach(c => {
      expect(validateComponent(c)).toBe(true);
    });
  });

  test('searchComponents filters by query', () => {
    const components = MOCK_COMPONENTS;
    const results = searchComponents('button', components);
    expect(results.length).toBeGreaterThan(0);
  });

  test('filterByTags applies AND logic', () => {
    const components = MOCK_COMPONENTS;
    const results = filterByTags(['button', 'gradient'], components);
    results.forEach(c => {
      expect(c.tags?.includes('button')).toBe(true);
      expect(c.tags?.includes('gradient')).toBe(true);
    });
  });

  test('validateComponent rejects invalid data', () => {
    expect(validateComponent({ id: 'test' })).toBe(false);
    expect(validateComponent(null)).toBe(false);
  });
});
```

#### sanitizer.test.ts
```typescript
describe('HTML Sanitizer', () => {
  test('removes script tags', () => {
    const input = '<div><script>alert("xss")</script></div>';
    const output = sanitizeHTML(input);
    expect(output).not.toContain('<script>');
  });

  test('removes onclick handlers', () => {
    const input = '<button onclick="alert(1)">Click</button>';
    const output = sanitizeHTML(input);
    expect(output).not.toContain('onclick');
  });

  test('allows safe HTML', () => {
    const input = '<div><p>Safe content</p></div>';
    const output = sanitizeHTML(input);
    expect(output).toContain('<p>');
  });

  test('removes iframe tags', () => {
    const input = '<iframe src="evil.com"></iframe>';
    const output = sanitizeHTML(input);
    expect(output).not.toContain('<iframe>');
  });
});
```

#### debounce.test.ts
```typescript
describe('Debounce', () => {
  test('delays function execution', async () => {
    const fn = jest.fn();
    const debounced = debounce(fn, 100);

    debounced();
    debounced();
    debounced();

    expect(fn).not.toHaveBeenCalled();

    await new Promise(resolve => setTimeout(resolve, 150));
    expect(fn).toHaveBeenCalledTimes(1);
  });

  test('passes arguments correctly', async () => {
    const fn = jest.fn();
    const debounced = debounce(fn, 100);

    debounced('arg1', 'arg2');

    await new Promise(resolve => setTimeout(resolve, 150));
    expect(fn).toHaveBeenCalledWith('arg1', 'arg2');
  });
});
```

---

### Integration Tests

#### gallery-flow.test.tsx
```typescript
describe('Gallery Flow', () => {
  test('loads and displays components on mount', async () => {
    const { getByText, getAllByTestId } = render(<GalleryContainer />);

    await waitFor(() => {
      expect(getAllByTestId('gallery-card')).toHaveLength(
        MOCK_COMPONENTS.length
      );
    });
  });

  test('filters components by tag', async () => {
    const { getByRole, getAllByTestId } = render(<GalleryContainer />);

    await waitFor(() => {
      expect(getAllByTestId('gallery-card').length).toBeGreaterThan(0);
    });

    const buttonTag = getByRole('button', { name: /button/i });
    fireEvent.click(buttonTag);

    const filtered = getAllByTestId('gallery-card');
    filtered.forEach(card => {
      expect(card.textContent).toMatch(/button/i);
    });
  });

  test('searches components by name', async () => {
    const { getByPlaceholderText, getAllByTestId, getByText } = render(
      <GalleryContainer />
    );

    const input = getByPlaceholderText(/search/i);
    fireEvent.change(input, { target: { value: 'gradient' } });

    await waitFor(() => {
      const results = getAllByTestId('gallery-card');
      results.forEach(card => {
        expect(card.textContent).toMatch(/gradient/i);
      });
    });
  });
});
```

#### component-renderer.test.tsx
```typescript
describe('Component Renderer', () => {
  test('renders HTML in iframe', async () => {
    const html = '<div>Test Content</div>';
    const { container } = render(
      <ComponentRenderer html={html} css="" />
    );

    const iframe = container.querySelector('iframe');
    expect(iframe).toBeInTheDocument();

    await waitFor(() => {
      expect(iframe?.contentDocument?.body.innerHTML).toContain('Test Content');
    });
  });

  test('sanitizes dangerous HTML', async () => {
    const html = '<script>alert("xss")</script><div>Safe</div>';
    const { container } = render(
      <ComponentRenderer html={html} css="" />
    );

    const iframe = container.querySelector('iframe');
    await waitFor(() => {
      expect(iframe?.contentDocument?.body.innerHTML).not.toContain('<script>');
    });
  });

  test('handles script timeout', async () => {
    const infiniteScript = 'while(true) {}';
    const onError = jest.fn();
    render(
      <ComponentRenderer
        html="<div>Test</div>"
        css=""
        javascript={infiniteScript}
        timeout={100}
        onError={onError}
      />
    );

    await waitFor(() => {
      expect(onError).toHaveBeenCalledWith(
        expect.objectContaining({
          type: 'timeout',
        })
      );
    }, { timeout: 3000 });
  });

  test('prevents parent DOM access', async () => {
    const evilScript = 'window.parent.document.body.innerHTML = "hacked"';
    const { container } = render(
      <ComponentRenderer
        html="<div>Test</div>"
        css=""
        javascript={evilScript}
        onError={() => {}}
      />
    );

    await waitFor(() => {
      // Parent DOM should not be modified
      expect(document.body.innerHTML).not.toContain('hacked');
    });
  });
});
```

---

### E2E Tests

#### gallery-workflow.test.ts
```typescript
describe('E2E: Gallery Workflow', () => {
  test('complete user flow', async () => {
    // 1. Load page
    browser.get('http://localhost:5173');

    // 2. Wait for gallery to load
    const cards = element.all(by.css('[data-testid="gallery-card"]'));
    expect(cards.count()).toBeGreaterThan(0);

    // 3. Search for component
    const searchInput = element(by.css('input[placeholder*="search"]'));
    searchInput.sendKeys('button');

    // Wait for filtering
    browser.wait(() => cards.count().then(count => count > 0), 5000);

    // 4. Click first card
    cards.first().click();

    // 5. Verify modal opened
    const modal = element(by.css('[role="dialog"]'));
    expect(modal.isDisplayed()).toBe(true);

    // 6. Verify code viewer
    const codeViewer = element(by.css('[data-testid="code-viewer"]'));
    expect(codeViewer.isDisplayed()).toBe(true);

    // 7. Close modal with Escape
    browser.actions().sendKeys(protractor.Key.ESCAPE).perform();
    expect(modal.isPresent()).toBe(false);
  });
});
```

---

### Test Execution

**Run all tests**:
```bash
npm run test
```

**Run unit tests only**:
```bash
npm run test:unit
```

**Run integration tests**:
```bash
npm run test:integration
```

**Run with coverage**:
```bash
npm run test:coverage
```

**Coverage targets**:
- Statements: 80%+
- Branches: 75%+
- Functions: 80%+
- Lines: 80%+

---

## Development & Deployment Guide

### Environment Setup

#### Prerequisites
- Node.js 18+ (LTS)
- npm 8+ or yarn 3+
- Git

#### Initial Setup
```bash
# Clone repository
git clone <repo-url>
cd gall_project

# Install dependencies
npm install

# Start development server
npm run dev

# Open browser
# http://localhost:5173
```

---

### Development Commands

```bash
# Start dev server with hot reload
npm run dev

# Build for production
npm run build

# Preview production build
npm run preview

# Run linting
npm run lint

# Run type checking
npm run type-check

# Run tests
npm run test

# Run tests with coverage
npm run test:coverage

# Format code
npm run format

# Format check
npm run format:check
```

---

### Build Process

**Development Build** (Vite):
1. Fast refresh on file changes
2. Source maps for debugging
3. Tree shaking disabled
4. No minification

**Production Build**:
1. Minification (Terser)
2. CSS optimization
3. Asset optimization
4. Tree shaking enabled
5. Source maps (optional)

**Build Output**:
```
dist/
├── index.html
├── assets/
│   ├── main-[hash].js
│   ├── vendor-[hash].js
│   ├── style-[hash].css
│   └── ...
└── vite.svg
```

---

### Deployment Checklist

- [ ] All tests passing (`npm run test`)
- [ ] No ESLint errors (`npm run lint`)
- [ ] TypeScript types valid (`npm run type-check`)
- [ ] Production build succeeds (`npm run build`)
- [ ] Code coverage > 80% (`npm run test:coverage`)
- [ ] No console errors in production build
- [ ] Environment variables configured (.env.production)
- [ ] Security audit passed (`npm audit`)
- [ ] Performance budget met (< 500KB JS gzipped)
- [ ] Accessibility checked (lighthouse)

---

### Deployment Platforms

#### Netlify
```bash
# Configure
npm install -g netlify-cli

# Deploy
netlify deploy --prod

# Or connect to GitHub for auto-deploy
```

#### Vercel
```bash
npm install -g vercel
vercel --prod
```

#### GitHub Pages
```bash
# Add to package.json:
# "build": "vite build && cp dist/index.html dist/404.html"

npm run build
git add dist
git commit -m "Deploy"
git push
```

---

### Performance Monitoring

**Metrics to track**:
- First Contentful Paint (FCP) < 1.5s
- Largest Contentful Paint (LCP) < 2.5s
- Cumulative Layout Shift (CLS) < 0.1
- Bundle size < 500KB (gzipped)
- Time to Interactive (TTI) < 3s

**Tools**:
- Lighthouse
- WebPageTest
- Bundle analyzer (rollup-plugin-visualizer)

---

### Future Phases

#### Phase 2: Backend Integration
- REST API endpoints
- User authentication
- Component persistence
- Real data loading

#### Phase 3: AI Features
- Component analysis
- Auto-tagging
- Metadata generation
- Recommendations

#### Phase 4: Advanced
- Component versioning
- Collaborative editing
- Marketplace
- Analytics

---

## Conformance Validation

### Checklist for Contract Fulfillment

| Contract Section | Implementation Status | Notes |
|-----------------|---------------------|-------|
| Feature 1: Gallery Display | REQUIRED | GalleryContainer + Grid |
| Feature 2: Component Rendering | REQUIRED | ComponentRenderer + SandboxFrame |
| Feature 3: Detail Modal | REQUIRED | DetailModal + CodeViewer |
| Feature 4: Data Management | REQUIRED | components-loader module |
| API: GalleryContainer | REQUIRED | Props + behavior defined |
| API: ComponentRenderer | REQUIRED | iframe-based rendering |
| API: DetailModal | REQUIRED | Modal portal + keyboard support |
| API: CodeViewer | REQUIRED | Prism syntax highlighting |
| Data: ComponentDefinition | REQUIRED | Schema validation tests |
| Data: GalleryState | REQUIRED | Zustand store implementation |
| Error: ERR_COMPONENT_LOAD_FAILED | REQUIRED | Try-catch + toast |
| Error: ERR_COMPONENT_RENDER_FAILED | REQUIRED | Fallback UI |
| Error: ERR_INVALID_COMPONENT_SCHEMA | REQUIRED | Schema validation |
| Error: ERR_SANITIZATION_FAILED | REQUIRED | DOMPurify integration |
| Performance: Load time < 2s | REQUIRED | Metrics + tests |
| Security: XSS prevention | REQUIRED | DOMPurify + sandbox |
| Security: Script timeout | REQUIRED | 5s timeout handler |

---

## Summary

This implementation specification provides the complete technical roadmap for building the UI Component Gallery Demo. It defines:

1. **Architecture**: iframe-based component isolation with Zustand state
2. **Modules**: 9 core modules with clear responsibilities
3. **Files**: 70 output files organized by function
4. **Testing**: Unit, integration, and E2E test coverage
5. **Deployment**: Build and deployment procedures
6. **Future**: Extensible design for Phase 2+ features

All implementations must follow the Contract Specification guarantees and pass the defined test plan before release.

---

**Document Version**: 1.0.0
**Status**: ACTIVE
**Next Review**: 2025-02-21
**Implementation Start**: Ready for development

