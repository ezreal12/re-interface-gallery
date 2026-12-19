import { ComponentMetadata, ComponentCategory } from '../types/component';
import { FilterState } from '../types/app-state';
import { mockComponents } from './mock-components';

export interface FilterOption {
  value: string;
  label: string;
  count: number;
}

export interface SearchTestCase {
  query: string;
  description: string;
  expectedMatches: string[];
}

export const filterOptions = {
  categories: [
    { value: 'button', label: 'Button', count: 2 },
    { value: 'form', label: 'Form', count: 1 },
    { value: 'card', label: 'Card', count: 2 },
    { value: 'layout', label: 'Layout', count: 1 },
    { value: 'animation', label: 'Animation', count: 2 },
    { value: 'navigation', label: 'Navigation', count: 1 },
    { value: 'modal', label: 'Modal', count: 1 },
    { value: 'table', label: 'Table', count: 1 },
    { value: 'list', label: 'List', count: 1 },
  ] as FilterOption[],

  tags: [
    { value: 'css', label: 'CSS', count: 3 },
    { value: 'responsive', label: 'Responsive', count: 5 },
    { value: 'interactive', label: 'Interactive', count: 4 },
    { value: 'animation', label: 'Animation', count: 3 },
    { value: 'form', label: 'Form', count: 2 },
    { value: 'gradient', label: 'Gradient', count: 1 },
    { value: 'hover', label: 'Hover', count: 2 },
    { value: 'loading', label: 'Loading', count: 2 },
    { value: 'modal', label: 'Modal', count: 1 },
    { value: 'menu', label: 'Menu', count: 1 },
  ] as FilterOption[],

  authors: [
    { value: 'Sarah Chen', label: 'Sarah Chen', count: 1 },
    { value: 'Mike Johnson', label: 'Mike Johnson', count: 1 },
    { value: 'Emma Davis', label: 'Emma Davis', count: 1 },
    { value: 'Alex Rivera', label: 'Alex Rivera', count: 1 },
    { value: 'Taylor Kim', label: 'Taylor Kim', count: 1 },
    { value: 'Jordan Lee', label: 'Jordan Lee', count: 1 },
    { value: 'Casey Morgan', label: 'Casey Morgan', count: 1 },
    { value: 'Riley Patel', label: 'Riley Patel', count: 1 },
    { value: 'Sam Wilson', label: 'Sam Wilson', count: 1 },
    { value: 'Morgan Blake', label: 'Morgan Blake', count: 1 },
    { value: 'Alex Park', label: 'Alex Park', count: 1 },
    { value: 'Jamie Chen', label: 'Jamie Chen', count: 1 },
  ] as FilterOption[],
};

export const searchTestCases: SearchTestCase[] = [
  {
    query: 'button',
    description: 'Exact category match',
    expectedMatches: [
      '550e8400-e29b-41d4-a716-446655440001',
      '550e8400-e29b-41d4-a716-446655440010',
    ],
  },
  {
    query: 'gradient',
    description: 'Tag match',
    expectedMatches: ['550e8400-e29b-41d4-a716-446655440001'],
  },
  {
    query: 'responsive',
    description: 'Common tag match (multiple results)',
    expectedMatches: [
      '550e8400-e29b-41d4-a716-446655440002',
      '550e8400-e29b-41d4-a716-446655440003',
      '550e8400-e29b-41d4-a716-446655440004',
      '550e8400-e29b-41d4-a716-446655440006',
      '550e8400-e29b-41d4-a716-446655440008',
    ],
  },
  {
    query: 'login',
    description: 'Name partial match',
    expectedMatches: ['550e8400-e29b-41d4-a716-446655440002'],
  },
  {
    query: 'Sarah Chen',
    description: 'Author exact match',
    expectedMatches: ['550e8400-e29b-41d4-a716-446655440001'],
  },
  {
    query: 'animation',
    description: 'Category and tag match',
    expectedMatches: [
      '550e8400-e29b-41d4-a716-446655440005',
      '550e8400-e29b-41d4-a716-446655440010',
      '550e8400-e29b-41d4-a716-446655440012',
    ],
  },
  {
    query: 'card',
    description: 'Category match (multiple types)',
    expectedMatches: [
      '550e8400-e29b-41d4-a716-446655440003',
      '550e8400-e29b-41d4-a716-446655440011',
    ],
  },
  {
    query: 'modal overlay',
    description: 'Multi-word search',
    expectedMatches: ['550e8400-e29b-41d4-a716-446655440007'],
  },
  {
    query: 'nonexistent',
    description: 'No matches',
    expectedMatches: [],
  },
];

export const filterTestCases = [
  {
    description: 'Filter by single category',
    filter: {
      categories: ['button' as ComponentCategory],
      tags: [],
    } as FilterState,
    expectedCount: 2,
  },
  {
    description: 'Filter by multiple categories',
    filter: {
      categories: ['button' as ComponentCategory, 'form' as ComponentCategory],
      tags: [],
    } as FilterState,
    expectedCount: 3,
  },
  {
    description: 'Filter by single tag',
    filter: {
      categories: [],
      tags: ['responsive'],
    } as FilterState,
    expectedCount: 5,
  },
  {
    description: 'Filter by multiple tags',
    filter: {
      categories: [],
      tags: ['css', 'animation'],
    } as FilterState,
    expectedCount: 5,
  },
  {
    description: 'Filter by category and tag',
    filter: {
      categories: ['card' as ComponentCategory],
      tags: ['hover'],
    } as FilterState,
    expectedCount: 1,
  },
  {
    description: 'Filter with no matches',
    filter: {
      categories: ['button' as ComponentCategory],
      tags: ['table'],
    } as FilterState,
    expectedCount: 0,
  },
];

