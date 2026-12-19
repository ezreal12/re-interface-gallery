/**
 * Formats HTML content with proper indentation
 * @param html - HTML string to format
 * @param indent - Number of spaces for indentation (default: 2)
 * @returns Formatted HTML string
 */
export function formatHTML(html: string, indent: number = 2): string {
  try {
    if (!html || html.trim().length === 0) {
      return '';
    }

    const tab = ' '.repeat(indent);
    let formatted = '';
    let level = 0;

    // Remove existing whitespace between tags
    const cleaned = html.replace(/>\s+</g, '><').trim();

    // Split by tags
    const tokens = cleaned.split(/(<[^>]+>)/g).filter(token => token.trim().length > 0);

    tokens.forEach((token) => {
      const trimmedToken = token.trim();

      if (trimmedToken.startsWith('</')) {
        // Closing tag
        level = Math.max(0, level - 1);
        formatted += tab.repeat(level) + trimmedToken + '\n';
      } else if (trimmedToken.startsWith('<')) {
        // Opening or self-closing tag
        formatted += tab.repeat(level) + trimmedToken + '\n';

        // Check if it's not a self-closing tag
        if (!trimmedToken.endsWith('/>') && !isSelfClosingTag(trimmedToken)) {
          level++;
        }
      } else {
        // Text content
        const content = trimmedToken.trim();
        if (content.length > 0) {
          formatted += tab.repeat(level) + content + '\n';
        }
      }
    });

    return formatted.trim();
  } catch (error) {
    console.error('[CodeFormatter] Error formatting HTML:', error);
    return html;
  }
}

/**
 * Formats CSS content with proper indentation
 * @param css - CSS string to format
 * @param indent - Number of spaces for indentation (default: 2)
 * @returns Formatted CSS string
 */
export function formatCSS(css: string, indent: number = 2): string {
  try {
    if (!css || css.trim().length === 0) {
      return '';
    }

    const tab = ' '.repeat(indent);
    let formatted = '';
    let level = 0;

    // Remove extra whitespace
    const cleaned = css
      .replace(/\s*{\s*/g, ' {\n')
      .replace(/\s*}\s*/g, '\n}\n')
      .replace(/\s*;\s*/g, ';\n')
      .replace(/\s*,\s*/g, ', ')
      .trim();

    const lines = cleaned.split('\n');

    lines.forEach((line) => {
      const trimmedLine = line.trim();

      if (trimmedLine.length === 0) {
        return;
      }

      if (trimmedLine === '}') {
        level = Math.max(0, level - 1);
        formatted += tab.repeat(level) + trimmedLine + '\n';
      } else if (trimmedLine.endsWith('{')) {
        formatted += tab.repeat(level) + trimmedLine + '\n';
        level++;
      } else {
        formatted += tab.repeat(level) + trimmedLine + '\n';
      }
    });

    return formatted.trim();
  } catch (error) {
    console.error('[CodeFormatter] Error formatting CSS:', error);
    return css;
  }
}

/**
 * Formats JavaScript content with basic indentation
 * @param js - JavaScript string to format
 * @param indent - Number of spaces for indentation (default: 2)
 * @returns Formatted JavaScript string
 */
export function formatJS(js: string, indent: number = 2): string {
  try {
    if (!js || js.trim().length === 0) {
      return '';
    }

    const tab = ' '.repeat(indent);
    let formatted = '';
    let level = 0;

    const lines = js.split('\n');

    lines.forEach((line) => {
      const trimmedLine = line.trim();

      if (trimmedLine.length === 0) {
        formatted += '\n';
        return;
      }

      // Count braces (simplified, doesn't handle strings properly)
      const openBraces = (trimmedLine.match(/{/g) || []).length;
      const closeBraces = (trimmedLine.match(/}/g) || []).length;

      // Adjust level for closing braces at start
      if (trimmedLine.startsWith('}')) {
        level = Math.max(0, level - 1);
      }

      formatted += tab.repeat(level) + trimmedLine + '\n';

      // Adjust level based on braces
      level += openBraces - closeBraces;
      level = Math.max(0, level);
    });

    return formatted.trim();
  } catch (error) {
    console.error('[CodeFormatter] Error formatting JavaScript:', error);
    return js;
  }
}

