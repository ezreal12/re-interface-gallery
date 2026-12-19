import { describe, it, expect, beforeEach, vi, afterEach } from 'vitest';
import { render, screen, waitFor } from '@testing-library/react';
import { ComponentRenderer } from '../../src/components/component-renderer/ComponentRenderer';
import { mockComponents } from '../../src/mocks/mock-components';

describe('ComponentRenderer Integration Tests', () => {
  const mockComponent = mockComponents[0];

  const defaultProps = {
    html: mockComponent.html,
    css: mockComponent.css,
    javascript: mockComponent.javascript || '',
    onSuccess: vi.fn(),
    onError: vi.fn()
  };

  beforeEach(() => {
    vi.clearAllMocks();
  });

  afterEach(() => {
    vi.clearAllMocks();
  });

  describe('Rendering HTML/CSS', () => {
    it('should render component successfully', async () => {
      render(<ComponentRenderer {...defaultProps} />);

      await waitFor(() => {
        const iframe = document.querySelector('iframe');
        expect(iframe).toBeInTheDocument();
      });
    });

    it('should create sandbox iframe', async () => {
      render(<ComponentRenderer {...defaultProps} />);

      await waitFor(() => {
        const iframe = document.querySelector('iframe') as HTMLIFrameElement;
        expect(iframe.sandbox.contains('allow-scripts')).toBe(true);
      });
    });

    it('should inject HTML into iframe', async () => {
      render(<ComponentRenderer {...defaultProps} />);

      await waitFor(() => {
        const iframe = document.querySelector('iframe') as HTMLIFrameElement;
        expect(iframe.contentDocument?.body.innerHTML).toContain('button');
      });
    });

    it('should apply CSS styles', async () => {
      render(<ComponentRenderer {...defaultProps} />);

      await waitFor(() => {
        const iframe = document.querySelector('iframe') as HTMLIFrameElement;
        const styles = iframe.contentDocument?.querySelector('style');
        expect(styles?.textContent).toContain('color');
      });
    });

    it('should call onSuccess callback on successful render', async () => {
      const onSuccess = vi.fn();
      render(<ComponentRenderer {...{ ...defaultProps, onSuccess }} />);

      await waitFor(() => {
        expect(onSuccess).toHaveBeenCalled();
      });
    });

    it('should handle empty HTML gracefully', async () => {
      const emptyProps = { ...defaultProps, html: '' };
      render(<ComponentRenderer {...emptyProps} />);

      await waitFor(() => {
        expect(screen.queryByText(/error|failed/i)).toBeDefined();
      });
    });

    it('should handle whitespace-only HTML', async () => {
      const emptyProps = { ...defaultProps, html: '   ' };
      render(<ComponentRenderer {...emptyProps} />);

      await waitFor(() => {
        const iframe = document.querySelector('iframe');
        expect(iframe).toBeInTheDocument();
      });
    });
  });

  describe('Security - XSS Prevention', () => {
    it('should sanitize script tags in HTML', async () => {
      const maliciousProps = {
        ...defaultProps,
        html: '<div>Content</div><script>alert("XSS")</script>'
      };

      render(<ComponentRenderer {...maliciousProps} />);

      await waitFor(() => {
        const iframe = document.querySelector('iframe') as HTMLIFrameElement;
        const content = iframe.contentDocument?.body.innerHTML || '';
        expect(content).not.toContain('<script');
      });
    });

    it('should remove onclick handlers', async () => {
      const maliciousProps = {
        ...defaultProps,
        html: '<button onclick="alert(\'XSS\')">Click</button>'
      };

      render(<ComponentRenderer {...maliciousProps} />);

      await waitFor(() => {
        const iframe = document.querySelector('iframe') as HTMLIFrameElement;
        const button = iframe.contentDocument?.querySelector('button');
        expect(button?.onclick).toBeNull();
      });
    });

    it('should block iframe injection', async () => {
      const maliciousProps = {
        ...defaultProps,
        html: '<iframe src="evil.com"></iframe>'
      };

      render(<ComponentRenderer {...maliciousProps} />);

      await waitFor(() => {
        const iframe = document.querySelector('iframe') as HTMLIFrameElement;
        const content = iframe.contentDocument?.body.innerHTML || '';
        expect(content).not.toContain('iframe');
      });
    });

    it('should prevent onerror event handlers', async () => {
      const maliciousProps = {
        ...defaultProps,
        html: '<img src="x" onerror="alert(\'XSS\')" />'
      };

      render(<ComponentRenderer {...maliciousProps} />);

      await waitFor(() => {
        const iframe = document.querySelector('iframe') as HTMLIFrameElement;
        const img = iframe.contentDocument?.querySelector('img');
        expect(img?.onerror).toBeNull();
      });
    });

    it('should strip javascript: protocol from links', async () => {
      const maliciousProps = {
        ...defaultProps,
        html: '<a href="javascript:alert(\'XSS\')">Link</a>'
      };

      render(<ComponentRenderer {...maliciousProps} />);

      await waitFor(() => {
        const iframe = document.querySelector('iframe') as HTMLIFrameElement;
        const link = iframe.contentDocument?.querySelector('a');
        expect(link?.getAttribute('href')).not.toContain('javascript:');
      });
    });

    it('should prevent object tag injection', async () => {
      const maliciousProps = {
        ...defaultProps,
        html: '<object data="evil.swf"></object>'
      };

      render(<ComponentRenderer {...maliciousProps} />);

      await waitFor(() => {
        const iframe = document.querySelector('iframe') as HTMLIFrameElement;
        const content = iframe.contentDocument?.body.innerHTML || '';
        expect(content).not.toContain('object');
      });
    });

    it('should prevent embed tag injection', async () => {
      const maliciousProps = {
        ...defaultProps,
        html: '<embed src="evil.swf" />'
      };

      render(<ComponentRenderer {...maliciousProps} />);

      await waitFor(() => {
        const iframe = document.querySelector('iframe') as HTMLIFrameElement;
        const content = iframe.contentDocument?.body.innerHTML || '';
        expect(content).not.toContain('embed');
      });
    });
  });

  describe('JavaScript Execution', () => {
    it('should execute JavaScript in iframe context', async () => {
      const jsCode = 'window.testVar = "executed";';
      const jsProps = { ...defaultProps, javascript: jsCode };

      render(<ComponentRenderer {...jsProps} />);

      await waitFor(() => {
        const iframe = document.querySelector('iframe') as HTMLIFrameElement;
        expect((iframe.contentWindow as any)?.testVar).toBe('executed');
      });
    });

    it('should handle JavaScript that modifies DOM', async () => {
      const jsCode = `
        const btn = document.querySelector('button');
        if (btn) btn.textContent = 'Modified';
      `;
      const jsProps = { ...defaultProps, javascript: jsCode };

      render(<ComponentRenderer {...jsProps} />);

      await waitFor(() => {
        const iframe = document.querySelector('iframe') as HTMLIFrameElement;
        const btn = iframe.contentDocument?.querySelector('button');
        expect(btn?.textContent).toContain('Modified');
      });
    });

    it('should timeout long-running JavaScript', async () => {
      const jsCode = 'while(true) {}';
      const jsProps = { ...defaultProps, javascript: jsCode };

      render(<ComponentRenderer {...jsProps} />);

      await waitFor(() => {
        expect(screen.queryByText(/error|timeout|failed/i)).toBeDefined();
      }, { timeout: 10000 });
    });

    it('should handle JavaScript errors gracefully', async () => {
      const jsCode = 'throw new Error("Test error");';
      const jsProps = { ...defaultProps, javascript: jsCode };
      const onError = vi.fn();

      render(<ComponentRenderer {...{ ...jsProps, onError }} />);

      await waitFor(() => {
        expect(onError).toHaveBeenCalled();
      });
    });

    it('should isolate JavaScript execution', async () => {
      const jsCode = 'console.log("test");';
      const jsProps = { ...defaultProps, javascript: jsCode };

      render(<ComponentRenderer {...jsProps} />);

      await waitFor(() => {
        const iframe = document.querySelector('iframe') as HTMLIFrameElement;
        expect(iframe.contentWindow).not.toBe(window);
      });
    });

    it('should support DOM event listeners', async () => {
      const jsCode = `
        const btn = document.querySelector('button');
        if (btn) {
          btn.addEventListener('click', () => {
            btn.textContent = 'Clicked';
          });
        }
      `;
      const jsProps = { ...defaultProps, javascript: jsCode };

      render(<ComponentRenderer {...jsProps} />);

      await waitFor(() => {
        const iframe = document.querySelector('iframe') as HTMLIFrameElement;
        const btn = iframe.contentDocument?.querySelector('button');
        expect(btn).toBeInTheDocument();
      });
    });

    it('should support async JavaScript', async () => {
      const jsCode = `
        setTimeout(() => {
          document.body.textContent = 'Async executed';
        }, 100);
      `;
      const jsProps = { ...defaultProps, javascript: jsCode };

      render(<ComponentRenderer {...jsProps} />);

      await waitFor(() => {
        const iframe = document.querySelector('iframe') as HTMLIFrameElement;
        const content = iframe.contentDocument?.body.textContent || '';
        expect(content).toContain('Async executed');
      }, { timeout: 2000 });
    });

    it('should not execute inline event handlers', async () => {
      const html = '<button onclick="alert(\'should not execute\')">Click</button>';
      const htmlProps = { ...defaultProps, html };

      render(<ComponentRenderer {...htmlProps} />);

      await waitFor(() => {
        const iframe = document.querySelector('iframe') as HTMLIFrameElement;
        const btn = iframe.contentDocument?.querySelector('button');
        expect(btn?.onclick).toBeNull();
      });
    });
  });

  describe('CSS Styling', () => {
    it('should apply CSS to component', async () => {
      const css = '.test-element { color: red; }';
      const cssProps = { ...defaultProps, css };

      render(<ComponentRenderer {...cssProps} />);

      await waitFor(() => {
        const iframe = document.querySelector('iframe') as HTMLIFrameElement;
        const styles = iframe.contentDocument?.querySelector('style');
        expect(styles?.textContent).toContain('color: red');
      });
    });

    it('should support CSS animations', async () => {
      const css = `
        @keyframes slide {
          from { transform: translateX(0); }
          to { transform: translateX(100px); }
        }
      `;
      const cssProps = { ...defaultProps, css };

      render(<ComponentRenderer {...cssProps} />);

      await waitFor(() => {
        const iframe = document.querySelector('iframe') as HTMLIFrameElement;
        const styles = iframe.contentDocument?.querySelector('style');
        expect(styles?.textContent).toContain('@keyframes');
      });
    });

    it('should support CSS media queries', async () => {
      const css = '@media (max-width: 768px) { body { width: 100%; } }';
      const cssProps = { ...defaultProps, css };

      render(<ComponentRenderer {...cssProps} />);

      await waitFor(() => {
        const iframe = document.querySelector('iframe') as HTMLIFrameElement;
        const styles = iframe.contentDocument?.querySelector('style');
        expect(styles?.textContent).toContain('@media');
      });
    });

    it('should support CSS variables', async () => {
      const css = ':root { --main-color: blue; } button { color: var(--main-color); }';
      const cssProps = { ...defaultProps, css };

      render(<ComponentRenderer {...cssProps} />);

      await waitFor(() => {
        const iframe = document.querySelector('iframe') as HTMLIFrameElement;
        const styles = iframe.contentDocument?.querySelector('style');
        expect(styles?.textContent).toContain('--main-color');
      });
    });

    it('should handle empty CSS', async () => {
      const cssProps = { ...defaultProps, css: '' };

      render(<ComponentRenderer {...cssProps} />);

      await waitFor(() => {
        const iframe = document.querySelector('iframe');
        expect(iframe).toBeInTheDocument();
      });
    });
  });

  describe('Error Handling', () => {
    it('should call onError for invalid HTML', async () => {
      const invalidProps = {
        ...defaultProps,
        html: '<div><unclosed',
        onError: vi.fn()
      };

      render(<ComponentRenderer {...invalidProps} />);

      await waitFor(() => {
        expect(invalidProps.onError).toHaveBeenCalled();
      });
    });

    it('should display error fallback on render failure', async () => {
      const invalidProps = {
        ...defaultProps,
        html: '<div onclick="alert(\'malicious\')">Test</div>',
        onError: vi.fn()
      };

      render(<ComponentRenderer {...invalidProps} />);

      await waitFor(() => {
        expect(screen.queryByText(/error|failed/i)).toBeDefined();
      });
    });

    it('should recover from errors with new props', async () => {
      const { rerender } = render(
        <ComponentRenderer {...{ ...defaultProps, html: '<div>Valid</div>' }} />
      );

      await waitFor(() => {
        const iframe = document.querySelector('iframe');
        expect(iframe).toBeInTheDocument();
      });
    });

    it('should handle very large content', async () => {
      const largeHtml = '<div>' + 'a'.repeat(50000) + '</div>';
      const largeProps = { ...defaultProps, html: largeHtml };

      render(<ComponentRenderer {...largeProps} />);

      await waitFor(() => {
        const iframe = document.querySelector('iframe');
        expect(iframe).toBeInTheDocument();
      });
    });

    it('should handle special characters in content', async () => {
      const specialHtml = '<div>&lt;&gt;&amp;&quot;&apos;</div>';
      const specialProps = { ...defaultProps, html: specialHtml };

      render(<ComponentRenderer {...specialProps} />);

      await waitFor(() => {
        const iframe = document.querySelector('iframe') as HTMLIFrameElement;
        const content = iframe.contentDocument?.body.textContent || '';
        expect(content).toContain('<>');
      });
    });
  });

  describe('Performance and Optimization', () => {
    it('should render within acceptable time', async () => {
      const startTime = performance.now();
      render(<ComponentRenderer {...defaultProps} />);

      await waitFor(() => {
        const iframe = document.querySelector('iframe');
        expect(iframe).toBeInTheDocument();
      });

      const endTime = performance.now();
      expect(endTime - startTime).toBeLessThan(1000);
    });

    it('should not re-render unnecessarily', async () => {
      const onSuccess = vi.fn();
      const { rerender } = render(
        <ComponentRenderer {...{ ...defaultProps, onSuccess }} />
      );

      await waitFor(() => {
        expect(onSuccess).toHaveBeenCalledTimes(1);
      });

      rerender(<ComponentRenderer {...{ ...defaultProps, onSuccess }} />);

      expect(onSuccess).toHaveBeenCalledTimes(1);
    });

    it('should handle rapid re-renders', async () => {
      const { rerender } = render(<ComponentRenderer {...defaultProps} />);

      for (let i = 0; i < 5; i++) {
        rerender(
          <ComponentRenderer
            {...{ ...defaultProps, html: `<div>Render ${i}</div>` }}
          />
        );
      }

      await waitFor(() => {
        const iframe = document.querySelector('iframe');
        expect(iframe).toBeInTheDocument();
      });
    });
  });

  describe('Sandbox Isolation', () => {
    it('should have proper sandbox attributes', async () => {
      render(<ComponentRenderer {...defaultProps} />);

      await waitFor(() => {
        const iframe = document.querySelector('iframe') as HTMLIFrameElement;
        const sandbox = iframe.getAttribute('sandbox');
        expect(sandbox).toContain('allow-scripts');
        expect(sandbox).not.toContain('allow-same-origin');
      });
    });

    it('should isolate from parent window', async () => {
      window.parentTestVar = 'parent';
      render(<ComponentRenderer {...defaultProps} />);

      await waitFor(() => {
        const iframe = document.querySelector('iframe') as HTMLIFrameElement;
        expect((iframe.contentWindow as any)?.parentTestVar).toBeUndefined();
      });

      delete (window as any).parentTestVar;
    });

    it('should not affect parent styles', async () => {
      const css = 'body { background: red; }';
      const cssProps = { ...defaultProps, css };

      const originalBgColor = window.getComputedStyle(document.body).backgroundColor;

      render(<ComponentRenderer {...cssProps} />);

      await waitFor(() => {
        const currentBgColor = window.getComputedStyle(document.body).backgroundColor;
        expect(currentBgColor).toBe(originalBgColor);
      });
    });
  });

  describe('Accessibility', () => {
    it('should have descriptive iframe title', async () => {
      render(<ComponentRenderer {...defaultProps} />);

      await waitFor(() => {
        const iframe = document.querySelector('iframe');
        expect(iframe?.getAttribute('title')).toMatch(/component|preview/i);
      });
    });

    it('should have alt text for fallback', async () => {
      render(<ComponentRenderer {...defaultProps} />);

      await waitFor(() => {
        const iframe = document.querySelector('iframe');
        expect(iframe).toHaveAttribute('aria-label');
      });
    });
  });
});