export const sortTestCases = [
  {
    description: 'Sort by name ascending',
    field: 'name' as const,
    order: 'asc' as const,
    expectedFirst: 'Checklist',
    expectedLast: 'Two Column Layout',
  },
  {
    description: 'Sort by name descending',
    field: 'name' as const,
    order: 'desc' as const,
    expectedFirst: 'Two Column Layout',
    expectedLast: 'Checklist',
  },
  {
    description: 'Sort by date ascending',
    field: 'createdAt' as const,
    order: 'asc' as const,
    expectedFirst: '550e8400-e29b-41d4-a716-446655440001',
    expectedLast: '550e8400-e29b-41d4-a716-446655440012',
  },
  {
    description: 'Sort by date descending',
    field: 'createdAt' as const,
    order: 'desc' as const,
    expectedFirst: '550e8400-e29b-41d4-a716-446655440012',
    expectedLast: '550e8400-e29b-41d4-a716-446655440001',
  },
  {
    description: 'Sort by author ascending',
    field: 'author' as const,
    order: 'asc' as const,
    expectedFirst: 'Alex Park',
    expectedLast: 'Taylor Kim',
  },
  {
    description: 'Sort by category ascending',
    field: 'category' as const,
    order: 'asc' as const,
    expectedFirst: 'animation',
    expectedLast: 'table',
  },
];

export const paginationTestCases = [
  {
    description: 'First page with 6 items per page',
    currentPage: 1,
    itemsPerPage: 6,
    totalItems: 12,
    expectedStart: 0,
    expectedEnd: 6,
    expectedTotalPages: 2,
  },
  {
    description: 'Second page with 6 items per page',
    currentPage: 2,
    itemsPerPage: 6,
    totalItems: 12,
    expectedStart: 6,
    expectedEnd: 12,
    expectedTotalPages: 2,
  },
  {
    description: 'First page with 12 items per page',
    currentPage: 1,
    itemsPerPage: 12,
    totalItems: 12,
    expectedStart: 0,
    expectedEnd: 12,
    expectedTotalPages: 1,
  },
  {
    description: 'Partial last page',
    currentPage: 2,
    itemsPerPage: 10,
    totalItems: 12,
    expectedStart: 10,
    expectedEnd: 12,
    expectedTotalPages: 2,
  },
];

export function getComponentsByCategory(category: ComponentCategory): ComponentMetadata[] {
  return mockComponents.filter((c) => c.category === category);
}

export function getComponentsByTag(tag: string): ComponentMetadata[] {
  return mockComponents.filter((c) => c.tags.includes(tag));
}

export function getComponentsByAuthor(author: string): ComponentMetadata[] {
  return mockComponents.filter((c) => c.author === author);
}

export function searchComponents(query: string): ComponentMetadata[] {
  const lowerQuery = query.toLowerCase();
  return mockComponents.filter(
    (c) =>
      c.name.toLowerCase().includes(lowerQuery) ||
      c.description.toLowerCase().includes(lowerQuery) ||
      c.tags.some((tag) => tag.toLowerCase().includes(lowerQuery)) ||
      c.category.toLowerCase().includes(lowerQuery) ||
      c.author.toLowerCase().includes(lowerQuery)
  );
}

export function filterComponents(filter: FilterState): ComponentMetadata[] {
  return mockComponents.filter((component) => {
    const categoryMatch =
      filter.categories.length === 0 || filter.categories.includes(component.category);

    const tagMatch =
      filter.tags.length === 0 ||
      filter.tags.some((tag) => component.tags.includes(tag));

    const authorMatch = !filter.author || component.author === filter.author;

    const dateFromMatch =
      !filter.dateFrom || new Date(component.createdAt) >= new Date(filter.dateFrom);

    const dateToMatch =
      !filter.dateTo || new Date(component.createdAt) <= new Date(filter.dateTo);

    return categoryMatch && tagMatch && authorMatch && dateFromMatch && dateToMatch;
  });
}

export function getComponentStats() {
  const categoryCounts = mockComponents.reduce((acc, component) => {
    acc[component.category] = (acc[component.category] || 0) + 1;
    return acc;
  }, {} as Record<ComponentCategory, number>);

  const tagCounts = mockComponents.reduce((acc, component) => {
    component.tags.forEach((tag) => {
      acc[tag] = (acc[tag] || 0) + 1;
    });
    return acc;
  }, {} as Record<string, number>);

  const authorCounts = mockComponents.reduce((acc, component) => {
    acc[component.author] = (acc[component.author] || 0) + 1;
    return acc;
  }, {} as Record<string, number>);

  return {
    total: mockComponents.length,
    categories: categoryCounts,
    tags: tagCounts,
    authors: authorCounts,
  };
}
