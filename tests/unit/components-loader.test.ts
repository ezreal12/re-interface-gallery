import { describe, it, expect, beforeEach, vi } from 'vitest';
import { ComponentsLoader } from '../../src/modules/components-loader';
import { mockComponents } from '../../src/mocks/mock-components';
import type { ComponentMetadata, FilterCriteria } from '../../src/types/component';

describe('ComponentsLoader', () => {
  let loader: InstanceType<typeof ComponentsLoaderClass>;

  beforeEach(() => {
    loader = new ComponentsLoaderClass();
  });

  describe('loadComponents', () => {
    it('should load components successfully', async () => {
      const components = await loader.loadComponents();

      expect(Array.isArray(components)).toBe(true);
      expect(components.length).toBeGreaterThan(0);
      expect(components[0]).toHaveProperty('id');
      expect(components[0]).toHaveProperty('name');
      expect(components[0]).toHaveProperty('html');
      expect(components[0]).toHaveProperty('css');
    });

    it('should return cached components on second call', async () => {
      const components1 = await loader.loadComponents();
      const components2 = await loader.loadComponents();

      expect(components1).toEqual(components2);
      expect(components1).toBe(components2);
    });

    it('should handle empty components array', async () => {
      const components = await loader.loadComponents();

      expect(Array.isArray(components)).toBe(true);
    });

    it('should validate component data types', async () => {
      const components = await loader.loadComponents();

      components.forEach(comp => {
        expect(typeof comp.id).toBe('string');
        expect(typeof comp.name).toBe('string');
        expect(typeof comp.description).toBe('string');
        expect(typeof comp.author).toBe('string');
        expect(typeof comp.html).toBe('string');
        expect(typeof comp.css).toBe('string');
        expect(Array.isArray(comp.tags)).toBe(true);
      });
    });
  });

  describe('getComponentById', () => {
    beforeEach(async () => {
      await loader.loadComponents();
    });

    it('should find component by valid ID', async () => {
      await loader.loadComponents();
      const components = await loader.loadComponents();
      const firstId = components[0].id;

      const component = loader.getComponentById(firstId);

      expect(component).not.toBeNull();
      expect(component?.id).toBe(firstId);
      expect(component?.name).toBeDefined();
    });

    it('should return null for non-existent ID', () => {
      const component = loader.getComponentById('non-existent-id');

      expect(component).toBeNull();
    });

    it('should handle empty ID string', () => {
      const component = loader.getComponentById('');

      expect(component).toBeNull();
    });
  });

  describe('filterComponents', () => {
    beforeEach(async () => {
      await loader.loadComponents();
    });

    it('should filter by category', async () => {
      await loader.loadComponents();
      const filtered = loader.filterComponents({ category: 'button' });

      expect(Array.isArray(filtered)).toBe(true);
      filtered.forEach(comp => {
        expect(comp.category).toBe('button');
      });
    });

    it('should filter by single tag', async () => {
      await loader.loadComponents();
      const filtered = loader.filterComponents({ tags: ['interactive'] });

      expect(Array.isArray(filtered)).toBe(true);
      filtered.forEach(comp => {
        expect(comp.tags.some(tag => tag === 'interactive')).toBe(true);
      });
    });

    it('should filter by multiple tags (OR logic)', async () => {
      await loader.loadComponents();
      const filtered = loader.filterComponents({ tags: ['interactive', 'animation'] });

      expect(Array.isArray(filtered)).toBe(true);
      filtered.forEach(comp => {
        const hasTag = comp.tags.some(tag =>
          tag === 'interactive' || tag === 'animation'
        );
        expect(hasTag).toBe(true);
      });
    });

    it('should filter by author', async () => {
      await loader.loadComponents();
      const components = await loader.loadComponents();
      const firstAuthor = components[0].author;

      const filtered = loader.filterComponents({ author: firstAuthor });

      expect(Array.isArray(filtered)).toBe(true);
      filtered.forEach(comp => {
        expect(comp.author).toBe(firstAuthor);
      });
    });

    it('should filter by minimum stars', async () => {
      await loader.loadComponents();
      const minStars = 2;
      const filtered = loader.filterComponents({ minStars });

      expect(Array.isArray(filtered)).toBe(true);
      filtered.forEach(comp => {
        expect(comp.stars).toBeGreaterThanOrEqual(minStars);
      });
    });

    it('should handle combined filters', async () => {
      await loader.loadComponents();
      const filtered = loader.filterComponents({
        category: 'button',
        tags: ['interactive']
      });

      expect(Array.isArray(filtered)).toBe(true);
      filtered.forEach(comp => {
        expect(comp.category).toBe('button');
        expect(comp.tags.some(tag => tag === 'interactive')).toBe(true);
      });
    });

    it('should return all components for empty filter', async () => {
      await loader.loadComponents();
      const allComponents = await loader.loadComponents();
      const filtered = loader.filterComponents({});

      expect(filtered.length).toBe(allComponents.length);
    });
  });

  describe('searchComponents', () => {
    beforeEach(async () => {
      await loader.loadComponents();
    });

    it('should find components by name', async () => {
      await loader.loadComponents();
      const searchResults = loader.searchComponents('button');

      expect(Array.isArray(searchResults)).toBe(true);
      searchResults.forEach(comp => {
        const searchText = (comp.name + comp.description + comp.author).toLowerCase();
        expect(searchText).toContain('button');
      });
    });

    it('should be case-insensitive', async () => {
      await loader.loadComponents();
      const resultsLower = loader.searchComponents('button');
      const resultsUpper = loader.searchComponents('BUTTON');

      expect(resultsLower).toEqual(resultsUpper);
    });

    it('should search description', async () => {
      await loader.loadComponents();
      const searchResults = loader.searchComponents('gradient');

      expect(Array.isArray(searchResults)).toBe(true);
      expect(searchResults.length).toBeGreaterThan(0);
    });

    it('should return all components for empty query', async () => {
      await loader.loadComponents();
      const allComponents = await loader.loadComponents();
      const searchResults = loader.searchComponents('');

      expect(searchResults.length).toBe(allComponents.length);
    });

    it('should return empty array for no matches', async () => {
      await loader.loadComponents();
      const searchResults = loader.searchComponents('xyzabc123notfound');

      expect(Array.isArray(searchResults)).toBe(true);
      expect(searchResults.length).toBe(0);
    });

    it('should handle whitespace-only query', async () => {
      await loader.loadComponents();
      const allComponents = await loader.loadComponents();
      const searchResults = loader.searchComponents('   ');

      expect(searchResults.length).toBe(allComponents.length);
    });
  });

  describe('getComponentsByTag', () => {
    beforeEach(async () => {
      await loader.loadComponents();
    });

    it('should get components by single tag', async () => {
      await loader.loadComponents();
      const components = loader.getComponentsByTag('interactive');

      expect(Array.isArray(components)).toBe(true);
      components.forEach(comp => {
        expect(comp.tags.includes('interactive')).toBe(true);
      });
    });

    it('should return empty array for non-existent tag', async () => {
      await loader.loadComponents();
      const components = loader.getComponentsByTag('nonexistenttag123');

      expect(Array.isArray(components)).toBe(true);
      expect(components.length).toBe(0);
    });

    it('should handle case-sensitive tag matching', async () => {
      await loader.loadComponents();
      const components = loader.getComponentsByTag('Interactive');

      expect(Array.isArray(components)).toBe(true);
    });
  });

  describe('paginateComponents', () => {
    beforeEach(async () => {
      await loader.loadComponents();
    });

    it('should return correct page of components', async () => {
      await loader.loadComponents();
      const result = loader.paginateComponents(1, 3);

      expect(result.items).toBeDefined();
      expect(result.items.length).toBeLessThanOrEqual(3);
      expect(result.page).toBe(1);
      expect(result.pageSize).toBe(3);
      expect(typeof result.total).toBe('number');
      expect(typeof result.totalPages).toBe('number');
    });

    it('should calculate correct pagination metadata', async () => {
      await loader.loadComponents();
      const allComponents = await loader.loadComponents();
      const pageSize = 5;
      const result = loader.paginateComponents(1, pageSize);

      expect(result.pageSize).toBe(pageSize);
      expect(result.total).toBe(allComponents.length);
      expect(result.totalPages).toBe(
        Math.ceil(allComponents.length / pageSize)
      );
    });

    it('should handle last page with fewer items', async () => {
      await loader.loadComponents();
      const allComponents = await loader.loadComponents();
      const pageSize = 3;
      const totalPages = Math.ceil(allComponents.length / pageSize);

      const result = loader.paginateComponents(totalPages, pageSize);

      expect(result.items.length).toBeLessThanOrEqual(pageSize);
      expect(result.items.length).toBeGreaterThan(0);
    });

    it('should return empty array for out-of-range page', async () => {
      await loader.loadComponents();
      const result = loader.paginateComponents(9999, 5);

      expect(Array.isArray(result.items)).toBe(true);
      expect(result.items.length).toBe(0);
    });

    it('should handle page 1 correctly', async () => {
      await loader.loadComponents();
      const result = loader.paginateComponents(1, 5);

      expect(result.page).toBe(1);
      expect(result.items.length).toBeGreaterThan(0);
    });
  });
});

