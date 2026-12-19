import { useCallback } from 'react';
import { Button } from '../ui/Button';
import { useGalleryStore, selectAllTags, selectAllCategories } from '../../hooks/useGalleryStore';
import type { ComponentCategory } from '../../types/component';

export function FilterBar(): JSX.Element {
  const filters = useGalleryStore((state) => state.filters);
  const setFilters = useGalleryStore((state) => state.setFilters);
  const allTags = useGalleryStore(selectAllTags);
  const allCategories = useGalleryStore(selectAllCategories);

  const handleTagToggle = useCallback((tag: string) => {
    const newTags = filters.tags.includes(tag)
      ? filters.tags.filter((t) => t !== tag)
      : [...filters.tags, tag];
    setFilters({ tags: newTags });
  }, [filters.tags, setFilters]);

  const handleCategoryToggle = useCallback((category: ComponentCategory) => {
    const newCategories = filters.categories.includes(category)
      ? filters.categories.filter((c) => c !== category)
      : [...filters.categories, category];
    setFilters({ categories: newCategories });
  }, [filters.categories, setFilters]);

  const handleClearAll = useCallback(() => {
    setFilters({ categories: [], tags: [] });
  }, [setFilters]);

  const hasActiveFilters = filters.categories.length > 0 || filters.tags.length > 0;

  return (
    <div className="bg-white border border-gray-200 rounded-lg p-4 space-y-4">
      <div className="flex items-center justify-between">
        <h3 className="text-lg font-semibold text-gray-900">Filters</h3>
        {hasActiveFilters && (
          <Button
            onClick={handleClearAll}
            variant="ghost"
            size="sm"
            aria-label="Clear all filters"
          >
            Clear All
          </Button>
        )}
      </div>

      <div className="space-y-4">
        {allCategories.length > 0 && (
          <div>
            <h4 className="text-sm font-medium text-gray-700 mb-2">Categories</h4>
            <div className="flex flex-wrap gap-2">
              {allCategories.map((category) => {
                const isActive = filters.categories.includes(category);
                return (
                  <button
                    key={category}
                    onClick={() => handleCategoryToggle(category)}
                    className={`px-3 py-1 rounded-full text-sm font-medium transition-colors ${
                      isActive
                        ? 'bg-blue-600 text-white'
                        : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                    }`}
                    aria-pressed={isActive}
                    type="button"
                  >
                    {category}
                  </button>
                );
              })}
            </div>
          </div>
        )}

        {allTags.length > 0 && (
          <div>
            <h4 className="text-sm font-medium text-gray-700 mb-2">Tags</h4>
            <div className="flex flex-wrap gap-2">
              {allTags.map((tag) => {
                const isActive = filters.tags.includes(tag);
                return (
                  <button
                    key={tag}
                    onClick={() => handleTagToggle(tag)}
                    className={`px-3 py-1 rounded-full text-sm font-medium transition-colors ${
                      isActive
                        ? 'bg-green-600 text-white'
                        : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                    }`}
                    aria-pressed={isActive}
                    type="button"
                  >
                    {tag}
                  </button>
                );
              })}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