/**
 * Escapes HTML special characters
 * @param html - HTML string to escape
 * @returns Escaped HTML string safe for display
 */
export function escapeHTML(html: string): string {
  const escapeMap: Record<string, string> = {
    '&': '&amp;',
    '<': '&lt;',
    '>': '&gt;',
    '"': '&quot;',
    "'": '&#x27;',
    '/': '&#x2F;',
  };

  return html.replace(/[&<>"'/]/g, (char) => escapeMap[char] || char);
}

/**
 * Unescapes HTML entities
 * @param html - Escaped HTML string
 * @returns Unescaped HTML string
 */
export function unescapeHTML(html: string): string {
  const unescapeMap: Record<string, string> = {
    '&amp;': '&',
    '&lt;': '<',
    '&gt;': '>',
    '&quot;': '"',
    '&#x27;': "'",
    '&#x2F;': '/',
  };

  return html.replace(/&(?:amp|lt|gt|quot|#x27|#x2F);/g, (entity) => unescapeMap[entity] || entity);
}

/**
 * Gets Prism.js language identifier for syntax highlighting
 * @param type - Code type ('html', 'css', or 'js')
 * @returns Prism language identifier
 */
export function getPrismLanguage(type: 'html' | 'css' | 'js'): string {
  const languageMap: Record<string, string> = {
    html: 'markup',
    css: 'css',
    js: 'javascript',
  };

  return languageMap[type] || 'markup';
}

/**
 * Minifies HTML by removing unnecessary whitespace
 * @param html - HTML string to minify
 * @returns Minified HTML string
 */
export function minifyHTML(html: string): string {
  try {
    return html
      .replace(/\n\s*/g, ' ')
      .replace(/\s{2,}/g, ' ')
      .replace(/>\s+</g, '><')
      .trim();
  } catch (error) {
    console.error('[CodeFormatter] Error minifying HTML:', error);
    return html;
  }
}

/**
 * Minifies CSS by removing unnecessary whitespace
 * @param css - CSS string to minify
 * @returns Minified CSS string
 */
export function minifyCSS(css: string): string {
  try {
    return css
      .replace(/\n\s*/g, '')
      .replace(/\s{2,}/g, ' ')
      .replace(/\s*{\s*/g, '{')
      .replace(/\s*}\s*/g, '}')
      .replace(/\s*:\s*/g, ':')
      .replace(/\s*;\s*/g, ';')
      .replace(/\s*,\s*/g, ',')
      .trim();
  } catch (error) {
    console.error('[CodeFormatter] Error minifying CSS:', error);
    return css;
  }
}

/**
 * Checks if an HTML tag is self-closing
 * @param tag - HTML tag string
 * @returns True if tag is self-closing
 */
function isSelfClosingTag(tag: string): boolean {
  const selfClosingTags = [
    'area', 'base', 'br', 'col', 'embed', 'hr', 'img', 'input',
    'link', 'meta', 'param', 'source', 'track', 'wbr'
  ];

  const tagName = tag.match(/<(\w+)/)?.[1]?.toLowerCase();
  return tagName ? selfClosingTags.includes(tagName) : false;
}

/**
 * Wraps code in pre/code tags for display
 * @param code - Code string to wrap
 * @param language - Language for syntax highlighting
 * @returns HTML string with wrapped code
 */
export function wrapCodeForDisplay(code: string, language: 'html' | 'css' | 'js'): string {
  const escapedCode = escapeHTML(code);
  const prismLang = getPrismLanguage(language);
  return `<pre><code class="language-${prismLang}">${escapedCode}</code></pre>`;
}
