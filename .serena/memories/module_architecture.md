# UI Component Gallery Demo - Module Architecture Specification

## 1. Core Module Structure

### 1.1 Gallery Module (gallery)
**Responsibility**: Manages the main gallery grid layout and component listing
- Display UI components in responsive grid
- Fetch/load component data
- Handle grid state (sorting, filtering)
- Navigate to detail view

**Key Components**:
- `GalleryContainer.tsx`: Main grid layout wrapper
- `GalleryGrid.tsx`: Grid layout with responsive columns
- `GalleryCard.tsx`: Individual component preview card

**Dependencies**: 
- components_loader (fetch component data)
- component_renderer (render preview)
- ui_shell (layout framework)

---

### 1.2 Component Renderer Module (component_renderer)
**Responsibility**: Safely render HTML/CSS/JS from component definitions
- Render HTML with inline CSS
- Execute JavaScript safely in isolated context
- Handle rendering errors gracefully
- Support iframe-based isolation

**Key Components**:
- `ComponentRenderer.tsx`: Main renderer component
- `SandboxFrame.tsx`: Iframe wrapper for isolation
- `RendererErrorBoundary.tsx`: Error handling wrapper

**Constraints**:
- No external DOM access from rendered components
- Content Security Policy (CSP) headers
- Script execution sandbox

**Dependencies**:
- None (pure rendering logic)

---

### 1.3 Detail Modal Module (detail_modal)
**Responsibility**: Display component details in modal/popup
- Show full component info (name, description, author)
- Display code (HTML/CSS/JS) with syntax highlighting
- Provide component metadata
- Close/dismiss functionality

**Key Components**:
- `DetailModal.tsx`: Modal wrapper and layout
- `DetailView.tsx`: Content layout
- `CodeViewer.tsx`: Code display with syntax highlighting
- `MetadataPanel.tsx`: Component metadata display

**Dependencies**:
- Syntax highlighting library (Prism, Highlight.js)
- ui_shell (modal primitives)

---

### 1.4 Components Loader Module (components_loader)
**Responsibility**: Load and manage component data
- Fetch component definitions (mock or API)
- Parse component structure (HTML/CSS/JS)
- Validate component format
- Cache component data

**Key Functions**:
- `loadComponents()`: Fetch all components
- `loadComponentById(id)`: Load single component
- `parseComponentData()`: Structure component definition
- `validateComponent()`: Validate component format

**Dependencies**:
- data_models (component type definitions)

---

### 1.5 UI Shell Module (ui_shell)
**Responsibility**: Reusable UI primitives and layout
- Modal/Dialog primitives
- Button, Input, Select components
- Layout utilities (Grid, Flex, Container)
- Consistent styling foundation

**Key Components**:
- `Modal.tsx`
- `Button.tsx`
- `Input.tsx`
- `Grid.tsx`
- `Container.tsx`

**Dependencies**: 
- None (standalone)

---

### 1.6 State Management Module (app_state)
**Responsibility**: Manage global application state
- Selected component details
- Gallery filters/sort
- Modal open/close state
- User preferences

**State Structure**:
- `useGalleryStore`: Gallery state (components, filters)
- `useDetailStore`: Detail modal state (selected component)
- `useUIStore`: UI state (modal visibility, theme)

**Implementation**: React Context + Custom Hooks or Zustand

---

### 1.7 Data Models Module (data_models)
**Responsibility**: Type definitions and data structures
- ComponentDefinition type
- GalleryItem type
- ComponentMetadata type
- Validation schemas

**Key Exports**:
```typescript
interface ComponentDefinition {
  id: string;
  name: string;
  description: string;
  author: string;
  html: string;
  css: string;
  javascript?: string;
  thumbnail?: string;
  createdAt: string;
  tags?: string[];
}

interface GalleryItem extends ComponentDefinition {
  previewUrl?: string;
}
```

---