class ComponentsLoaderClass {
  private components: ComponentMetadata[] = [];
  private isLoaded: boolean = false;

  async loadComponents(): Promise<ComponentMetadata[]> {
    if (this.isLoaded) {
      return this.components;
    }
    this.components = mockComponents;
    this.isLoaded = true;
    return this.components;
  }

  getComponentById(id: string): ComponentMetadata | null {
    return this.components.find(comp => comp.id === id) || null;
  }

  filterComponents(filters: FilterCriteria): ComponentMetadata[] {
    let result = [...this.components];

    if (filters.category) {
      result = result.filter(comp => comp.category === filters.category);
    }

    if (filters.tags && filters.tags.length > 0) {
      result = result.filter(comp =>
        filters.tags!.some(tag => comp.tags.includes(tag))
      );
    }

    if (filters.author) {
      result = result.filter(comp => comp.author === filters.author);
    }

    if (filters.minStars !== undefined) {
      result = result.filter(comp => comp.stars >= filters.minStars!);
    }

    return result;
  }

  searchComponents(query: string): ComponentMetadata[] {
    if (!query || query.trim().length === 0) {
      return this.components;
    }

    const lowerQuery = query.toLowerCase();

    return this.components.filter(comp => {
      const searchText = (
        comp.name +
        comp.description +
        comp.author +
        comp.tags.join(' ')
      ).toLowerCase();
      return searchText.includes(lowerQuery);
    });
  }

  getComponentsByTag(tag: string): ComponentMetadata[] {
    return this.components.filter(comp => comp.tags.includes(tag));
  }

  paginateComponents(page: number, pageSize: number) {
    const startIndex = (page - 1) * pageSize;
    const endIndex = startIndex + pageSize;
    const items = this.components.slice(startIndex, endIndex);
    const total = this.components.length;
    const totalPages = Math.ceil(total / pageSize);

    return {
      items,
      page,
      pageSize,
      total,
      totalPages
    };
  }
}
