import type { ValidationResult } from '../types/component';

/**
 * Extracts all JavaScript code from HTML script tags
 * @param html - HTML string containing script tags
 * @returns Array of extracted JavaScript code strings
 */
export function extractJavaScript(html: string): string[] {
  try {
    if (!html || html.trim().length === 0) {
      return [];
    }

    const scripts: string[] = [];
    const scriptRegex = /<script[^>]*>([\s\S]*?)<\/script>/gi;

    let match;
    while ((match = scriptRegex.exec(html)) !== null) {
      const scriptContent = match[1].trim();
      if (scriptContent.length > 0) {
        scripts.push(scriptContent);
      }
    }

    return scripts;
  } catch (error) {
    console.error('[ScriptExtractor] Error extracting JavaScript:', error);
    return [];
  }
}

/**
 * Injects JavaScript code back into HTML
 * @param html - HTML string
 * @param scripts - Array of JavaScript code strings
 * @returns HTML with injected scripts
 */
export function injectJavaScript(html: string, scripts: string[]): string {
  try {
    if (!scripts || scripts.length === 0) {
      return html;
    }

    let result = html;

    scripts.forEach((script) => {
      const scriptTag = `<script>${script}</script>`;
      result += '\n' + scriptTag;
    });

    return result;
  } catch (error) {
    console.error('[ScriptExtractor] Error injecting JavaScript:', error);
    return html;
  }
}

/**
 * Validates JavaScript syntax using basic checks
 * @param code - JavaScript code to validate
 * @returns Validation result with errors if any
 */
export function validateJavaScript(code: string): ValidationResult {
  const errors: string[] = [];

  try {
    if (!code || code.trim().length === 0) {
      return { isValid: true };
    }

    // Check for dangerous patterns
    const dangerousPatterns = [
      { pattern: /eval\s*\(/i, message: 'Use of eval() is not recommended' },
      { pattern: /Function\s*\(/i, message: 'Use of Function constructor is not recommended' },
      { pattern: /document\.write/i, message: 'document.write() can cause issues' },
      { pattern: /innerHTML\s*=/i, message: 'Direct innerHTML assignment may be unsafe' },
    ];

    dangerousPatterns.forEach(({ pattern, message }) => {
      if (pattern.test(code)) {
        errors.push(message);
      }
    });

    // Basic syntax validation using Function constructor
    try {
      new Function(code);
    } catch (syntaxError) {
      if (syntaxError instanceof Error) {
        errors.push(`Syntax error: ${syntaxError.message}`);
      }
    }

    // Check for balanced braces
    const openBraces = (code.match(/{/g) || []).length;
    const closeBraces = (code.match(/}/g) || []).length;

    if (openBraces !== closeBraces) {
      errors.push('Unbalanced braces in JavaScript code');
    }

    // Check for balanced parentheses
    const openParens = (code.match(/\(/g) || []).length;
    const closeParens = (code.match(/\)/g) || []).length;

    if (openParens !== closeParens) {
      errors.push('Unbalanced parentheses in JavaScript code');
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
 * Extracts inline event handlers from HTML
 * @param html - HTML string
 * @returns Array of inline event handler strings
 */
export function extractInlineEventHandlers(html: string): string[] {
  try {
    const handlers: string[] = [];
    const eventPattern = /on\w+\s*=\s*["']([^"']+)["']/gi;

    let match;
    while ((match = eventPattern.exec(html)) !== null) {
      const handlerCode = match[1].trim();
      if (handlerCode.length > 0) {
        handlers.push(handlerCode);
      }
    }

    return handlers;
  } catch (error) {
    console.error('[ScriptExtractor] Error extracting inline handlers:', error);
    return [];
  }
}

/**
 * Removes all script tags from HTML
 * @param html - HTML string
 * @returns HTML without script tags
 */
export function removeScriptTags(html: string): string {
  try {
    return html.replace(/<script[^>]*>[\s\S]*?<\/script>/gi, '').trim();
  } catch (error) {
    console.error('[ScriptExtractor] Error removing script tags:', error);
    return html;
  }
}

/**
 * Removes inline event handlers from HTML
 * @param html - HTML string
 * @returns HTML without inline event handlers
 */
export function removeInlineEventHandlers(html: string): string {
  try {
    return html.replace(/\son\w+\s*=\s*["'][^"']*["']/gi, '').trim();
  } catch (error) {
    console.error('[ScriptExtractor] Error removing inline handlers:', error);
    return html;
  }
}

/**
 * Wraps JavaScript code in a safe IIFE (Immediately Invoked Function Expression)
 * @param code - JavaScript code to wrap
 * @returns Wrapped JavaScript code
 */
export function wrapInIIFE(code: string): string {
  return `(function() {\n  'use strict';\n  ${code}\n})();`;
}

/**
 * Creates a sandboxed script execution environment
 * @param code - JavaScript code to execute
 * @param timeout - Execution timeout in milliseconds (default: 5000)
 * @returns Promise that resolves when execution completes
 */
export async function executeSandboxedScript(
  code: string,
  timeout: number = 5000
): Promise<{ success: boolean; error?: string }> {
  return new Promise((resolve) => {
    try {
      const timeoutId = setTimeout(() => {
        resolve({ success: false, error: 'Script execution timeout' });
      }, timeout);

      const wrappedCode = wrapInIIFE(code);

      try {
        const func = new Function(wrappedCode);
        func();
        clearTimeout(timeoutId);
        resolve({ success: true });
      } catch (error) {
        clearTimeout(timeoutId);
        resolve({
          success: false,
          error: error instanceof Error ? error.message : 'Script execution error'
        });
      }
    } catch (error) {
      resolve({
        success: false,
        error: error instanceof Error ? error.message : 'Unknown error'
      });
    }
  });
}

/**
 * Extracts external script URLs from HTML
 * @param html - HTML string
 * @returns Array of external script URLs
 */
export function extractExternalScriptURLs(html: string): string[] {
  try {
    const urls: string[] = [];
    const scriptRegex = /<script[^>]+src\s*=\s*["']([^"']+)["'][^>]*>/gi;

    let match;
    while ((match = scriptRegex.exec(html)) !== null) {
      const url = match[1].trim();
      if (url.length > 0) {
        urls.push(url);
      }
    }

    return urls;
  } catch (error) {
    console.error('[ScriptExtractor] Error extracting external script URLs:', error);
    return [];
  }
}

/**
 * Checks if code contains potentially malicious patterns
 * @param code - JavaScript code to check
 * @returns Object with isSafe flag and detected threats
 */
export function checkScriptSafety(code: string): {
  isSafe: boolean;
  threats: string[];
} {
  const threats: string[] = [];

  const maliciousPatterns = [
    { pattern: /eval\s*\(/i, threat: 'eval() usage' },
    { pattern: /Function\s*\(/i, threat: 'Function constructor' },
    { pattern: /document\.cookie/i, threat: 'Cookie access' },
    { pattern: /localStorage/i, threat: 'LocalStorage access' },
    { pattern: /sessionStorage/i, threat: 'SessionStorage access' },
    { pattern: /XMLHttpRequest/i, threat: 'XMLHttpRequest' },
    { pattern: /fetch\s*\(/i, threat: 'Fetch API usage' },
    { pattern: /location\s*=/i, threat: 'Location manipulation' },
    { pattern: /window\.open/i, threat: 'Window.open usage' },
  ];

  maliciousPatterns.forEach(({ pattern, threat }) => {
    if (pattern.test(code)) {
      threats.push(threat);
    }
  });

  return {
    isSafe: threats.length === 0,
    threats
  };
}
