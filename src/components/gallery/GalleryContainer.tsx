import { useEffect, useCallback } from 'react';
import { SearchInput } from './SearchInput';
import { FilterBar } from './FilterBar';
import { GalleryGrid } from './GalleryGrid';
import { LoadingSpinner } from '../common/LoadingSpinner';
import { EmptyState } from '../common/EmptyState';
import { Button } from '../ui/Button';
import { useGalleryStore, selectPaginatedComponents, selectTotalPages } from '../../hooks/useGalleryStore';
import { useDetailStore } from '../../hooks/useDetailStore';
import { ComponentsLoader } from '../../modules/components-loader';
import type { ComponentMetadata } from '../../types/component';

export interface GalleryContainerHandlers {
  onAddComponent: (
    componentData: Omit<ComponentMetadata, 'id' | 'createdAt' | 'updatedAt'>
  ) => ComponentMetadata;
  onRemoveComponent: (id: string) => void;
  onUpdateComponent: (id: string, updates: Partial<ComponentMetadata>) => void;
}

export function GalleryContainer(): JSX.Element {
  const {
    isLoading,
    error,
    currentPage,
    setCurrentPage,
    setComponents,
    setLoading,
    setError,
    searchQuery,
    filters,
  } = useGalleryStore();

  const paginatedComponents = useGalleryStore(selectPaginatedComponents);
  const totalPages = useGalleryStore(selectTotalPages);
  const openModal = useDetailStore((state) => state.openModal);

  useEffect(() => {
    const loadComponents = async () => {
      setLoading(true);
      try {
        const components = await ComponentsLoader.loadComponents();
        setComponents(components);
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Failed to load components');
      }
    };

    loadComponents();
  }, [setComponents, setLoading, setError]);

  const handleSelectComponent = useCallback(
    (id: string) => {
      openModal(id);
    },
    [openModal]
  );

  const handlePreviousPage = useCallback(() => {
    if (currentPage > 1) {
      setCurrentPage(currentPage - 1);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  }, [currentPage, setCurrentPage]);

  const handleNextPage = useCallback(() => {
    if (currentPage < totalPages) {
      setCurrentPage(currentPage + 1);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  }, [currentPage, totalPages, setCurrentPage]);

  const handleClearFilters = useCallback(() => {
    useGalleryStore.getState().setFilters({ categories: [], tags: [] });
    useGalleryStore.getState().setSearchQuery('');
  }, []);


  const hasActiveFilters = filters.categories.length > 0 || filters.tags.length > 0 || searchQuery !== '';

  if (error) {
    return (
      <div className="container mx-auto px-4 py-8">
        <EmptyState
          title="Error Loading Components"
          description={error}
          action={{
            label: 'Try Again',
            onClick: () => window.location.reload(),
          }}
        />
      </div>
    );
  }

  if (isLoading) {
    return (
      <div className="container mx-auto px-4 py-8 flex items-center justify-center min-h-[400px]">
        <LoadingSpinner size="lg" text="Loading components..." />
      </div>
    );
  }

  return (
    <div className="container mx-auto px-4 py-8 space-y-6">
      <header className="space-y-2">
        <h1 className="text-3xl font-bold text-gray-900">Component Gallery</h1>
        <p className="text-gray-600">
          Browse and explore reusable UI components
        </p>
      </header>

      <div className="space-y-4">
        <SearchInput />
        <FilterBar />
      </div>

      {paginatedComponents.length === 0 ? (
        <EmptyState
          title={hasActiveFilters ? 'No components found' : 'No components available'}
          description={
            hasActiveFilters
              ? 'Try adjusting your search or filters'
              : 'There are no components to display'
          }
          action={
            hasActiveFilters
              ? {
                  label: 'Clear Filters',
                  onClick: handleClearFilters,
                }
              : undefined
          }
        />
      ) : (
        <>
          <GalleryGrid
            components={paginatedComponents}
            onSelectComponent={handleSelectComponent}
          />

          {totalPages > 1 && (
            <nav
              className="flex items-center justify-center gap-4 pt-8"
              aria-label="Pagination"
            >
              <Button
                onClick={handlePreviousPage}
                disabled={currentPage === 1}
                variant="secondary"
                size="md"
                aria-label="Previous page"
              >
                Previous
              </Button>

              <span className="text-sm text-gray-700">
                Page {currentPage} of {totalPages}
              </span>

              <Button
                onClick={handleNextPage}
                disabled={currentPage === totalPages}
                variant="secondary"
                size="md"
                aria-label="Next page"
              >
                Next
              </Button>
            </nav>
          )}
        </>
      )}
    </div>
  );
}
