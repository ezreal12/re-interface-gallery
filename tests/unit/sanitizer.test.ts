import { describe, it, expect, beforeEach, vi } from 'vitest';
import {
  sanitizeHTML,
  sanitizeCSS,
  validateHTML,
  extractScripts
} from '../../src/utils/sanitizer';

describe('Sanitizer Module', () => {
  describe('sanitizeHTML', () => {
    it('should remove script tags', () => {
      const malicious = '<div>Hello</div><script>alert("XSS")</script>';
      const sanitized = sanitizeHTML(malicious);

      expect(sanitized).not.toContain('<script');
      expect(sanitized).not.toContain('alert');
      expect(sanitized).toContain('Hello');
    });

    it('should remove onclick event handlers', () => {
      const malicious = '<button onclick="alert(\'XSS\')">Click</button>';
      const sanitized = sanitizeHTML(malicious);

      expect(sanitized).not.toContain('onclick');
      expect(sanitized).toContain('button');
    });

    it('should remove iframe tags', () => {
      const malicious = '<iframe src="evil.com"></iframe><div>Content</div>';
      const sanitized = sanitizeHTML(malicious);

      expect(sanitized).not.toContain('iframe');
      expect(sanitized).toContain('Content');
    });

    it('should remove onerror attribute', () => {
      const malicious = '<img src="x" onerror="alert(\'XSS\')" />';
      const sanitized = sanitizeHTML(malicious);

      expect(sanitized).not.toContain('onerror');
      expect(sanitized).not.toContain('alert');
    });

    it('should remove onload event handler', () => {
      const malicious = '<body onload="alert(\'XSS\')"><p>Content</p></body>';
      const sanitized = sanitizeHTML(malicious);

      expect(sanitized).not.toContain('onload');
    });

    it('should preserve safe HTML structure', () => {
      const safe = '<div class="container"><p>Hello <strong>World</strong></p></div>';
      const sanitized = sanitizeHTML(safe);

      expect(sanitized).toContain('container');
      expect(sanitized).toContain('Hello');
      expect(sanitized).toContain('World');
    });

    it('should preserve safe attributes like class and id', () => {
      const html = '<div id="main" class="section"><p>Content</p></div>';
      const sanitized = sanitizeHTML(html);

      expect(sanitized).toContain('id');
      expect(sanitized).toContain('main');
      expect(sanitized).toContain('section');
    });

    it('should remove embed tags', () => {
      const malicious = '<embed src="evil.swf" /><div>Text</div>';
      const sanitized = sanitizeHTML(malicious);

      expect(sanitized).not.toContain('embed');
      expect(sanitized).toContain('Text');
    });

    it('should handle empty HTML', () => {
      const sanitized = sanitizeHTML('');

      expect(sanitized).toBe('');
    });

    it('should handle only whitespace', () => {
      const sanitized = sanitizeHTML('   ');

      expect(typeof sanitized).toBe('string');
    });

    it('should preserve data attributes', () => {
      const html = '<div data-id="123" data-value="test">Content</div>';
      const sanitized = sanitizeHTML(html);

      expect(sanitized).toContain('data-id');
      expect(sanitized).toContain('123');
    });

    it('should add target="_blank" to links', () => {
      const html = '<a href="https://example.com">Link</a>';
      const sanitized = sanitizeHTML(html);

      expect(sanitized).toContain('target');
      expect(sanitized).toContain('_blank');
    });

    it('should prevent javascript: protocol', () => {
      const malicious = '<a href="javascript:alert(\'XSS\')">Click</a>';
      const sanitized = sanitizeHTML(malicious);

      expect(sanitized).not.toContain('javascript:');
    });

    it('should remove object tags', () => {
      const malicious = '<object data="evil.swf"></object><p>Safe</p>';
      const sanitized = sanitizeHTML(malicious);

      expect(sanitized).not.toContain('object');
      expect(sanitized).toContain('Safe');
    });

    it('should handle nested malicious tags', () => {
      const malicious = '<div><script>alert("XSS")</script><p>Text</p></div>';
      const sanitized = sanitizeHTML(malicious);

      expect(sanitized).not.toContain('<script');
      expect(sanitized).toContain('Text');
    });

    it('should handle mixed safe and unsafe content', () => {
      const mixed = '<p>Safe</p><script>alert(1)</script><div>More safe</div>';
      const sanitized = sanitizeHTML(mixed);

      expect(sanitized).toContain('Safe');
      expect(sanitized).toContain('More safe');
      expect(sanitized).not.toContain('<script');
    });
  });

  describe('sanitizeCSS', () => {
    it('should return string result from sanitizeCSS', () => {
      const result = sanitizeCSS('color: blue; font-size: 16px;');

      expect(typeof result).toBe('string');
    });

    it('should remove expression from CSS', () => {
      const result = sanitizeCSS('width: expression(alert("XSS"))');

      expect(result).not.toContain('expression');
    });

    it('should accept normal CSS', () => {
      const result = sanitizeCSS('color: blue; font-size: 16px;');

      expect(typeof result).toBe('string');
      expect(result).toContain('color');
    });

    it('should remove JavaScript protocol in CSS', () => {
      const result = sanitizeCSS('background: url(javascript:alert("XSS"))');

      expect(result).not.toContain('javascript:');
    });

    it('should remove behavior property', () => {
      const result = sanitizeCSS('behavior: url(evil.htc)');

      expect(result).not.toContain('behavior');
    });

    it('should handle empty CSS', () => {
      const result = sanitizeCSS('');

      expect(result).toBe('');
    });
  });

  describe('validateHTML', () => {
    it('should validate correct HTML', () => {
      const result = validateHTML('<div><p>Hello</p></div>');

      expect(result.isValid).toBe(true);
      expect(result.errors).toBeUndefined();
    });

    it('should reject script tags', () => {
      const result = validateHTML('<script>alert("XSS")</script>');

      expect(result.isValid).toBe(false);
      expect(result.errors?.some(e => e.toLowerCase().includes('script'))).toBe(true);
    });

    it('should reject empty HTML', () => {
      const result = validateHTML('');

      expect(result.isValid).toBe(false);
    });

    it('should reject whitespace-only HTML', () => {
      const result = validateHTML('   ');

      expect(result.isValid).toBe(false);
    });

    it('should reject onclick handlers', () => {
      const result = validateHTML('<div onclick="alert(1)">Text</div>');

      expect(result.isValid).toBe(false);
      expect(result.errors?.some(e => e.toLowerCase().includes('dangerous'))).toBe(true);
    });

    it('should reject javascript: protocol', () => {
      const result = validateHTML('<a href="javascript:alert(1)">Link</a>');

      expect(result.isValid).toBe(false);
    });

    it('should reject iframe tags', () => {
      const result = validateHTML('<iframe src="evil.com"></iframe>');

      expect(result.isValid).toBe(false);
    });

    it('should reject object tags', () => {
      const result = validateHTML('<object data="evil.swf"></object>');

      expect(result.isValid).toBe(false);
    });

    it('should reject embed tags', () => {
      const result = validateHTML('<embed src="evil.swf" />');

      expect(result.isValid).toBe(false);
    });

    it('should accept multiple safe elements', () => {
      const result = validateHTML(`
        <div class="container">
          <h1>Title</h1>
          <p>Paragraph with <strong>bold</strong> text</p>
          <button>Click</button>
        </div>
      `);

      expect(result.isValid).toBe(true);
    });

    it('should return error array on failure', () => {
      const result = validateHTML('<script>alert(1)</script>');

      expect(result.errors).toBeDefined();
      expect(Array.isArray(result.errors)).toBe(true);
      expect(result.errors!.length).toBeGreaterThan(0);
    });

    it('should detect onmouseover handler', () => {
      const result = validateHTML('<div onmouseover="alert(1)">Text</div>');

      expect(result.isValid).toBe(false);
    });
  });

  describe('extractScripts', () => {
    it('should extract script from HTML', () => {
      const html = '<div>Content</div><script>console.log("test")</script>';
      const result = extractScripts(html);

      expect(result.scripts.length).toBe(1);
      expect(result.scripts[0]).toContain('console.log');
    });

    it('should remove script tags from HTML', () => {
      const html = '<div>Content</div><script>alert(1)</script><p>More</p>';
      const result = extractScripts(html);

      expect(result.html).not.toContain('<script');
      expect(result.html).toContain('Content');
      expect(result.html).toContain('More');
    });

    it('should extract multiple scripts', () => {
      const html = '<script>var a = 1;</script><div>Content</div><script>var b = 2;</script>';
      const result = extractScripts(html);

      expect(result.scripts.length).toBe(2);
      expect(result.scripts[0]).toContain('a = 1');
      expect(result.scripts[1]).toContain('b = 2');
    });

    it('should handle HTML without scripts', () => {
      const html = '<div><p>Content</p></div>';
      const result = extractScripts(html);

      expect(result.scripts.length).toBe(0);
      expect(result.html).toBe(html.trim());
    });

    it('should handle empty HTML', () => {
      const result = extractScripts('');

      expect(result.scripts.length).toBe(0);
      expect(result.html).toBe('');
    });

    it('should preserve script content including special characters', () => {
      const scriptContent = 'const x = {a: 1, b: 2}; console.log("<test>");';
      const html = `<script>${scriptContent}</script>`;
      const result = extractScripts(html);

      expect(result.scripts[0]).toContain(scriptContent);
    });

    it('should handle nested script-like content', () => {
      const html = '<div class="script">Not a script</div><script>real script</script>';
      const result = extractScripts(html);

      expect(result.scripts.length).toBe(1);
      expect(result.html).toContain('class="script"');
    });

    it('should trim extracted scripts', () => {
      const html = '<script>  console.log("test");  </script>';
      const result = extractScripts(html);

      expect(result.scripts[0]).toBe('console.log("test");');
    });

    it('should return proper structure', () => {
      const result = extractScripts('<div>Test</div>');

      expect(result).toHaveProperty('html');
      expect(result).toHaveProperty('scripts');
      expect(result).toHaveProperty('styles');
      expect(Array.isArray(result.scripts)).toBe(true);
    });

    it('should handle script with attributes', () => {
      const html = '<script type="text/javascript">console.log("test");</script>';
      const result = extractScripts(html);

      expect(result.scripts.length).toBe(1);
      expect(result.scripts[0]).toContain('console.log');
    });

    it('should handle CDATA sections in scripts', () => {
      const html = '<script><![CDATA[var x = 1;]]></script><p>Text</p>';
      const result = extractScripts(html);

      expect(result.scripts.length).toBe(1);
      expect(result.html).toContain('Text');
    });
  });

  describe('Security edge cases', () => {
    it('should prevent SVG-based XSS', () => {
      const malicious = '<svg onload="alert(\'XSS\')"></svg>';
      const sanitized = sanitizeHTML(malicious);

      expect(sanitized).not.toContain('onload');
    });

    it('should prevent double encoding bypass', () => {
      const malicious = '<img src=x &quot;onerror=alert(1)&quot; />';
      const sanitized = sanitizeHTML(malicious);

      expect(sanitized).not.toContain('onerror');
    });

    it('should prevent null byte injection', () => {
      const malicious = '<img src="x"\x00 onerror="alert(1)" />';
      const sanitized = sanitizeHTML(malicious);

      expect(sanitized).not.toContain('onerror');
    });

    it('should handle very long HTML safely', () => {
      const longContent = 'a'.repeat(10000);
      const html = `<div>${longContent}</div>`;
      const sanitized = sanitizeHTML(html);

      expect(sanitized).toContain(longContent.substring(0, 100));
    });
  });
});