### 1.8 Mock Data Module (mocks)
**Responsibility**: Provide demo data for development
- Sample component definitions
- Gallery dataset
- Metadata examples
- Error case examples

**Files**:
- `mock_components.ts`: Sample components
- `mock_data.ts`: Gallery dataset
- `mock_errors.ts`: Error scenarios

---

### 1.9 Utilities Module (utils)
**Responsibility**: Helper functions and utilities
- Code formatting/sanitization
- String utilities
- DOM utilities
- Error handling helpers

**Key Functions**:
- `sanitizeHTML()`: Sanitize HTML content
- `formatCode()`: Format code for display
- `extractScripts()`: Extract JS from HTML
- `generateComponentId()`: Generate unique IDs

---

## 2. Data Model Definition

### ComponentDefinition
```typescript
{
  id: "uuid",
  name: "Button with Hover Effect",
  description: "Interactive button component with smooth hover animation",
  author: "Jane Designer",
  html: "<button class='btn'>Click me</button>",
  css: ".btn { padding: 10px; background: #3b82f6; ... }",
  javascript: "document.querySelector('.btn').addEventListener('click', ...)",
  thumbnail: "data:image/...",
  createdAt: "2025-01-15T10:30:00Z",
  tags: ["button", "interactive", "animation"],
  version: "1.0.0"
}
```

### GalleryState
```typescript
{
  components: ComponentDefinition[];
  selectedComponentId: string | null;
  filters: {
    tags: string[];
    search: string;
  };
  loading: boolean;
  error: string | null;
}
```

---

## 3. Module Dependency Graph

```
┌─────────────────────────────────────────┐
│           App Root                      │
├─────────────────────────────────────────┤
│ ├─ ui_shell (Layout primitives)        │
│ ├─ app_state (Global state)            │
│ └─ Main Routes                          │
└─────────────────────────────────────────┘
          ↓
    ┌─────────────┴─────────────┐
    ↓                           ↓
┌─────────────────┐    ┌──────────────────┐
│ Gallery Module  │    │ Detail Modal     │
├─────────────────┤    ├──────────────────┤
│ - GalleryGrid   │    │ - DetailModal    │
│ - GalleryCard   │    │ - CodeViewer     │
│ - Filter/Sort   │    │ - MetadataPanel  │
└────────┬────────┘    └────────┬─────────┘
         │                      │
         └──────────┬───────────┘
                    ↓
         ┌─────────────────────┐
         │ components_loader   │
         │ (Load components)   │
         └────────┬────────────┘
                  ↓
         ┌─────────────────────┐
         │ component_renderer  │
         │ (Render HTML/CSS/JS)│
         └────────┬────────────┘
                  ↓
         ┌─────────────────────┐
         │ data_models         │
         │ (Type definitions)  │
         └─────────────────────┘

Utilities & Support:
- utils (helpers)
- mocks (demo data)
- data_models (types)
```

---

## 4. External Dependencies

### Essential Libraries
- **React**: ^18.0.0 - Framework
- **TypeScript**: ^5.0.0 - Type system
- **Tailwind CSS** or **CSS Modules**: Styling
- **React Router**: Navigation (optional for Phase 1)

### Syntax Highlighting
- **Prism.js** or **Highlight.js**: Code syntax highlighting

### Security & Sandbox
- **DOMPurify**: HTML sanitization
- **iframe-sandbox**: Isolated component rendering

### State Management (choose one)
- **Zustand**: Simple state management (recommended)
- **Context API + useReducer**: Built-in React solution

### Optional Future
- **OpenAI API**: AI-powered component analysis
- **Monaco Editor**: Advanced code editor
- **Framer Motion**: Animations

---

## 5. Mock Data Strategy (Phase 1)

### Data Source Hierarchy
1. **Local Mock Data** (`src/mocks/`) - Default for demo
2. **localStorage** - Optional user preferences cache
3. **API Endpoint** - Stub for future backend integration

