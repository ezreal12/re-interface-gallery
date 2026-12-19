# Code Style & Conventions

## TypeScript/React Standards
- **Naming**: PascalCase for components, camelCase for functions/variables
- **Imports**: ES6 modules, organized by: React, external libs, local code
- **Type Annotations**: Explicit types for component props and function returns
- **Functional Components**: Prefer hooks over class components
- **Props**: Use TypeScript interfaces for component props

## File Structure
- Components: `src/components/[ComponentName]/[ComponentName].tsx`
- Types: `src/types/[domain].ts`
- Utils: `src/utils/[utility].ts`
- Mocks: `src/mocks/[entity].ts`
- Styles: Co-located with components (CSS Modules or inline Tailwind)

## Best Practices
- No comments unless absolutely necessary
- Descriptive variable/function names
- Keep components small and focused
- Use composition over inheritance
- Extract reusable logic to custom hooks

## No Emojis
- Avoid emojis in code, comments, and documentation
