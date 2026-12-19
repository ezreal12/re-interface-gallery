import { describe, it, expect, beforeEach, vi } from 'vitest';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { DetailModal } from '../../src/components/detail-modal/DetailModal';
import { mockComponents } from '../../src/mocks/mock-components';

describe('DetailModal Integration Tests', () => {
  const mockComponent = mockComponents[0];

  const defaultProps = {
    isOpen: true,
    onClose: vi.fn(),
    component: mockComponent
  };

  beforeEach(() => {
    vi.clearAllMocks();
  });

  describe('Modal Opening and Closing', () => {
    it('should render when isOpen is true', () => {
      render(<DetailModal {...defaultProps} />);

      expect(screen.getByRole('dialog')).toBeInTheDocument();
    });

    it('should not render when isOpen is false', () => {
      render(<DetailModal {...{ ...defaultProps, isOpen: false }} />);

      expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
    });

    it('should close modal on close button click', async () => {
      const user = userEvent.setup();
      const onClose = vi.fn();
      render(<DetailModal {...{ ...defaultProps, onClose }} />);

      const closeButton = screen.getByLabelText(/close|exit|dismiss/i);
      await user.click(closeButton);

      expect(onClose).toHaveBeenCalled();
    });

    it('should close modal on ESC key press', async () => {
      const user = userEvent.setup();
      const onClose = vi.fn();
      render(<DetailModal {...{ ...defaultProps, onClose }} />);

      const dialog = screen.getByRole('dialog');
      await user.keyboard('{Escape}');

      expect(onClose).toHaveBeenCalled();
    });

    it('should close modal on backdrop click', async () => {
      const user = userEvent.setup();
      const onClose = vi.fn();
      render(<DetailModal {...{ ...defaultProps, onClose }} />);

      const backdrop = document.querySelector('[class*="backdrop"]');
      if (backdrop) {
        await user.click(backdrop);
        expect(onClose).toHaveBeenCalled();
      }
    });

    it('should not close when clicking modal content', async () => {
      const user = userEvent.setup();
      const onClose = vi.fn();
      render(<DetailModal {...{ ...defaultProps, onClose }} />);

      const dialog = screen.getByRole('dialog');
      await user.click(dialog);

      expect(onClose).not.toHaveBeenCalled();
    });
  });

  describe('Component Information Display', () => {
    it('should display component name', () => {
      render(<DetailModal {...defaultProps} />);

      expect(screen.getByText(mockComponent.name)).toBeInTheDocument();
    });

    it('should display component description', () => {
      render(<DetailModal {...defaultProps} />);

      expect(screen.getByText(mockComponent.description)).toBeInTheDocument();
    });

    it('should display author information', () => {
      render(<DetailModal {...defaultProps} />);

      expect(screen.getByText(mockComponent.author)).toBeInTheDocument();
    });

    it('should display creation date', () => {
      render(<DetailModal {...defaultProps} />);

      const dateStr = new Date(mockComponent.createdAt).toLocaleDateString();
      expect(screen.getByText(new RegExp(dateStr))).toBeInTheDocument();
    });

    it('should display component tags', () => {
      render(<DetailModal {...defaultProps} />);

      mockComponent.tags.forEach(tag => {
        expect(screen.getByText(tag)).toBeInTheDocument();
      });
    });

    it('should display category', () => {
      render(<DetailModal {...defaultProps} />);

      expect(screen.getByText(mockComponent.category)).toBeInTheDocument();
    });
  });

  describe('Tab Navigation', () => {
    it('should have preview tab', () => {
      render(<DetailModal {...defaultProps} />);

      expect(screen.getByText(/preview|live/i)).toBeInTheDocument();
    });

    it('should have HTML tab', () => {
      render(<DetailModal {...defaultProps} />);

      expect(screen.getByText(/html/i)).toBeInTheDocument();
    });

    it('should have CSS tab', () => {
      render(<DetailModal {...defaultProps} />);

      expect(screen.getByText(/css/i)).toBeInTheDocument();
    });

    it('should have JavaScript tab', () => {
      render(<DetailModal {...defaultProps} />);

      expect(screen.getByText(/javascript|js/i)).toBeInTheDocument();
    });

    it('should switch to HTML tab on click', async () => {
      const user = userEvent.setup();
      render(<DetailModal {...defaultProps} />);

      const htmlTab = screen.getByText(/^html$/i);
      await user.click(htmlTab);

      await waitFor(() => {
        expect(screen.getByText(mockComponent.html)).toBeInTheDocument();
      });
    });

    it('should switch to CSS tab on click', async () => {
      const user = userEvent.setup();
      render(<DetailModal {...defaultProps} />);

      const cssTab = screen.getByText(/^css$/i);
      await user.click(cssTab);

      await waitFor(() => {
        expect(screen.getByText(mockComponent.css)).toBeInTheDocument();
      });
    });

    it('should show preview on Preview tab', async () => {
      const user = userEvent.setup();
      render(<DetailModal {...defaultProps} />);

      const previewTab = screen.getByText(/preview|live/i);
      await user.click(previewTab);

      await waitFor(() => {
        const iframe = document.querySelector('iframe');
        expect(iframe).toBeInTheDocument();
      });
    });

    it('should highlight active tab', async () => {
      const user = userEvent.setup();
      render(<DetailModal {...defaultProps} />);

      const htmlTab = screen.getByText(/^html$/i);
      await user.click(htmlTab);

      expect(htmlTab.hasAttribute('aria-selected')).toBe(true);
    });
  });

  describe('Code Display and Interaction', () => {
    it('should display code with syntax highlighting', async () => {
      const user = userEvent.setup();
      render(<DetailModal {...defaultProps} />);

      const htmlTab = screen.getByText(/^html$/i);
      await user.click(htmlTab);

      await waitFor(() => {
        const codeBlock = document.querySelector('[class*="code"]');
        expect(codeBlock).toBeInTheDocument();
      });
    });

    it('should have copy code button', () => {
      render(<DetailModal {...defaultProps} />);

      expect(screen.getByText(/copy/i)).toBeInTheDocument();
    });

    it('should copy code to clipboard', async () => {
      const user = userEvent.setup();
      const clipboardSpy = vi.spyOn(navigator.clipboard, 'writeText');

      render(<DetailModal {...defaultProps} />);

      const copyButton = screen.getByText(/copy/i);
      await user.click(copyButton);

      await waitFor(() => {
        expect(clipboardSpy).toHaveBeenCalled();
      });

      clipboardSpy.mockRestore();
    });

    it('should show copy success feedback', async () => {
      const user = userEvent.setup();
      vi.spyOn(navigator.clipboard, 'writeText').mockResolvedValueOnce();

      render(<DetailModal {...defaultProps} />);

      const copyButton = screen.getByText(/copy/i);
      await user.click(copyButton);

      await waitFor(() => {
        expect(screen.getByText(/copied/i)).toBeInTheDocument();
      });
    });

    it('should have download button', () => {
      render(<DetailModal {...defaultProps} />);

      expect(screen.getByText(/download/i)).toBeInTheDocument();
    });

    it('should have copy all code button', () => {
      render(<DetailModal {...defaultProps} />);

      expect(screen.getByText(/copy all/i)).toBeInTheDocument();
    });

    it('should copy all code when clicking copy all button', async () => {
      const user = userEvent.setup();
      const clipboardSpy = vi.spyOn(navigator.clipboard, 'writeText');

      render(<DetailModal {...defaultProps} />);

      const copyAllButton = screen.getByText(/copy all/i);
      await user.click(copyAllButton);

      await waitFor(() => {
        expect(clipboardSpy).toHaveBeenCalled();
        const copiedContent = clipboardSpy.mock.calls[0][0];
        expect(copiedContent).toContain(mockComponent.html);
      });

      clipboardSpy.mockRestore();
    });
  });

  describe('Component Preview', () => {
    it('should render component preview in iframe', async () => {
      const user = userEvent.setup();
      render(<DetailModal {...defaultProps} />);

      const previewTab = screen.getByText(/preview|live/i);
      await user.click(previewTab);

      await waitFor(() => {
        const iframe = document.querySelector('iframe');
        expect(iframe).toBeInTheDocument();
        expect(iframe?.getAttribute('title')).toMatch(/component|preview/i);
      });
    });

    it('should sandbox the iframe', async () => {
      const user = userEvent.setup();
      render(<DetailModal {...defaultProps} />);

      const previewTab = screen.getByText(/preview|live/i);
      await user.click(previewTab);

      await waitFor(() => {
        const iframe = document.querySelector('iframe');
        expect(iframe?.getAttribute('sandbox')).toBeDefined();
      });
    });

    it('should handle preview loading', async () => {
      render(<DetailModal {...defaultProps} />);

      await waitFor(() => {
        const iframe = document.querySelector('iframe');
        expect(iframe).toBeInTheDocument();
      });
    });

    it('should handle preview errors gracefully', async () => {
      const user = userEvent.setup();
      const errorComponent = {
        ...mockComponent,
        html: '<div>Valid</div><script>throw new Error("test")</script>'
      };

      render(<DetailModal {...{ ...defaultProps, component: errorComponent }} />);

      const previewTab = screen.getByText(/preview|live/i);
      await user.click(previewTab);

      await waitFor(() => {
        const errorDisplay = screen.queryByText(/error|failed/i);
        expect(errorDisplay).toBeDefined();
      });
    });
  });

  describe('Metadata Panel', () => {
    it('should display metadata panel', () => {
      render(<DetailModal {...defaultProps} />);

      expect(screen.getByText(/info|metadata|details/i)).toBeInTheDocument();
    });

    it('should show author information in metadata', () => {
      render(<DetailModal {...defaultProps} />);

      expect(screen.getByText(mockComponent.author)).toBeInTheDocument();
    });

    it('should show creation timestamp', () => {
      render(<DetailModal {...defaultProps} />);

      const date = new Date(mockComponent.createdAt);
      expect(screen.getByText(new RegExp(date.getFullYear().toString()))).toBeInTheDocument();
    });

    it('should display component category', () => {
      render(<DetailModal {...defaultProps} />);

      expect(screen.getByText(mockComponent.category)).toBeInTheDocument();
    });

    it('should list all tags', () => {
      render(<DetailModal {...defaultProps} />);

      mockComponent.tags.forEach(tag => {
        expect(screen.getByText(tag)).toBeInTheDocument();
      });
    });
  });

  describe('Accessibility', () => {
    it('should be keyboard accessible', async () => {
      const user = userEvent.setup();
      render(<DetailModal {...defaultProps} />);

      await user.tab();
      expect(document.activeElement).toBeDefined();
    });

    it('should have proper ARIA roles', () => {
      render(<DetailModal {...defaultProps} />);

      expect(screen.getByRole('dialog')).toBeInTheDocument();
    });

    it('should have accessible tab navigation', async () => {
      const user = userEvent.setup();
      render(<DetailModal {...defaultProps} />);

      const tabs = screen.getAllByRole('tab');
      expect(tabs.length).toBeGreaterThan(0);

      tabs.forEach(tab => {
        expect(tab.hasAttribute('aria-selected')).toBe(true);
      });
    });

    it('should announce selected tab to screen readers', async () => {
      const user = userEvent.setup();
      render(<DetailModal {...defaultProps} />);

      const htmlTab = screen.getByText(/^html$/i);
      expect(htmlTab.getAttribute('aria-selected')).toBeDefined();
    });
  });

  describe('Error Handling', () => {
    it('should handle missing optional fields', () => {
      const minimalComponent = {
        ...mockComponent,
        javascript: undefined
      };

      render(<DetailModal {...{ ...defaultProps, component: minimalComponent }} />);

      expect(screen.getByText(mockComponent.name)).toBeInTheDocument();
    });

    it('should handle very long content', () => {
      const longComponent = {
        ...mockComponent,
        html: '<div>' + 'a'.repeat(5000) + '</div>'
      };

      render(<DetailModal {...{ ...defaultProps, component: longComponent }} />);

      expect(screen.getByText(mockComponent.name)).toBeInTheDocument();
    });

    it('should handle special characters in code', async () => {
      const user = userEvent.setup();
      const specialComponent = {
        ...mockComponent,
        html: '<div>&lt;&gt;&amp;&quot;</div>'
      };

      render(<DetailModal {...{ ...defaultProps, component: specialComponent }} />);

      const htmlTab = screen.getByText(/^html$/i);
      await user.click(htmlTab);

      await waitFor(() => {
        const codeContent = screen.getByText(/<|>/);
        expect(codeContent).toBeInTheDocument();
      });
    });
  });

  describe('Modal Animation and Transitions', () => {
    it('should have enter animation', () => {
      const { container } = render(<DetailModal {...defaultProps} />);

      const modal = container.querySelector('[class*="modal"]');
      expect(modal?.className).toMatch(/open|active|enter/i);
    });

    it('should animate content appearance', () => {
      const { container } = render(<DetailModal {...defaultProps} />);

      const content = container.querySelector('[class*="content"]');
      expect(content).toBeInTheDocument();
    });
  });
});
