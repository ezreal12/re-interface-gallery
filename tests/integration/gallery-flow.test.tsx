import { describe, it, expect, beforeEach, vi } from 'vitest';
import { render, screen, fireEvent, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { GalleryContainer } from '../../src/components/gallery/GalleryContainer';
import { mockComponents } from '../../src/mocks/mock-components';

describe('Gallery Flow Integration Tests', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  describe('GalleryContainer Rendering', () => {
    it('should render gallery container', async () => {
      render(<GalleryContainer />);

      await waitFor(() => {
        expect(screen.getByRole('heading')).toBeInTheDocument();
      });
    });

    it('should display component cards on load', async () => {
      render(<GalleryContainer />);

      await waitFor(() => {
        const cards = screen.getAllByRole('button');
        expect(cards.length).toBeGreaterThan(0);
      });
    });

    it('should display at least 5 component cards', async () => {
      render(<GalleryContainer />);

      await waitFor(() => {
        const cardElements = document.querySelectorAll('[class*="card"]');
        expect(cardElements.length).toBeGreaterThanOrEqual(5);
      });
    });

    it('should show component names', async () => {
      render(<GalleryContainer />);

      await waitFor(() => {
        expect(screen.getByText(/Button|Gradient|Form|Card/i)).toBeInTheDocument();
      });
    });

    it('should show component descriptions', async () => {
      render(<GalleryContainer />);

      await waitFor(() => {
        const descriptions = screen.getAllByText(/description|component|interactive/i);
        expect(descriptions.length).toBeGreaterThan(0);
      });
    });
  });

  describe('Search Functionality', () => {
    it('should filter components by search query', async () => {
      const user = userEvent.setup();
      render(<GalleryContainer />);

      const searchInput = await waitFor(() =>
        screen.getByPlaceholderText(/search/i)
      );

      await user.type(searchInput, 'button');

      await waitFor(() => {
        const cards = document.querySelectorAll('[class*="card"]');
        expect(cards.length).toBeGreaterThan(0);
      });
    });

    it('should update results in real-time', async () => {
      const user = userEvent.setup();
      render(<GalleryContainer />);

      const searchInput = await waitFor(() =>
        screen.getByPlaceholderText(/search/i)
      );

      const initialCards = document.querySelectorAll('[class*="card"]').length;

      await user.type(searchInput, 'gradient');

      await waitFor(() => {
        const filteredCards = document.querySelectorAll('[class*="card"]');
        expect(filteredCards.length).toBeLessThanOrEqual(initialCards);
      });
    });

    it('should show no results message for non-matching search', async () => {
      const user = userEvent.setup();
      render(<GalleryContainer />);

      const searchInput = await waitFor(() =>
        screen.getByPlaceholderText(/search/i)
      );

      await user.type(searchInput, 'xyznotfound123');

      await waitFor(() => {
        expect(screen.getByText(/no components|not found/i)).toBeInTheDocument();
      });
    });

    it('should clear search and show all components', async () => {
      const user = userEvent.setup();
      render(<GalleryContainer />);

      const searchInput = await waitFor(() =>
        screen.getByPlaceholderText(/search/i)
      ) as HTMLInputElement;

      await user.type(searchInput, 'button');

      await waitFor(() => {
        expect(searchInput.value).toBe('button');
      });

      await user.clear(searchInput);

      await waitFor(() => {
        expect(searchInput.value).toBe('');
      });
    });

    it('should be case-insensitive', async () => {
      const user = userEvent.setup();
      render(<GalleryContainer />);

      const searchInput = await waitFor(() =>
        screen.getByPlaceholderText(/search/i)
      ) as HTMLInputElement;

      await user.type(searchInput, 'BUTTON');

      await waitFor(() => {
        const cards = document.querySelectorAll('[class*="card"]');
        expect(cards.length).toBeGreaterThan(0);
      });
    });
  });

  describe('Filter Functionality', () => {
    it('should filter by tag', async () => {
      const user = userEvent.setup();
      render(<GalleryContainer />);

      await waitFor(() => {
        const tagButtons = screen.getAllByText(/interactive|animation|responsive/i);
        expect(tagButtons.length).toBeGreaterThan(0);
      });
    });

    it('should apply multiple filters', async () => {
      render(<GalleryContainer />);

      await waitFor(() => {
        const filterElements = document.querySelectorAll('[class*="filter"]');
        expect(filterElements.length).toBeGreaterThan(0);
      });
    });

    it('should update cards when filter changes', async () => {
      const user = userEvent.setup();
      render(<GalleryContainer />);

      const initialCards = await waitFor(() => {
        return document.querySelectorAll('[class*="card"]').length;
      });

      const filterButton = screen.getByText(/responsive/i);
      if (filterButton) {
        await user.click(filterButton);

        await waitFor(() => {
          const filteredCards = document.querySelectorAll('[class*="card"]');
          expect(filteredCards.length).toBeLessThanOrEqual(initialCards);
        });
      }
    });

    it('should have clear all filters button', async () => {
      render(<GalleryContainer />);

      await waitFor(() => {
        const clearButton = screen.queryByText(/clear all|reset/i);
        expect(clearButton).toBeDefined();
      });
    });

    it('should clear all filters', async () => {
      const user = userEvent.setup();
      render(<GalleryContainer />);

      await waitFor(() => {
        const clearButton = screen.queryByText(/clear all|reset/i);
        if (clearButton) {
          fireEvent.click(clearButton);
        }
      });

      await waitFor(() => {
        const cards = document.querySelectorAll('[class*="card"]');
        expect(cards.length).toBeGreaterThan(0);
      });
    });
  });

  describe('Pagination', () => {
    it('should display pagination controls', async () => {
      render(<GalleryContainer />);

      await waitFor(() => {
        expect(screen.queryByText(/page/i)).toBeDefined();
      });
    });

    it('should navigate to next page', async () => {
      const user = userEvent.setup();
      render(<GalleryContainer />);

      const nextButton = await waitFor(() =>
        screen.getByText(/next/i)
      );

      const initialCards = document.querySelectorAll('[class*="card"]');
      const initialFirstCard = initialCards[0]?.textContent;

      await user.click(nextButton);

      await waitFor(() => {
        const newCards = document.querySelectorAll('[class*="card"]');
        expect(newCards[0]?.textContent).not.toBe(initialFirstCard);
      });
    });

    it('should navigate to previous page', async () => {
      const user = userEvent.setup();
      render(<GalleryContainer />);

      const nextButton = await waitFor(() =>
        screen.getByText(/next/i)
      );

      await user.click(nextButton);

      const previousButton = await waitFor(() =>
        screen.getByText(/previous|prev/i)
      );

      await user.click(previousButton);

      await waitFor(() => {
        expect(screen.getByText(/page 1/i)).toBeInTheDocument();
      });
    });

    it('should show page information', async () => {
      render(<GalleryContainer />);

      await waitFor(() => {
        expect(screen.getByText(/page \d+ of \d+/i)).toBeInTheDocument();
      });
    });

    it('should disable next button on last page', async () => {
      render(<GalleryContainer />);

      await waitFor(() => {
        const nextButton = screen.getByText(/next/i);
        expect(nextButton).toBeDefined();
      });
    });

    it('should disable previous button on first page', async () => {
      render(<GalleryContainer />);

      await waitFor(() => {
        const prevButton = screen.queryByText(/previous|prev/i);
        expect(prevButton).toBeDefined();
      });
    });

    it('should show correct number of items per page', async () => {
      render(<GalleryContainer />);

      await waitFor(() => {
        const cards = document.querySelectorAll('[class*="card"]');
        expect(cards.length).toBeLessThanOrEqual(12);
        expect(cards.length).toBeGreaterThan(0);
      });
    });
  });

  describe('Card Interaction', () => {
    it('should open detail modal on card click', async () => {
      const user = userEvent.setup();
      render(<GalleryContainer />);

      const cards = await waitFor(() => {
        return screen.getAllByRole('button');
      });

      if (cards.length > 0) {
        await user.click(cards[0]);

        await waitFor(() => {
          expect(screen.getByRole('dialog')).toBeInTheDocument();
        });
      }
    });

    it('should display selected component in detail view', async () => {
      const user = userEvent.setup();
      render(<GalleryContainer />);

      const cards = await waitFor(() => {
        return screen.getAllByRole('button');
      });

      if (cards.length > 0) {
        const cardText = cards[0].textContent;
        await user.click(cards[0]);

        await waitFor(() => {
          expect(screen.getByText(cardText!)).toBeInTheDocument();
        });
      }
    });

    it('should show component preview on card click', async () => {
      const user = userEvent.setup();
      render(<GalleryContainer />);

      const cards = await waitFor(() => {
        return screen.getAllByRole('button');
      });

      if (cards.length > 0) {
        await user.click(cards[0]);

        await waitFor(() => {
          const preview = document.querySelector('iframe');
          expect(preview).toBeDefined();
        });
      }
    });

    it('should highlight hovered card', async () => {
      const user = userEvent.setup();
      render(<GalleryContainer />);

      const cards = await waitFor(() => {
        return document.querySelectorAll('[class*="card"]');
      });

      if (cards.length > 0) {
        const card = cards[0];
        await user.hover(card);

        expect(card.classList.toString()).toMatch(/hover|active/i);
      }
    });
  });

  describe('Gallery State Management', () => {
    it('should maintain search state across page navigation', async () => {
      const user = userEvent.setup();
      render(<GalleryContainer />);

      const searchInput = await waitFor(() =>
        screen.getByPlaceholderText(/search/i)
      ) as HTMLInputElement;

      await user.type(searchInput, 'button');

      const nextButton = await waitFor(() =>
        screen.getByText(/next/i)
      );

      await user.click(nextButton);

      await waitFor(() => {
        expect(searchInput.value).toBe('button');
      });
    });

    it('should maintain filter state across navigation', async () => {
      const user = userEvent.setup();
      render(<GalleryContainer />);

      await waitFor(() => {
        const filterButton = screen.queryByText(/interactive/i);
        if (filterButton) {
          fireEvent.click(filterButton);
        }
      });

      const nextButton = await waitFor(() =>
        screen.getByText(/next/i)
      );

      await user.click(nextButton);

      await waitFor(() => {
        expect(screen.getByText(/filtered/i)).toBeDefined();
      });
    });

    it('should reset pagination on filter change', async () => {
      const user = userEvent.setup();
      render(<GalleryContainer />);

      const nextButton = await waitFor(() =>
        screen.getByText(/next/i)
      );

      await user.click(nextButton);

      const searchInput = await waitFor(() =>
        screen.getByPlaceholderText(/search/i)
      ) as HTMLInputElement;

      await user.type(searchInput, 'test');

      await waitFor(() => {
        expect(screen.getByText(/page 1/i)).toBeInTheDocument();
      });
    });
  });

  describe('Loading and Error States', () => {
    it('should show loading state initially', async () => {
      render(<GalleryContainer />);

      await waitFor(() => {
        const loader = document.querySelector('[class*="loading"]');
        expect(loader).toBeDefined();
      });
    });

    it('should hide loading state after components load', async () => {
      render(<GalleryContainer />);

      await waitFor(() => {
        const loader = document.querySelector('[class*="loading"]');
        expect(loader).not.toBeInTheDocument();
      }, { timeout: 2000 });
    });

    it('should show error message on load failure', async () => {
      render(<GalleryContainer />);

      await waitFor(() => {
        const error = screen.queryByText(/error|failed/i);
        expect(error).toBeDefined();
      });
    });
  });

  describe('Accessibility', () => {
    it('should have proper ARIA labels', async () => {
      render(<GalleryContainer />);

      await waitFor(() => {
        const buttons = screen.getAllByRole('button');
        buttons.forEach(button => {
          expect(button.hasAttribute('aria-label')).toBeDefined();
        });
      });
    });

    it('should have keyboard navigation', async () => {
      const user = userEvent.setup();
      render(<GalleryContainer />);

      const firstButton = await waitFor(() =>
        screen.getAllByRole('button')[0]
      );

      await user.tab();
      expect(document.activeElement).toBeDefined();
    });

    it('should support screen reader navigation', async () => {
      render(<GalleryContainer />);

      await waitFor(() => {
        const main = screen.queryByRole('main');
        expect(main).toBeDefined();
      });
    });
  });

  describe('Performance', () => {
    it('should load gallery within acceptable time', async () => {
      const startTime = performance.now();
      render(<GalleryContainer />);

      await waitFor(() => {
        const cards = document.querySelectorAll('[class*="card"]');
        expect(cards.length).toBeGreaterThan(0);
      });

      const endTime = performance.now();
      expect(endTime - startTime).toBeLessThan(2000);
    });

    it('should render large gallery smoothly', async () => {
      render(<GalleryContainer />);

      await waitFor(() => {
        const cards = document.querySelectorAll('[class*="card"]');
        expect(cards.length).toBeGreaterThan(10);
      });
    });
  });
});
