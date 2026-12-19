import type { ComponentMetadata, FilterCriteria, PaginatedResult } from '../types/component';
import { validateComponentMetadata } from './component-validator';
import { mockComponents } from '../mocks/mock-components';

class ComponentsLoaderClass {
  private components: ComponentMetadata[] = [];
  private isLoaded: boolean = false;

  /**
   * Loads all components from mock data
   * @returns Promise resolving to array of component metadata
   */
  async loadComponents(): Promise<ComponentMetadata[]> {
    if (this.isLoaded) {
      return this.components;
    }

    try {
      this.components = await this.fetchMockComponents();
      this.isLoaded = true;
      console.log(`[ComponentsLoader] Successfully loaded ${this.components.length} components`);
      return this.components;
    } catch (error) {
      console.error('[ComponentsLoader] Error loading components:', error instanceof Error ? error.message : error);
      this.isLoaded = false;
      throw error;
    }
  }

  /**
   * Gets a component by its ID
   * @param id - Component ID
   * @returns Component metadata or null if not found
   */
  getComponentById(id: string): ComponentMetadata | null {
    return this.components.find(comp => comp.id === id) || null;
  }

  /**
   * Filters components based on criteria
   * @param filters - Filter criteria
   * @returns Filtered array of components
   */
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

    if (filters.type) {
      result = result.filter(comp => comp.type === filters.type);
    }

    if (filters.author) {
      result = result.filter(comp => comp.author === filters.author);
    }

    if (filters.minStars !== undefined) {
      result = result.filter(comp => (comp.stars ?? 0) >= filters.minStars!);
    }

    return result;
  }

  /**
   * Searches components by query string
   * @param query - Search query
   * @returns Array of matching components
   */
  searchComponents(query: string): ComponentMetadata[] {
    if (!query || query.trim().length === 0) {
      return this.components;
    }

    const lowerQuery = query.toLowerCase();

    return this.components.filter(comp => {
      return (
        comp.name.toLowerCase().includes(lowerQuery) ||
        comp.description.toLowerCase().includes(lowerQuery) ||
        comp.tags.some(tag => tag.toLowerCase().includes(lowerQuery)) ||
        comp.category.toLowerCase().includes(lowerQuery) ||
        comp.author.toLowerCase().includes(lowerQuery)
      );
    });
  }

  /**
   * Gets components by tag
   * @param tag - Tag to filter by
   * @returns Array of components with the tag
   */
  getComponentsByTag(tag: string): ComponentMetadata[] {
    return this.components.filter(comp => comp.tags.includes(tag));
  }

  /**
   * Gets components by category
   * @param category - Category to filter by
   * @returns Array of components in the category
   */
  getComponentsByCategory(category: string): ComponentMetadata[] {
    return this.components.filter(comp => comp.category === category);
  }

  /**
   * Gets components by author
   * @param author - Author name
   * @returns Array of components by the author
   */
  getComponentsByAuthor(author: string): ComponentMetadata[] {
    return this.components.filter(comp => comp.author === author);
  }

  /**
   * Paginates components
   * @param components - Array of components to paginate
   * @param page - Page number (1-based)
   * @param pageSize - Number of items per page
   * @returns Paginated result
   */
  paginateComponents(
    components: ComponentMetadata[],
    page: number,
    pageSize: number
  ): PaginatedResult<ComponentMetadata> {
    const totalItems = components.length;
    const totalPages = Math.ceil(totalItems / pageSize);
    const currentPage = Math.max(1, Math.min(page, totalPages));
    const startIndex = (currentPage - 1) * pageSize;
    const endIndex = startIndex + pageSize;

    return {
      items: components.slice(startIndex, endIndex),
      currentPage,
      totalPages,
      totalItems,
      pageSize,
      hasNextPage: currentPage < totalPages,
      hasPreviousPage: currentPage > 1,
    };
  }

  /**
   * Gets all unique tags from components
   * @returns Array of unique tags
   */
  getAllTags(): string[] {
    const tagsSet = new Set<string>();
    this.components.forEach(comp => {
      comp.tags.forEach(tag => tagsSet.add(tag));
    });
    return Array.from(tagsSet).sort();
  }

  /**
   * Gets all unique categories from components
   * @returns Array of unique categories
   */
  getAllCategories(): string[] {
    const categoriesSet = new Set<string>();
    this.components.forEach(comp => {
      categoriesSet.add(comp.category);
    });
    return Array.from(categoriesSet).sort();
  }

  /**
   * Gets all unique authors from components
   * @returns Array of unique authors
   */
  getAllAuthors(): string[] {
    const authorsSet = new Set<string>();
    this.components.forEach(comp => {
      authorsSet.add(comp.author);
    });
    return Array.from(authorsSet).sort();
  }

  /**
   * Sorts components by specified field
   * @param components - Array of components to sort
   * @param sortBy - Field to sort by
   * @param order - Sort order ('asc' or 'desc')
   * @returns Sorted array of components
   */
  sortComponents(
    components: ComponentMetadata[],
    sortBy: keyof ComponentMetadata,
    order: 'asc' | 'desc' = 'asc'
  ): ComponentMetadata[] {
    const sorted = [...components].sort((a, b) => {
      const aValue = a[sortBy];
      const bValue = b[sortBy];

      if (typeof aValue === 'string' && typeof bValue === 'string') {
        return order === 'asc'
          ? aValue.localeCompare(bValue)
          : bValue.localeCompare(aValue);
      }

      if (typeof aValue === 'number' && typeof bValue === 'number') {
        return order === 'asc' ? aValue - bValue : bValue - aValue;
      }

      return 0;
    });

    return sorted;
  }

  /**
   * Clears loaded components cache
   */
  clearCache(): void {
    this.components = [];
    this.isLoaded = false;
  }

  /**
   * Gets total number of loaded components
   * @returns Number of components
   */
  getTotalCount(): number {
    return this.components.length;
  }

  /**
   * Fetches mock component data
   * @returns Promise resolving to mock components
   */
  private async fetchMockComponents(): Promise<ComponentMetadata[]> {
    return new Promise((resolve, reject) => {
      setTimeout(() => {
        try {
          const validatedData = mockComponents.map((item) => {
            const result = validateComponentMetadata(item);
            if (!result.isValid) {
              throw new Error(
                `Invalid component "${item.name}": ${result.errors?.map(e => {
                  return typeof e === 'string' ? e : (e as any).message;
                }).join(', ')}`
              );
            }
            return item;
          });
          resolve(validatedData as ComponentMetadata[]);
        } catch (error) {
          console.error('[ComponentsLoader] Validation error:', error);
          reject(error);
        }
      }, 100);
    });
  }
}

export const ComponentsLoader = new ComponentsLoaderClass();
