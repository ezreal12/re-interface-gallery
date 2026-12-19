# UI Component Gallery - Setup & Development Guide

**Version:** 1.0.0
**Last Updated:** 2025-11-22

---

## Table of Contents

1. [Environment Setup](#1-environment-setup)
2. [Development Environment](#2-development-environment)
3. [Build & Deployment](#3-build--deployment)
4. [Mock Data Management](#4-mock-data-management)
5. [Configuration Files](#5-configuration-files)
6. [Testing](#6-testing)
7. [Code Quality](#7-code-quality)
8. [Project Structure](#8-project-structure)
9. [Development Workflow](#9-development-workflow)
10. [Troubleshooting](#10-troubleshooting)

---

## 1. Environment Setup

### 1.1 Prerequisites

Before starting development, ensure you have the following installed:

#### **Node.js**

**Required Version:** 16.x or higher (18.x recommended)

**Check Version:**
```bash
node --version
# Should output: v18.x.x or v16.x.x
```

**Installation:**
- **macOS:** `brew install node@18`
- **Ubuntu/Debian:**
  ```bash
  curl -fsSL https://deb.nodesource.com/setup_18.x | sudo -E bash -
  sudo apt-get install -y nodejs
  ```
- **Windows:** Download from https://nodejs.org/

#### **npm**

**Required Version:** 7.x or higher (comes with Node.js)

**Check Version:**
```bash
npm --version
# Should output: 7.x.x or higher
```

#### **Git**

**Required for Version Control:**
```bash
git --version
# Should output: git version 2.x.x
```

#### **Code Editor**

**Recommended:** Visual Studio Code with extensions:
- ESLint
- Prettier
- TypeScript and JavaScript Language Features
- Tailwind CSS IntelliSense
- Error Lens

### 1.2 Clone Repository

```bash
# Clone the repository (if using Git)
git clone <repository-url>
cd gall_project

# Or navigate to existing directory
cd re-interface-gallery
```

### 1.3 Install Dependencies

```bash
# Install all dependencies from package.json
npm install
```

**What Gets Installed:**

**Production Dependencies:**
- `react@18.3.1` - UI framework
- `react-dom@18.3.1` - React DOM rendering
- `zustand@4.5.0` - State management
- `dompurify@3.0.8` - HTML sanitization
- `zod@3.22.4` - Schema validation
- `prismjs@1.29.0` - Syntax highlighting
- `uuid@9.0.1` - UUID generation

**Development Dependencies:**
- `typescript@5.3.3` - Type system
- `vite@5.0.11` - Build tool & dev server
- `@vitejs/plugin-react@4.2.1` - React plugin for Vite
- `tailwindcss@3.4.1` - CSS framework
- `vitest@1.0.4` - Testing framework
- `eslint@8.54.0` - Code linting
- `prettier@3.1.0` - Code formatting
- `@testing-library/react@14.1.2` - React testing utilities

**Installation Time:** Typically 1-3 minutes depending on internet speed

**Disk Space:** Approximately 300-400MB in `node_modules/`

### 1.4 Verify Installation

```bash
# Check if all scripts are available
npm run --help

# Verify TypeScript
npx tsc --version
# Should output: Version 5.3.3

# Verify Vite
npx vite --version
# Should output: vite/5.0.11
```

---

## 2. Development Environment

### 2.1 Starting Development Server

**Command:**
```bash
npm run dev
```

**What Happens:**
1. Vite dev server starts
2. TypeScript compilation in watch mode
3. Browser opens automatically to `http://localhost:3000`
4. Hot Module Replacement (HMR) enabled

**Console Output:**
```
  VITE v5.0.11  ready in 542 ms

  ➜  Local:   http://localhost:3000/
  ➜  Network: use --host to expose
  ➜  press h to show help
```

**Server Configuration:**
```typescript
// vite.config.ts
export default defineConfig({
  server: {
    port: 3000,           // Development server port
    open: true,           // Auto-open browser
    host: 'localhost',    // Bind to localhost only
  }
});
```

### 2.2 Development Features

#### **Hot Module Replacement (HMR)**

Changes to files are instantly reflected in the browser without full reload:

- **React Components:** State is preserved during updates
- **CSS/Tailwind:** Styles update instantly
- **TypeScript:** Type errors shown in terminal and browser
- **Configuration:** Changes require server restart

**Example:**
```typescript
// Edit src/components/GalleryCard.tsx
// Save file
// Browser updates immediately without losing state
```

#### **Fast Refresh**

React Fast Refresh preserves component state during edits:

```typescript
// This component's state is preserved during edits
export function Counter() {
  const [count, setCount] = useState(0);
  // Edit this component and save
  // count value remains the same
  return <button onClick={() => setCount(count + 1)}>{count}</button>;
}
```

#### **TypeScript Type Checking**

TypeScript runs in parallel with development server:

```bash
# Terminal shows type errors in real-time
src/components/GalleryCard.tsx:25:15 - error TS2322:
  Type 'string' is not assignable to type 'number'.
```

#### **Error Overlay**

Runtime errors appear as overlay in browser:

```
✖ Error: Cannot read property 'name' of undefined
  at GalleryCard (src/components/GalleryCard.tsx:25:15)
```

### 2.3 Environment Variables

**File:** `.env` (create if needed)

```bash
# Development environment
VITE_APP_VERSION=1.0.0
VITE_API_BASE_URL=http://localhost:3000/api
VITE_ENABLE_MOCK_DATA=true
VITE_DEBUG_MODE=true
```

**Usage in Code:**
```typescript
const apiUrl = import.meta.env.VITE_API_BASE_URL;
const version = import.meta.env.VITE_APP_VERSION;
```

**Important Notes:**
- Prefix all variables with `VITE_` to expose them to client code
- Restart dev server after changing `.env`
- Never commit sensitive data to `.env`
- Use `.env.local` for local overrides (ignored by Git)

### 2.4 Browser DevTools

**React DevTools:**
```bash
# Install browser extension
# Chrome: https://chrome.google.com/webstore/detail/react-developer-tools/
# Firefox: https://addons.mozilla.org/firefox/addon/react-devtools/
```

**Zustand DevTools:**

State changes visible in Redux DevTools extension:

```typescript
// Already configured in stores
import { devtools } from 'zustand/middleware';

export const useGalleryStore = create<GalleryStore>()(
  devtools(
    (set, get) => ({ /* store implementation */ }),
    { name: 'GalleryStore' }  // Shows in DevTools
  )
);
```

**Vite DevTools:**

Press `h` in terminal while dev server runs to see help:

```
  Shortcuts
  press r to restart the server
  press u to show server url
  press o to open in browser
  press c to clear console
  press q to quit
```

---

## 3. Build & Deployment

### 3.1 Production Build

**Command:**
```bash
npm run build
```

**Process:**
1. TypeScript compilation (`tsc`)
2. Vite production build
3. Minification with Terser
4. Code splitting
5. Asset optimization
6. Output to `dist/` directory

**Console Output:**
```
vite v5.0.11 building for production...
✓ 142 modules transformed.
dist/index.html                   0.45 kB │ gzip:  0.30 kB
dist/assets/index-a3b4c5d6.css    8.42 kB │ gzip:  2.31 kB
dist/assets/index-e7f8g9h0.js   145.23 kB │ gzip: 47.82 kB
✓ built in 4.56s
```

**Build Configuration:**
```typescript
// vite.config.ts
export default defineConfig({
  build: {
    outDir: 'dist',              // Output directory
    sourcemap: false,            // No source maps in production
    minify: 'terser',            // Use Terser for minification
    target: 'es2015',            // Browser target
    cssCodeSplit: true,          // Split CSS per component
    rollupOptions: {
      output: {
        manualChunks: {
          'react-vendor': ['react', 'react-dom'],
          'state-vendor': ['zustand'],
          'ui-vendor': ['prismjs', 'dompurify']
        }
      }
    }
  }
});
```

### 3.2 Build Output Analysis

**Folder Structure:**
```
dist/
├── index.html               # Entry HTML file
├── assets/
│   ├── index-[hash].js     # Main application bundle
│   ├── react-vendor-[hash].js   # React libraries
│   ├── state-vendor-[hash].js   # State management
│   ├── ui-vendor-[hash].js      # UI libraries
│   └── index-[hash].css    # Compiled styles
└── vite.svg                # Favicon
```

**Bundle Analysis:**

```bash
# Install bundle analyzer
npm install --save-dev rollup-plugin-visualizer

# Add to vite.config.ts
import { visualizer } from 'rollup-plugin-visualizer';

export default defineConfig({
  plugins: [
    react(),
    visualizer({ open: true })
  ]
});

# Run build
npm run build

# Opens bundle visualization in browser
```

### 3.3 Preview Production Build

**Command:**
```bash
npm run preview
```

**What Happens:**
1. Serves files from `dist/` directory
2. Starts static file server on port 4173
3. Opens browser to `http://localhost:4173`

**Console Output:**
```
  ➜  Local:   http://localhost:4173/
  ➜  Network: use --host to expose
  ➜  press h to show help
```

**Use Cases:**
- Test production build locally
- Verify bundle sizes
- Check for build issues
- Validate routing
- Test service workers

### 3.4 Deployment Options

#### **Static Hosting (Recommended)**

**Vercel:**
```bash
# Install Vercel CLI
npm install -g vercel

# Deploy
vercel
```

**Netlify:**
```bash
# Install Netlify CLI
npm install -g netlify-cli

# Deploy
netlify deploy --prod
```

**GitHub Pages:**
```bash
# Install gh-pages
npm install --save-dev gh-pages

# Add to package.json
{
  "scripts": {
    "deploy": "npm run build && gh-pages -d dist"
  }
}

# Deploy
npm run deploy
```

#### **Docker Deployment**

**Dockerfile:**
```dockerfile
FROM node:18-alpine AS builder
WORKDIR /app
COPY package*.json ./
RUN npm ci
COPY . .
RUN npm run build

FROM nginx:alpine
COPY --from=builder /app/dist /usr/share/nginx/html
EXPOSE 80
CMD ["nginx", "-g", "daemon off;"]
```

**Build & Run:**
```bash
docker build -t ui-gallery .
docker run -p 80:80 ui-gallery
```

#### **AWS S3 + CloudFront**

```bash
# Install AWS CLI
# Configure credentials
aws configure

# Sync build to S3
aws s3 sync dist/ s3://your-bucket-name --delete

# Invalidate CloudFront cache
aws cloudfront create-invalidation --distribution-id YOUR_DIST_ID --paths "/*"
```

---

## 4. Mock Data Management

### 4.1 Mock Data Location

**File:** `re-interface-gallery/src/mocks/mock-components.ts`

**Structure:**
```typescript
import { ComponentMetadata } from '../types/component';

export const mockComponents: ComponentMetadata[] = [
  {
    id: '550e8400-e29b-41d4-a716-446655440001',
    name: 'Gradient Button',
    description: 'A modern button with gradient background',
    author: 'Sarah Chen',
    category: 'button',
    tags: ['css', 'gradient', 'interactive', 'modern'],
    createdAt: '2024-01-15T10:30:00.000Z',
    thumbnail: THUMBNAIL_PLACEHOLDER,
    html: `<button class="gradient-btn">Click Me</button>`,
    css: `.gradient-btn { /* styles */ }`,
    javascript: '// Optional JavaScript'
  },
  // ... more components
];
```

### 4.2 Mock Data Structure

**Required Fields:**
- `id` - UUID v4 format (unique)
- `name` - Component name (1-100 chars)
- `description` - Short description (1-500 chars)
- `author` - Creator name (1-100 chars)
- `category` - One of: button, form, card, layout, animation, navigation, modal, table, list, other
- `tags` - Array of strings (minimum 1 tag)
- `createdAt` - ISO 8601 datetime string
- `thumbnail` - URL or data URI
- `html` - Component HTML markup
- `css` - Component CSS styles

**Optional Fields:**
- `javascript` - Component JavaScript code
- `updatedAt` - Last update timestamp
- `preview` - Preview URL
- `metadata` - Additional metadata object

### 4.3 Adding New Mock Component

**Step 1: Generate UUID**
```typescript
import { v4 as uuidv4 } from 'uuid';
const newId = uuidv4();
// Example: '550e8400-e29b-41d4-a716-446655440013'
```

**Step 2: Create Component Object**
```typescript
const newComponent: ComponentMetadata = {
  id: '550e8400-e29b-41d4-a716-446655440013',
  name: 'Your Component Name',
  description: 'Brief description of what it does',
  author: 'Your Name',
  category: 'button', // Choose appropriate category
  tags: ['modern', 'interactive', 'css'],
  createdAt: new Date().toISOString(),
  thumbnail: THUMBNAIL_PLACEHOLDER,
  html: `
    <div class="your-component">
      <!-- Your HTML here -->
    </div>
  `,
  css: `
    .your-component {
      /* Your CSS here */
    }
  `,
  javascript: `
    // Optional JavaScript
    document.querySelector('.your-component').addEventListener('click', () => {
      console.log('Clicked!');
    });
  `
};
```

**Step 3: Add to Array**
```typescript
// In mock-components.ts
export const mockComponents: ComponentMetadata[] = [
  // ... existing components
  newComponent
];
```

**Step 4: Verify**
```bash
# Restart dev server
# Component should appear in gallery
```

### 4.4 Mock Data Best Practices

**Valid HTML/CSS:**
- Use proper HTML structure
- Close all tags
- Valid CSS syntax
- Test in isolation first

**Security:**
- Avoid inline event handlers (`onclick`, `onerror`)
- No external script/style loading
- Use data URIs for images
- Sanitize user-generated content

**Performance:**
- Keep HTML/CSS/JS reasonably sized (<100KB each)
- Optimize animations
- Avoid complex selectors
- Use efficient JavaScript

**Accessibility:**
- Include ARIA labels
- Proper heading hierarchy
- Keyboard navigation support
- Sufficient color contrast

### 4.5 Thumbnail Placeholder

**Constant:**
```typescript
// src/config/constants.ts
export const THUMBNAIL_PLACEHOLDER =
  'data:image/svg+xml,%3Csvg xmlns="http://www.w3.org/2000/svg" width="300" height="200"%3E%3Crect width="300" height="200" fill="%23e0e0e0"/%3E%3Ctext x="50%25" y="50%25" dominant-baseline="middle" text-anchor="middle" font-family="sans-serif" font-size="16" fill="%23999"%3EComponent%3C/text%3E%3C/svg%3E';
```

**Custom Thumbnail:**

Replace placeholder with:
- Data URI: `data:image/png;base64,...`
- Public URL: `https://example.com/thumb.png`
- Local file: `/thumbnails/component.png` (add to `public/`)

### 4.6 Alternative: Mock Data Files

**Multiple Files:**
```
src/mocks/
├── mock-components.ts      # Main export
├── buttons.ts              # Button components
├── forms.ts                # Form components
├── cards.ts                # Card components
└── layouts.ts              # Layout components
```

**buttons.ts:**
```typescript
import { ComponentMetadata } from '../types/component';

export const buttonComponents: ComponentMetadata[] = [
  { /* button 1 */ },
  { /* button 2 */ }
];
```

**mock-components.ts:**
```typescript
import { buttonComponents } from './buttons';
import { formComponents } from './forms';
import { cardComponents } from './cards';

export const mockComponents: ComponentMetadata[] = [
  ...buttonComponents,
  ...formComponents,
  ...cardComponents
];
```

---

## 5. Configuration Files

### 5.1 package.json

**Location:** `re-interface-gallery/package.json`

**Key Sections:**

```json
{
  "name": "ui-component-gallery",
  "version": "0.1.0",
  "type": "module",
  "scripts": {
    "dev": "vite",                    // Start dev server
    "build": "tsc && vite build",     // Production build
    "preview": "vite preview",        // Preview build
    "test": "vitest",                 // Run tests
    "test:ui": "vitest --ui",         // Tests with UI
    "coverage": "vitest --coverage",  // Coverage report
    "lint": "eslint src --ext ts,tsx", // Lint code
    "format": "prettier --write ."    // Format code
  },
  "dependencies": {
    "react": "^18.3.1",
    "react-dom": "^18.3.1",
    "zustand": "^4.5.0",
    // ... other dependencies
  },
  "devDependencies": {
    "typescript": "^5.3.3",
    "vite": "^5.0.11",
    // ... other dev dependencies
  }
}
```

**Customization:**

**Change Port:**
```json
{
  "scripts": {
    "dev": "vite --port 8080"
  }
}
```

**Add Custom Scripts:**
```json
{
  "scripts": {
    "dev:debug": "vite --debug",
    "build:staging": "tsc && vite build --mode staging",
    "clean": "rm -rf dist node_modules",
    "reinstall": "npm run clean && npm install"
  }
}
```

### 5.2 vite.config.ts

**Location:** `re-interface-gallery/vite.config.ts`

**Current Configuration:**
```typescript
import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import path from 'path';

export default defineConfig({
  plugins: [react()],
  server: {
    port: 3000,
    open: true,
  },
  build: {
    outDir: 'dist',
    sourcemap: false,
    minify: 'terser',
  },
  resolve: {
    alias: {
      '@': path.resolve(__dirname, './src'),
    },
  },
});
```

**Customization Options:**

**Change Dev Server Port:**
```typescript
server: {
  port: 8080,
  open: true,
  strictPort: true,  // Fail if port is in use
}
```

**Enable Source Maps:**
```typescript
build: {
  sourcemap: true,  // or 'inline' or 'hidden'
}
```

**Add Path Aliases:**
```typescript
resolve: {
  alias: {
    '@': path.resolve(__dirname, './src'),
    '@components': path.resolve(__dirname, './src/components'),
    '@hooks': path.resolve(__dirname, './src/hooks'),
    '@types': path.resolve(__dirname, './src/types'),
  }
}
```

**Proxy API Requests:**
```typescript
server: {
  proxy: {
    '/api': {
      target: 'http://localhost:5000',
      changeOrigin: true,
      rewrite: (path) => path.replace(/^\/api/, '')
    }
  }
}
```

### 5.3 tsconfig.json

**Location:** `re-interface-gallery/tsconfig.json`

**Configuration:**
```json
{
  "compilerOptions": {
    "target": "ES2020",
    "useDefineForClassFields": true,
    "lib": ["ES2020", "DOM", "DOM.Iterable"],
    "module": "ESNext",
    "skipLibCheck": true,

    /* Bundler mode */
    "moduleResolution": "bundler",
    "allowImportingTsExtensions": true,
    "resolveJsonModule": true,
    "isolatedModules": true,
    "noEmit": true,
    "jsx": "react-jsx",

    /* Linting */
    "strict": true,
    "noUnusedLocals": true,
    "noUnusedParameters": true,
    "noFallthroughCasesInSwitch": true,

    /* Path mapping */
    "baseUrl": ".",
    "paths": {
      "@/*": ["./src/*"]
    }
  },
  "include": ["src"],
  "references": [{ "path": "./tsconfig.node.json" }]
}
```

**Key Options:**

- `strict: true` - Enable all strict type checking
- `noUnusedLocals: true` - Error on unused variables
- `jsx: "react-jsx"` - Use React 18 JSX transform
- `paths` - Path aliases matching vite.config.ts

### 5.4 tailwind.config.js

**Location:** `re-interface-gallery/tailwind.config.js`

**Configuration:**
```javascript
/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {},
  },
  plugins: [],
  darkMode: 'class', // Enable dark mode with 'dark' class
}
```

**Customization:**

**Add Custom Colors:**
```javascript
theme: {
  extend: {
    colors: {
      'brand-blue': '#667eea',
      'brand-purple': '#764ba2',
    }
  }
}
```

**Add Custom Breakpoints:**
```javascript
theme: {
  screens: {
    'xs': '475px',
    'sm': '640px',
    'md': '768px',
    'lg': '1024px',
    'xl': '1280px',
    '2xl': '1536px',
  }
}
```

**Add Plugins:**
```bash
npm install -D @tailwindcss/forms @tailwindcss/typography
```

```javascript
plugins: [
  require('@tailwindcss/forms'),
  require('@tailwindcss/typography'),
]
```

### 5.5 .eslintrc.json

**Location:** `re-interface-gallery/.eslintrc.json`

**Configuration:**
```json
{
  "env": {
    "browser": true,
    "es2021": true
  },
  "extends": [
    "eslint:recommended",
    "plugin:@typescript-eslint/recommended",
    "plugin:react-hooks/recommended"
  ],
  "parser": "@typescript-eslint/parser",
  "parserOptions": {
    "ecmaVersion": "latest",
    "sourceType": "module"
  },
  "plugins": [
    "@typescript-eslint",
    "react-refresh"
  ],
  "rules": {
    "react-refresh/only-export-components": "warn"
  }
}
```

**Custom Rules:**
```json
{
  "rules": {
    "no-console": "warn",
    "no-debugger": "error",
    "@typescript-eslint/no-unused-vars": "error",
    "@typescript-eslint/explicit-function-return-type": "off"
  }
}
```

### 5.6 .prettierrc.json

**Location:** `re-interface-gallery/.prettierrc.json`

**Configuration:**
```json
{
  "semi": true,
  "trailingComma": "es5",
  "singleQuote": true,
  "printWidth": 80,
  "tabWidth": 2,
  "useTabs": false
}
```

**Customization:**
```json
{
  "semi": false,           // Remove semicolons
  "singleQuote": false,    // Use double quotes
  "printWidth": 100,       // Wider lines
  "tabWidth": 4,           // 4-space tabs
  "arrowParens": "always"  // Always parens in arrows
}
```

### 5.7 vitest.config.ts

**Location:** `re-interface-gallery/vitest.config.ts`

**Configuration:**
```typescript
import { defineConfig } from 'vitest/config';
import react from '@vitejs/plugin-react';
import path from 'path';

export default defineConfig({
  plugins: [react()],
  test: {
    globals: true,
    environment: 'jsdom',
    setupFiles: './tests/setup.ts',
    coverage: {
      provider: 'v8',
      reporter: ['text', 'json', 'html'],
      exclude: [
        'node_modules/',
        'tests/',
        '**/*.d.ts',
        '**/*.config.*',
        '**/mockData.ts',
      ]
    }
  },
  resolve: {
    alias: {
      '@': path.resolve(__dirname, './src'),
    }
  }
});
```

---

## 6. Testing

### 6.1 Running Tests

**Run All Tests:**
```bash
npm run test
```

**Run Tests in Watch Mode:**
```bash
npm run test -- --watch
```

**Run Tests with UI:**
```bash
npm run test:ui
```

**Run Specific Test File:**
```bash
npm run test src/hooks/useGalleryStore.test.ts
```

**Generate Coverage Report:**
```bash
npm run coverage
```

### 6.2 Test Structure

**Test Files Location:**
```
tests/
├── unit/
│   ├── components-loader.test.ts
│   └── sanitizer.test.ts
├── integration/
│   ├── gallery-flow.test.tsx
│   ├── detail-modal.test.tsx
│   └── component-renderer.test.tsx
└── e2e/
    └── gallery-workflow.test.ts
```

**Unit Test Example:**
```typescript
// tests/unit/components-loader.test.ts
import { describe, it, expect } from 'vitest';
import { ComponentsLoader } from '@/modules/components-loader';

describe('ComponentsLoader', () => {
  it('should load components', async () => {
    const components = await ComponentsLoader.loadComponents();
    expect(components).toHaveLength(12);
  });

  it('should filter by category', () => {
    const filtered = ComponentsLoader.getComponentsByCategory('button');
    expect(filtered.every(c => c.category === 'button')).toBe(true);
  });
});
```

**Integration Test Example:**
```typescript
// tests/integration/gallery-flow.test.tsx
import { render, screen, fireEvent } from '@testing-library/react';
import { describe, it, expect } from 'vitest';
import { GalleryContainer } from '@/components/gallery/GalleryContainer';

describe('Gallery Flow', () => {
  it('should search components', async () => {
    render(<GalleryContainer />);

    const searchInput = screen.getByPlaceholderText('Search components...');
    fireEvent.change(searchInput, { target: { value: 'button' } });

    await waitFor(() => {
      const cards = screen.getAllByRole('article');
      expect(cards.length).toBeGreaterThan(0);
    });
  });
});
```

### 6.3 Coverage Reports

**Location:** `coverage/` directory

**Viewing HTML Report:**
```bash
npm run coverage
open coverage/index.html  # macOS
xdg-open coverage/index.html  # Linux
start coverage/index.html  # Windows
```

**Coverage Thresholds:**
```typescript
// vitest.config.ts
coverage: {
  thresholds: {
    lines: 80,
    functions: 80,
    branches: 80,
    statements: 80
  }
}
```

---

## 7. Code Quality

### 7.1 Linting

**Run ESLint:**
```bash
npm run lint
```

**Fix Auto-Fixable Issues:**
```bash
npm run lint -- --fix
```

**Lint Specific Files:**
```bash
npx eslint src/components/GalleryCard.tsx
```

### 7.2 Formatting

**Format All Files:**
```bash
npm run format
```

**Check Formatting:**
```bash
npx prettier --check .
```

**Format Specific Files:**
```bash
npx prettier --write src/components/GalleryCard.tsx
```

### 7.3 Type Checking

**Run TypeScript Compiler:**
```bash
npx tsc --noEmit
```

**Watch Mode:**
```bash
npx tsc --noEmit --watch
```

### 7.4 Pre-commit Hooks (Optional)

**Install Husky:**
```bash
npm install --save-dev husky lint-staged
npx husky install
```

**Add Hook:**
```bash
npx husky add .husky/pre-commit "npx lint-staged"
```

**Configure lint-staged:**
```json
// package.json
{
  "lint-staged": {
    "*.{ts,tsx}": [
      "eslint --fix",
      "prettier --write"
    ],
    "*.{json,md,css}": [
      "prettier --write"
    ]
  }
}
```

---

## 8. Project Structure

### 8.1 Directory Overview

```
re-interface-gallery/
├── .claude/                  # Claude Code configuration
├── .git/                     # Git repository
├── .serena/                  # Serena configuration
├── node_modules/             # Dependencies (gitignored)
├── public/                   # Static assets
│   └── vite.svg             # Favicon
├── src/                      # Source code
│   ├── components/          # React components
│   │   ├── common/          # Shared components
│   │   │   ├── LoadingSpinner.tsx
│   │   │   ├── ErrorFallback.tsx
│   │   │   └── EmptyState.tsx
│   │   ├── ui/              # Base UI components
│   │   │   ├── Button.tsx
│   │   │   ├── Modal.tsx
│   │   │   ├── Input.tsx
│   │   │   ├── Tabs.tsx
│   │   │   ├── Grid.tsx
│   │   │   └── Container.tsx
│   │   ├── gallery/         # Gallery components
│   │   │   ├── GalleryContainer.tsx
│   │   │   ├── GalleryGrid.tsx
│   │   │   ├── GalleryCard.tsx
│   │   │   ├── SearchInput.tsx
│   │   │   ├── FilterBar.tsx
│   │   │   └── index.ts
│   │   ├── detail-modal/    # Detail modal components
│   │   │   ├── DetailModal.tsx
│   │   │   ├── DetailView.tsx
│   │   │   ├── ComponentPreview.tsx
│   │   │   ├── CodeViewer.tsx
│   │   │   ├── MetadataPanel.tsx
│   │   │   └── index.ts
│   │   └── component-renderer/  # Component rendering
│   │       ├── ComponentRenderer.tsx
│   │       ├── SandboxFrame.tsx
│   │       ├── RendererErrorBoundary.tsx
│   │       └── index.ts
│   ├── hooks/               # Custom React hooks
│   │   ├── useGalleryStore.ts
│   │   ├── useDetailStore.ts
│   │   ├── useUIStore.ts
│   │   ├── useComponentRenderer.ts
│   │   ├── useSearch.ts
│   │   └── index.ts
│   ├── modules/             # Business logic modules
│   │   ├── components-loader.ts
│   │   ├── component-validator.ts
│   │   └── sandbox-manager.ts
│   ├── utils/               # Utility functions
│   │   ├── sanitizer.ts
│   │   ├── code-formatter.ts
│   │   ├── script-extractor.ts
│   │   ├── debounce.ts
│   │   └── id-generator.ts
│   ├── types/               # TypeScript types
│   │   ├── component.ts
│   │   ├── app-state.ts
│   │   ├── errors.ts
│   │   └── config.ts
│   ├── config/              # Configuration
│   │   ├── constants.ts
│   │   └── app-config.ts
│   ├── mocks/               # Mock data
│   │   ├── mock-components.ts
│   │   ├── mock-data.ts
│   │   └── mock-errors.ts
│   ├── App.tsx              # Root component
│   ├── main.tsx             # Entry point
│   ├── index.css            # Global styles
│   └── App.css              # App component styles
├── tests/                   # Test files
│   ├── unit/
│   ├── integration/
│   └── e2e/
├── dist/                    # Build output (gitignored)
├── .eslintrc.json          # ESLint config
├── .gitignore              # Git ignore rules
├── .prettierrc.json        # Prettier config
├── index.html              # HTML entry point
├── package.json            # Dependencies & scripts
├── package-lock.json       # Dependency lock file
├── postcss.config.js       # PostCSS config
├── tailwind.config.js      # Tailwind config
├── tsconfig.json           # TypeScript config
├── tsconfig.node.json      # TypeScript Node config
├── vite.config.ts          # Vite config
├── vitest.config.ts        # Vitest config
├── README.md               # Project overview
├── USER_GUIDE.md           # User documentation
├── FEATURE_SPECIFICATION.md # Technical specification
└── SETUP_GUIDE.md          # This file
```

### 8.2 Key Directories

**src/components/**
- React UI components
- Organized by feature/function
- Each folder has index.ts for exports

**src/hooks/**
- Custom React hooks
- Zustand store hooks
- Reusable logic

**src/modules/**
- Business logic (non-React)
- Data loading
- Validation
- Sandbox management

**src/utils/**
- Pure utility functions
- No React dependencies
- Reusable helpers

**src/types/**
- TypeScript type definitions
- Zod schemas
- Shared interfaces

**src/config/**
- Application configuration
- Constants
- Environment-specific settings

**src/mocks/**
- Mock data for development
- Test fixtures

---

## 9. Development Workflow

### 9.1 Feature Development Process

**1. Create Feature Branch:**
```bash
git checkout -b feature/new-filter-option
```

**2. Make Changes:**
- Edit files in `src/`
- Add types if needed
- Create/update components
- Add tests

**3. Test Changes:**
```bash
npm run test
npm run lint
npm run format
```

**4. Build & Preview:**
```bash
npm run build
npm run preview
```

**5. Commit Changes:**
```bash
git add .
git commit -m "feat: add new filter option"
```

**6. Push & Create PR:**
```bash
git push origin feature/new-filter-option
# Create PR on GitHub/GitLab
```

### 9.2 Common Development Tasks

#### **Adding a New Component**

**1. Create Component File:**
```typescript
// src/components/gallery/NewComponent.tsx
import React from 'react';

interface NewComponentProps {
  // Props interface
}

export function NewComponent(props: NewComponentProps): JSX.Element {
  return (
    <div>
      {/* Component JSX */}
    </div>
  );
}
```

**2. Export from Index:**
```typescript
// src/components/gallery/index.ts
export { NewComponent } from './NewComponent';
```

**3. Add Tests:**
```typescript
// tests/unit/NewComponent.test.tsx
import { render, screen } from '@testing-library/react';
import { NewComponent } from '@/components/gallery/NewComponent';

describe('NewComponent', () => {
  it('renders correctly', () => {
    render(<NewComponent />);
    // Assertions
  });
});
```

#### **Adding a New Hook**

```typescript
// src/hooks/useCustomHook.ts
import { useState, useEffect } from 'react';

export function useCustomHook(initialValue: string) {
  const [value, setValue] = useState(initialValue);

  useEffect(() => {
    // Side effects
  }, [value]);

  return { value, setValue };
}
```

#### **Adding a New Utility**

```typescript
// src/utils/new-utility.ts
export function formatDate(date: Date): string {
  return date.toISOString().split('T')[0];
}
```

#### **Adding Configuration**

```typescript
// src/config/constants.ts
export const NEW_CONFIG_VALUE = 'value';
```

---

## 10. Troubleshooting

### 10.1 Common Issues

#### **Port Already in Use**

**Error:**
```
Error: Port 3000 is already in use
```

**Solutions:**

**Option 1: Kill Process**
```bash
# Find process on port 3000
lsof -ti:3000

# Kill process
kill -9 $(lsof -ti:3000)
```

**Option 2: Change Port**
```typescript
// vite.config.ts
server: {
  port: 8080
}
```

#### **Module Not Found**

**Error:**
```
Error: Cannot find module '@/components/GalleryCard'
```

**Solutions:**

**1. Check Import Path:**
```typescript
// Wrong
import { GalleryCard } from '@/components/gallery/GalleryCard';

// Correct
import { GalleryCard } from '@/components/gallery';
```

**2. Verify Alias:**
```typescript
// tsconfig.json & vite.config.ts must match
{
  "paths": {
    "@/*": ["./src/*"]
  }
}
```

**3. Restart Dev Server:**
```bash
Ctrl+C
npm run dev
```

#### **TypeScript Errors**

**Error:**
```
TS2322: Type 'string' is not assignable to type 'number'
```

**Solution:**
- Fix type mismatch
- Add type annotation
- Use type assertion (carefully)

```typescript
// Wrong
const count: number = "5";

// Correct
const count: number = 5;

// Or
const count: number = parseInt("5", 10);
```

#### **Build Failures**

**Error:**
```
✖ Build failed
```

**Solutions:**

**1. Clear Cache:**
```bash
rm -rf node_modules/.vite
npm run build
```

**2. Clean Build:**
```bash
rm -rf dist
npm run build
```

**3. Check TypeScript:**
```bash
npx tsc --noEmit
# Fix any errors shown
```

#### **Tests Failing**

**Error:**
```
✖ Test failed
```

**Solutions:**

**1. Run Single Test:**
```bash
npm run test path/to/test.ts
```

**2. Check Test Output:**
- Read error message carefully
- Check expected vs actual
- Verify test setup

**3. Update Snapshots:**
```bash
npm run test -- -u
```

### 10.2 Performance Issues

**Slow Dev Server:**

**Solution 1: Reduce File Watching**
```typescript
// vite.config.ts
server: {
  watch: {
    ignored: ['**/node_modules/**', '**/dist/**']
  }
}
```

**Solution 2: Increase Memory**
```bash
NODE_OPTIONS=--max-old-space-size=4096 npm run dev
```

**Slow Builds:**

**Solution 1: Disable Source Maps**
```typescript
// vite.config.ts
build: {
  sourcemap: false
}
```

**Solution 2: Use esbuild**
```typescript
build: {
  minify: 'esbuild'  // Faster than terser
}
```

### 10.3 Getting Help

**Documentation:**
- React: https://react.dev/
- Vite: https://vitejs.dev/
- TypeScript: https://www.typescriptlang.org/
- Zustand: https://github.com/pmndrs/zustand

**Debugging:**
- Use `console.log()` for quick debugging
- Use React DevTools for component inspection
- Use browser debugger for breakpoints
- Check Network tab for API issues

**Issues:**
- Check existing issues on GitHub
- Search Stack Overflow
- Ask in project discussions
- File new issue with details

---

## Quick Command Reference

```bash
# Development
npm run dev              # Start dev server
npm run build           # Production build
npm run preview         # Preview build

# Testing
npm run test            # Run tests
npm run test:ui         # Tests with UI
npm run coverage        # Coverage report

# Code Quality
npm run lint            # Lint code
npm run lint -- --fix   # Fix lint issues
npm run format          # Format code

# Type Checking
npx tsc --noEmit        # Check types

# Package Management
npm install             # Install dependencies
npm install <package>   # Add dependency
npm uninstall <package> # Remove dependency
npm update              # Update dependencies

# Clean
rm -rf node_modules     # Remove dependencies
rm -rf dist             # Remove build
rm -rf .vite            # Remove Vite cache
```

---

**End of Setup Guide**

For user-facing features, see `USER_GUIDE.md`
For technical specifications, see `FEATURE_SPECIFICATION.md`
