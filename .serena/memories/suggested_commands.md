# Development Commands

## Project Setup (React + TypeScript)
```bash
npm install
npm run dev      # Start development server
```

## Code Quality
```bash
npm run lint     # Run ESLint
npm run type-check  # Run TypeScript type checking
npm run format   # Format code (Prettier)
```

## Testing
```bash
npm test         # Run unit tests
npm run test:e2e # Run E2E tests (if configured)
```

## Build
```bash
npm run build    # Production build
npm run preview  # Preview production build
```

## Common Development Tasks
- Add component: Create new file in `src/components/`
- Update mock data: Modify `src/mocks/` files
- Add styles: Use component-scoped CSS Modules or Tailwind
- Test component: `npm test -- ComponentName`
