import DOMPurify from 'dompurify';
import type { ValidationResult, ExtractedContent, DOMPurifyConfig } from '../types/component';

const DEFAULT_CONFIG: DOMPurify.Config = {
  ALLOWED_TAGS: [
    'div', 'span', 'p', 'a', 'button', 'input', 'label', 'img',
    'h1', 'h2', 'h3', 'h4', 'h5', 'h6',
    'ul', 'ol', 'li', 'table', 'thead', 'tbody', 'tr', 'th', 'td',
    'form', 'section', 'article', 'nav', 'header', 'footer', 'main'
  ],
  ALLOWED_ATTR: [
    'class', 'id', 'href', 'title', 'alt', 'src', 'type', 'value',
    'placeholder', 'name', 'data-*', 'aria-*', 'role'
  ],
  FORBID_TAGS: ['script', 'style', 'iframe', 'object', 'embed'],
  FORBID_ATTR: ['onerror', 'onload', 'onclick', 'onmouseover'],
  ADD_ATTR: ['target'],
  ALLOW_DATA_ATTR: true,
  ALLOW_ARIA_ATTR: true,
};

/**
 * Sanitizes HTML content to prevent XSS attacks
 * @param html - Raw HTML string to sanitize
 * @param config - Optional DOMPurify configuration
 * @returns Sanitized HTML string
 */
export function sanitizeHTML(html: string, config?: DOMPurifyConfig): string {
  try {
    const mergedConfig = config ? { ...DEFAULT_CONFIG, ...config } : DEFAULT_CONFIG;
    const clean = DOMPurify.sanitize(html, mergedConfig as any);

    // Add target="_blank" to all links automatically
    const parser = new DOMParser();
    const doc = parser.parseFromString(clean.toString(), 'text/html');
    const links = doc.querySelectorAll('a[href]');
    links.forEach(link => {
      link.setAttribute('target', '_blank');
      link.setAttribute('rel', 'noopener noreferrer');
    });

    return doc.body.innerHTML;
  } catch (error) {
    console.error('[Sanitizer] Error sanitizing HTML:', error);
    return '';
  }
}

/**
 * Extracts script tags and returns cleaned HTML with extracted scripts
 * @param html - HTML string containing script tags
 * @returns Object with cleaned HTML and extracted scripts
 */
export function extractScripts(html: string): ExtractedContent {
  try {
    const scripts: string[] = [];
    const scriptRegex = /<script[^>]*>([\s\S]*?)<\/script>/gi;

    let match;
    while ((match = scriptRegex.exec(html)) !== null) {
      const scriptContent = match[1].trim();
      if (scriptContent) {
        scripts.push(scriptContent);
      }
    }

    const cleanedHTML = html.replace(scriptRegex, '');

    return {
      html: cleanedHTML.trim(),
      scripts,
      styles: []
    };
  } catch (error) {
    console.error('[Sanitizer] Error extracting scripts:', error);
    return {
      html,
      scripts: [],
      styles: []
    };
  }
}

/**
 * Validates HTML structure and content
 * @param html - HTML string to validate
 * @returns Validation result with success status and errors
 */
export function validateHTML(html: string): ValidationResult {
  const errors: string[] = [];

  try {
    if (!html || html.trim().length === 0) {
      errors.push('HTML content is empty');
      return { isValid: false, errors };
    }

    // Check for dangerous patterns
    const dangerousPatterns = [
      /<script/i,
      /javascript:/i,
      /on\w+\s*=/i, // Event handlers
      /<iframe/i,
      /<object/i,
      /<embed/i
    ];

    dangerousPatterns.forEach(pattern => {
      if (pattern.test(html)) {
        errors.push(`Potentially dangerous content detected: ${pattern.source}`);
      }
    });

    // Try parsing HTML
    const parser = new DOMParser();
    const doc = parser.parseFromString(html, 'text/html');
    const parserError = doc.querySelector('parsererror');

    if (parserError) {
      errors.push('HTML parsing error detected');
    }

    // Check for balanced tags
    const openTags = (html.match(/<([a-z][a-z0-9]*)\b[^>]*>/gi) || []).length;
    const closeTags = (html.match(/<\/[a-z][a-z0-9]*>/gi) || []).length;
    const selfClosing = (html.match(/<[a-z][a-z0-9]*[^>]*\/>/gi) || []).length;

    if (openTags !== closeTags + selfClosing) {
      errors.push('Unbalanced HTML tags detected');
    }

    return {
      isValid: errors.length === 0,
      errors: errors.length > 0 ? errors : undefined
    };
  } catch (error) {
    errors.push(`Validation error: ${error instanceof Error ? error.message : 'Unknown error'}`);
    return { isValid: false, errors };
  }
}

/**
 * Sanitizes CSS content to prevent injection attacks
 * @param css - CSS string to sanitize
 * @returns Sanitized CSS string
 */
export function sanitizeCSS(css: string): string {
  try {
    if (!css || css.trim().length === 0) {
      return '';
    }

    // Remove dangerous CSS patterns
    let cleanCSS = css
      .replace(/javascript:/gi, '')
      .replace(/expression\s*\(/gi, '')
      .replace(/behavior\s*:/gi, '')
      .replace(/@import/gi, '')
      .replace(/binding\s*:/gi, '');

    // Remove <script> tags if somehow present in CSS
    cleanCSS = cleanCSS.replace(/<script[\s\S]*?<\/script>/gi, '');

    return cleanCSS.trim();
  } catch (error) {
    console.error('[Sanitizer] Error sanitizing CSS:', error);
    return '';
  }
}

/**
 * Validates CSS syntax
 * @param css - CSS string to validate
 * @returns Validation result
 */
export function validateCSS(css: string): ValidationResult {
  const errors: string[] = [];

  try {
    if (!css || css.trim().length === 0) {
      return { isValid: true };
    }

    // Check for dangerous patterns
    const dangerousPatterns = [
      /javascript:/i,
      /expression\s*\(/i,
      /@import/i,
      /behavior\s*:/i,
      /<script/i
    ];

    dangerousPatterns.forEach(pattern => {
      if (pattern.test(css)) {
        errors.push(`Potentially dangerous CSS content: ${pattern.source}`);
      }
    });

    // Basic syntax validation
    const openBraces = (css.match(/{/g) || []).length;
    const closeBraces = (css.match(/}/g) || []).length;

    if (openBraces !== closeBraces) {
      errors.push('Unbalanced braces in CSS');
    }

    return {
      isValid: errors.length === 0,
      errors: errors.length > 0 ? errors : undefined
    };
  } catch (error) {
    errors.push(`CSS validation error: ${error instanceof Error ? error.message : 'Unknown error'}`);
    return { isValid: false, errors };
  }
}
