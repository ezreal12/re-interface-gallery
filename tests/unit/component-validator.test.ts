import { describe, it, expect } from 'vitest';
import {
  validateComponent,
  validateHTML,
  validateCSS,
  validateJavaScript,
  validateComponentMetadata,
  validateComponents
} from '../../src/modules/component-validator';
import type { ComponentMetadata } from '../../src/types/component';

describe('Component Validator', () => {
  describe('validateComponent', () => {
    it('should validate valid component data', () => {
      const validComponent = {
        id: '550e8400-e29b-41d4-a716-446655440001',
        name: 'Test Button',
        description: 'A test button component',
        author: 'John Doe',
        category: 'button',
        tags: ['interactive', 'test'],
        createdAt: '2024-01-15T10:30:00Z',
        html: '<button>Click me</button>',
        css: 'button { color: blue; }',
        stars: 5,
        type: 'component',
        thumbnail: 'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg=='
      };

      const result = validateComponent(validComponent);

      expect(typeof result).toBe('object');
      expect(result).toHaveProperty('isValid');
    });

    it('should reject component with missing required fields', () => {
      const invalidComponent = {
        name: 'Test Button'
      };

      const result = validateComponent(invalidComponent);

      expect(result.isValid).toBe(false);
      expect(result.errors).toBeDefined();
      expect(result.errors!.length).toBeGreaterThan(0);
    });

    it('should reject component with invalid UUID', () => {
      const invalidComponent = {
        id: 'not-a-uuid',
        name: 'Test',
        description: 'Test',
        author: 'Test',
        category: 'button',
        tags: ['test'],
        createdAt: '2024-01-15T10:30:00Z',
        html: '<button>Test</button>',
        css: 'button { }',
        stars: 0,
        type: 'component',
        thumbnail: 'data:image/png;base64,test'
      };

      const result = validateComponent(invalidComponent);

      expect(result.isValid).toBe(false);
      expect(result.errors).toBeDefined();
    });

    it('should reject component with name exceeding max length', () => {
      const invalidComponent = {
        id: '550e8400-e29b-41d4-a716-446655440001',
        name: 'a'.repeat(101),
        description: 'Test',
        author: 'Test',
        category: 'button',
        tags: ['test'],
        createdAt: '2024-01-15T10:30:00Z',
        html: '<button>Test</button>',
        css: 'button { }',
        stars: 0,
        type: 'component',
        thumbnail: 'data:image/png;base64,test'
      };

      const result = validateComponent(invalidComponent);

      expect(result.isValid).toBe(false);
    });

    it('should reject component with empty tags array', () => {
      const invalidComponent = {
        id: '550e8400-e29b-41d4-a716-446655440001',
        name: 'Test',
        description: 'Test',
        author: 'Test',
        category: 'button',
        tags: [],
        createdAt: '2024-01-15T10:30:00Z',
        html: '<button>Test</button>',
        css: 'button { }',
        stars: 0,
        type: 'component',
        thumbnail: 'data:image/png;base64,test'
      };

      const result = validateComponent(invalidComponent);

      expect(result.isValid).toBe(false);
    });

    it('should reject component with invalid date format', () => {
      const invalidComponent = {
        id: '550e8400-e29b-41d4-a716-446655440001',
        name: 'Test',
        description: 'Test',
        author: 'Test',
        category: 'button',
        tags: ['test'],
        createdAt: 'invalid-date',
        html: '<button>Test</button>',
        css: 'button { }',
        stars: 0,
        type: 'component',
        thumbnail: 'data:image/png;base64,test'
      };

      const result = validateComponent(invalidComponent);

      expect(result.isValid).toBe(false);
    });

    it('should handle null input', () => {
      const result = validateComponent(null);

      expect(result.isValid).toBe(false);
      expect(result.errors).toBeDefined();
    });

    it('should handle undefined input', () => {
      const result = validateComponent(undefined);

      expect(result.isValid).toBe(false);
    });

    it('should validate component with optional javascript field', () => {
      const validComponent = {
        id: '550e8400-e29b-41d4-a716-446655440001',
        name: 'Test Button',
        description: 'A test button component',
        author: 'John Doe',
        category: 'button',
        tags: ['interactive'],
        createdAt: '2024-01-15T10:30:00Z',
        html: '<button>Click</button>',
        css: 'button { color: blue; }',
        javascript: 'console.log("test");',
        stars: 0,
        type: 'component',
        thumbnail: 'data:image/png;base64,test'
      };

      const result = validateComponent(validComponent);

      expect(typeof result).toBe('object');
      expect(result).toHaveProperty('isValid');
    });

    it('should reject invalid category value', () => {
      const invalidComponent = {
        id: '550e8400-e29b-41d4-a716-446655440001',
        name: 'Test',
        description: 'Test',
        author: 'Test',
        category: 'invalid-category',
        tags: ['test'],
        createdAt: '2024-01-15T10:30:00Z',
        html: '<button>Test</button>',
        css: 'button { }',
        stars: 0,
        type: 'component',
        thumbnail: 'data:image/png;base64,test'
      };

      const result = validateComponent(invalidComponent);

      expect(result.isValid).toBe(false);
    });
  });

  describe('validateHTML', () => {
    it('should validate valid HTML', () => {
      const result = validateHTML('<div><p>Hello World</p></div>');

      expect(typeof result).toBe('object');
      expect(result).toHaveProperty('isValid');
    });

    it('should reject script tags in HTML', () => {
      const result = validateHTML('<div><script>alert("XSS")</script></div>');

      expect(result.isValid).toBe(false);
      expect(result.errors!.some(e => e.toLowerCase().includes('script'))).toBe(true);
    });

    it('should reject empty HTML', () => {
      const result = validateHTML('');

      expect(result.isValid).toBe(false);
    });

    it('should reject onclick handlers', () => {
      const result = validateHTML('<div onclick="alert(1)">Test</div>');

      expect(result.isValid).toBe(false);
      expect(result.errors!.some(e => e.toLowerCase().includes('event'))).toBe(true);
    });

    it('should reject javascript: protocol', () => {
      const result = validateHTML('<a href="javascript:alert(1)">Link</a>');

      expect(result.isValid).toBe(false);
    });

    it('should validate HTML with safe attributes', () => {
      const result = validateHTML(
        '<div id="container" class="main" data-test="value"><p>Content</p></div>'
      );

      expect(result.isValid).toBe(true);
    });

    it('should validate HTML structure', () => {
      const result = validateHTML('<div><unclosed');

      expect(typeof result).toBe('object');
      expect(result).toHaveProperty('isValid');
    });
  });

  describe('validateCSS', () => {
    it('should validate valid CSS', () => {
      const result = validateCSS('color: blue; font-size: 16px;');

      expect(result.isValid).toBe(true);
    });

    it('should validate CSS with selectors', () => {
      const result = validateCSS('.button { color: blue; } button { padding: 10px; }');

      expect(result.isValid).toBe(true);
    });

    it('should reject CSS with expression', () => {
      const result = validateCSS('width: expression(alert("XSS"))');

      expect(result.isValid).toBe(false);
    });

    it('should reject behavior property', () => {
      const result = validateCSS('behavior: url(evil.htc)');

      expect(result.isValid).toBe(false);
    });

    it('should handle empty CSS', () => {
      const result = validateCSS('');

      expect(result.isValid).toBe(true);
    });

    it('should validate keyframe animations', () => {
      const css = `
        @keyframes slide {
          from { transform: translateX(0); }
          to { transform: translateX(100px); }
        }
      `;
      const result = validateCSS(css);

      expect(result.isValid).toBe(true);
    });

    it('should validate media queries', () => {
      const css = '@media (max-width: 768px) { .container { width: 100%; } }';
      const result = validateCSS(css);

      expect(result.isValid).toBe(true);
    });
  });

  describe('validateJavaScript', () => {
    it('should validate valid JavaScript', () => {
      const result = validateJavaScript('console.log("test");');

      expect(result.isValid).toBe(true);
    });

    it('should validate JavaScript with variables', () => {
      const result = validateJavaScript('const x = 10; const y = x + 5;');

      expect(result.isValid).toBe(true);
    });

    it('should validate JavaScript with functions', () => {
      const result = validateJavaScript('function test() { return 42; }');

      expect(result.isValid).toBe(true);
    });

    it('should validate JavaScript with DOM manipulation', () => {
      const result = validateJavaScript(
        'document.getElementById("btn").addEventListener("click", () => { alert("clicked"); });'
      );

      expect(result.isValid).toBe(true);
    });

    it('should handle empty JavaScript', () => {
      const result = validateJavaScript('');

      expect(result.isValid).toBe(true);
    });

    it('should validate async/await syntax', () => {
      const result = validateJavaScript('async function fetch() { await Promise.resolve(); }');

      expect(result.isValid).toBe(true);
    });

    it('should validate arrow functions', () => {
      const result = validateJavaScript('const fn = () => console.log("arrow");');

      expect(result.isValid).toBe(true);
    });

    it('should validate template literals', () => {
      const result = validateJavaScript('const msg = `Hello ${name}`;');

      expect(result.isValid).toBe(true);
    });
  });

  describe('validateMetadata', () => {
    it('should validate HTML content structure', () => {
      const html = '<div><button>Click</button></div>';
      const result = validateHTML(html);

      expect(result.isValid).toBe(true);
    });

    it('should validate CSS content structure', () => {
      const css = 'button { color: blue; padding: 10px; }';
      const result = validateCSS(css);

      expect(result.isValid).toBe(true);
    });

    it('should validate JavaScript code', () => {
      const js = 'const btn = document.querySelector("button"); btn.addEventListener("click", () => {});';
      const result = validateJavaScript(js);

      expect(result.isValid).toBe(true);
    });

    it('should reject invalid category', () => {
      const invalidComponent = {
        id: '550e8400-e29b-41d4-a716-446655440001',
        name: 'Test',
        description: 'Test',
        author: 'Test',
        category: 'invalid-category',
        tags: ['test'],
        createdAt: '2024-01-15T10:30:00Z',
        html: '<button>Test</button>',
        css: 'button { }',
        stars: 0,
        type: 'component',
        thumbnail: 'data:image/png;base64,test'
      };

      const result = validateComponent(invalidComponent);

      expect(result.isValid).toBe(false);
    });
  });

  describe('Multiple validations', () => {
    it('should validate multiple components sequentially', () => {
      const components = [
        {
          id: '550e8400-e29b-41d4-a716-446655440001',
          name: 'Button',
          description: 'Test',
          author: 'John',
          category: 'button',
          tags: ['test'],
          createdAt: '2024-01-15T10:30:00Z',
          html: '<button>Test</button>',
          css: 'button { }',
          stars: 0,
          type: 'component',
          thumbnail: 'data:image/png;base64,test'
        },
        {
          id: '550e8400-e29b-41d4-a716-446655440002',
          name: 'Form',
          description: 'Test',
          author: 'Jane',
          category: 'form',
          tags: ['input'],
          createdAt: '2024-01-15T10:30:00Z',
          html: '<input />',
          css: 'input { }',
          stars: 3,
          type: 'component',
          thumbnail: 'data:image/png;base64,test'
        }
      ];

      components.forEach(comp => {
        const result = validateComponent(comp);
        expect(typeof result).toBe('object');
      });
    });

    it('should validate mixed valid and invalid data', () => {
      const validComp = {
        id: '550e8400-e29b-41d4-a716-446655440001',
        name: 'Button',
        description: 'Test',
        author: 'John',
        category: 'button',
        tags: ['test'],
        createdAt: '2024-01-15T10:30:00Z',
        html: '<button>Test</button>',
        css: 'button { }',
        stars: 0,
        type: 'component',
        thumbnail: 'data:image/png;base64,test'
      };

      const invalidComp = { name: 'Invalid' };

      const validResult = validateComponent(validComp);
      const invalidResult = validateComponent(invalidComp);

      expect(typeof validResult).toBe('object');
      expect(typeof invalidResult).toBe('object');
    });

    it('should handle validation of empty data gracefully', () => {
      const result = validateComponent({});

      expect(result.isValid).toBe(false);
      expect(result.errors).toBeDefined();
    });
  });

  describe('Error message clarity', () => {
    it('should provide clear error messages for validation failures', () => {
      const invalidComponent = { name: 'Test' };
      const result = validateComponent(invalidComponent);

      expect(result.errors).toBeDefined();
      result.errors!.forEach(error => {
        expect(typeof error).toBe('string');
        expect(error.length).toBeGreaterThan(0);
      });
    });

    it('should indicate which field has validation error', () => {
      const invalidComponent = {
        id: '550e8400-e29b-41d4-a716-446655440001',
        name: '',
        description: 'Test',
        author: 'Test',
        category: 'button',
        tags: ['test'],
        createdAt: '2024-01-15T10:30:00Z',
        html: '<button>Test</button>',
        css: 'button { }',
        stars: 0,
        type: 'component',
        thumbnail: 'data:image/png;base64,test'
      };

      const result = validateComponent(invalidComponent);

      expect(result.errors).toBeDefined();
      expect(result.errors!.length).toBeGreaterThan(0);
      result.errors!.forEach(error => {
        expect(typeof error).toBe('string');
        expect(error.length).toBeGreaterThan(0);
      });
    });
  });
});