### Mock Data Structure
```typescript
// src/mocks/mock_components.ts
export const MOCK_COMPONENTS: ComponentDefinition[] = [
  {
    id: "comp-001",
    name: "Gradient Button",
    description: "Modern button with gradient background",
    author: "Alice Designer",
    html: "...",
    css: "...",
    javascript: "...",
    // ...
  },
  // ... more components
];

// Utility to serve mock data
export const getMockComponents = () => MOCK_COMPONENTS;
```

### Demo Scenarios
- Minimum 5 sample components
- Include error cases (broken JS, missing CSS)
- Include various complexities (simple, medium, complex)

---

## 6. Implementation Priority & Timeline

### Phase 1 (Foundation) - Week 1-2
1. **ui_shell** - Core UI components (Button, Modal, Grid)
2. **data_models** - Type definitions and interfaces
3. **mocks** - Sample component data
4. **app_state** - Basic state management setup

### Phase 2 (Gallery) - Week 2-3
5. **components_loader** - Load and manage components
6. **gallery** - Gallery grid and card components
7. **component_renderer** - Render HTML/CSS/JS safely

### Phase 3 (Details) - Week 3-4
8. **detail_modal** - Detail modal and code viewer
9. **utils** - Helper functions and sanitization

### Phase 4 (Polish) - Week 4
10. **Error handling** - Graceful error states
11. **Testing** - Unit tests for each module
12. **Documentation** - Component storybook/docs

---

## 7. Key Technical Considerations

### Security
- HTML sanitization (DOMPurify)
- Iframe sandboxing for JS execution
- CSP headers to prevent inline script injection
- No eval() - safe script execution only

### Performance
- Lazy load components on demand
- Debounce search/filter operations
- Memoize expensive computations
- Virtual scrolling for large galleries (future)

### Extensibility
- Modular component structure
- Clear contract boundaries
- Plugin-like architecture for custom renderers
- Hook system for extensibility

### AI Integration Points (Future)
- Component analysis endpoint
- Metadata auto-generation
- Code suggestion/improvement
- Component tagging/categorization

---

## 8. Folder Structure

```
src/
├── components/
│   ├── gallery/
│   │   ├── GalleryContainer.tsx
│   │   ├── GalleryGrid.tsx
│   │   └── GalleryCard.tsx
│   ├── detail-modal/
│   │   ├── DetailModal.tsx
│   │   ├── DetailView.tsx
│   │   ├── CodeViewer.tsx
│   │   └── MetadataPanel.tsx
│   ├── component-renderer/
│   │   ├── ComponentRenderer.tsx
│   │   └── SandboxFrame.tsx
│   └── ui-shell/
│       ├── Modal.tsx
│       ├── Button.tsx
│       ├── Grid.tsx
│       └── Container.tsx
├── modules/
│   ├── components-loader.ts
│   ├── app-state.ts
│   └── utils.ts
├── types/
│   └── data-models.ts
├── mocks/
│   ├── mock-components.ts
│   └── mock-data.ts
├── App.tsx
└── main.tsx

public/
├── index.html
└── ...

package.json
vite.config.ts (or similar)
tsconfig.json
```

---

## 9. Future Enhancements

### Phase 2 (Backend Integration)
- Real API integration (components_api module)
- User authentication
- Component upload functionality
- Persistent storage

### Phase 3 (AI Features)
- AI-powered component analysis
- Auto-tagging
- Metadata generation
- Component recommendations

### Phase 4 (Advanced)
- Component versioning
- Collaborative editing
- Component marketplace
- Analytics & tracking

---

## Summary

**11 Core Modules**:
1. gallery
2. detail_modal
3. component_renderer
4. components_loader
5. ui_shell
6. app_state
7. data_models
8. mocks
9. utils

**Implementation approach**: 
- Start with foundation (ui_shell, data_models)
- Build gallery display next
- Add detail modal and rendering
- Polish and test

**Key principles**:
- Security-first rendering
- Clean module boundaries
- Extensible architecture
- Demo-ready mock data
