import { z } from 'zod';
import type { ValidationResult, ComponentMetadata } from '../types/component';

const ComponentMetadataSchema = z.object({
  id: z.string().min(1, 'Component ID is required'),
  name: z.string().min(1, 'Name is required').max(100, 'Name must be less than 100 characters'),
  description: z.string().min(1, 'Description is required').max(500, 'Description must be less than 500 characters'),
  category: z.string().min(1, 'Category is required'),
  tags: z.array(z.string()).min(1, 'At least one tag is required'),
  author: z.string().min(1, 'Author is required'),
  createdAt: z.string(),
  stars: z.number().int().min(0, 'Stars must be non-negative').optional(),
  type: z.enum(['component', 'template', 'snippet']).optional(),
  html: z.string().min(1, 'HTML content is required'),
  css: z.string(),
  javascript: z.string().optional().default(''),
  thumbnail: z.string().optional(),
  preview: z.string().optional(),
  updatedAt: z.string().optional(),
  metadata: z.record(z.string(), z.unknown()).optional(),
});

const HTMLContentSchema = z.string().min(1, 'HTML content cannot be empty');

const CSSContentSchema = z.string();

const JavaScriptContentSchema = z.string();

/**
 * Validates a component metadata object using Zod schema
 * @param data - Unknown data to validate as ComponentMetadata
 * @returns Validation result with typed data or errors
 */
export function validateComponent(data: unknown): ValidationResult<ComponentMetadata> {
  try {
    const result = ComponentMetadataSchema.safeParse(data);

    if (result.success) {
      return {
        isValid: true,
        data: result.data as ComponentMetadata,
      };
    }

    const errors = result.error.errors.map(err => {
      const path = err.path.join('.');
      return `${path}: ${err.message}`;
    });

    return {
      isValid: false,
      errors,
    };
  } catch (error) {
    return {
      isValid: false,
      errors: [`Validation error: ${error instanceof Error ? error.message : 'Unknown error'}`],
    };
  }
}

/**
 * Validates HTML content
 * @param html - HTML string to validate
 * @returns Validation result
 */
export function validateHTML(html: string): ValidationResult<string> {
  try {
    const result = HTMLContentSchema.safeParse(html);

    if (result.success) {
      const errors: string[] = [];

      const dangerousPatterns = [
        { pattern: /<script/i, message: 'Script tags are not allowed' },
        { pattern: /javascript:/i, message: 'JavaScript protocol is not allowed' },
        { pattern: /on\w+\s*=/i, message: 'Inline event handlers are not allowed' },
        { pattern: /<iframe/i, message: 'Iframe tags are not allowed' },
        { pattern: /<object/i, message: 'Object tags are not allowed' },
        { pattern: /<embed/i, message: 'Embed tags are not allowed' },
      ];

      dangerousPatterns.forEach(({ pattern, message }) => {
        if (pattern.test(html)) {
          errors.push(message);
        }
      });

      try {
        const parser = new DOMParser();
        const doc = parser.parseFromString(html, 'text/html');
        const parserError = doc.querySelector('parsererror');

        if (parserError) {
          errors.push('HTML parsing error detected');
        }
      } catch (parseError) {
        errors.push('Failed to parse HTML');
      }

      if (errors.length > 0) {
        return {
          isValid: false,
          errors,
        };
      }

      return {
        isValid: true,
        data: result.data,
      };
    }

    return {
      isValid: false,
      errors: result.error.errors.map(err => err.message),
    };
  } catch (error) {
    return {
      isValid: false,
      errors: [`HTML validation error: ${error instanceof Error ? error.message : 'Unknown error'}`],
    };
  }
}

/**
 * Validates CSS content
 * @param css - CSS string to validate
 * @returns Validation result
 */
export function validateCSS(css: string): ValidationResult<string> {
  try {
    const result = CSSContentSchema.safeParse(css);

    if (result.success) {
      const errors: string[] = [];

      const dangerousPatterns = [
        { pattern: /javascript:/i, message: 'JavaScript protocol in CSS is not allowed' },
        { pattern: /expression\s*\(/i, message: 'CSS expressions are not allowed' },
        { pattern: /@import/i, message: 'CSS @import is not allowed' },
        { pattern: /behavior\s*:/i, message: 'CSS behavior property is not allowed' },
        { pattern: /<script/i, message: 'Script tags in CSS are not allowed' },
      ];

      dangerousPatterns.forEach(({ pattern, message }) => {
        if (pattern.test(css)) {
          errors.push(message);
        }
      });

      const openBraces = (css.match(/{/g) || []).length;
      const closeBraces = (css.match(/}/g) || []).length;

      if (openBraces !== closeBraces) {
        errors.push('Unbalanced braces in CSS');
      }

      if (errors.length > 0) {
        return {
          isValid: false,
          errors,
        };
      }

      return {
        isValid: true,
        data: result.data,
      };
    }

    return {
      isValid: false,
      errors: result.error.errors.map(err => err.message),
    };
  } catch (error) {
    return {
      isValid: false,
      errors: [`CSS validation error: ${error instanceof Error ? error.message : 'Unknown error'}`],
    };
  }
}

/**
 * Validates JavaScript content
 * @param js - JavaScript string to validate
 * @returns Validation result
 */
export function validateJavaScript(js: string): ValidationResult<string> {
  try {
    const result = JavaScriptContentSchema.safeParse(js);

    if (result.success) {
      const errors: string[] = [];

      if (js.trim().length === 0) {
        return {
          isValid: true,
          data: result.data,
        };
      }

      const dangerousPatterns = [
        { pattern: /eval\s*\(/i, message: 'eval() is not recommended' },
        { pattern: /Function\s*\(/i, message: 'Function constructor is not recommended' },
        { pattern: /document\.write/i, message: 'document.write() is not recommended' },
      ];

      dangerousPatterns.forEach(({ pattern, message }) => {
        if (pattern.test(js)) {
          errors.push(message);
        }
      });

      try {
        new Function(js);
      } catch (syntaxError) {
        if (syntaxError instanceof Error) {
          errors.push(`Syntax error: ${syntaxError.message}`);
        }
      }

      const openBraces = (js.match(/{/g) || []).length;
      const closeBraces = (js.match(/}/g) || []).length;

      if (openBraces !== closeBraces) {
        errors.push('Unbalanced braces in JavaScript');
      }

      const openParens = (js.match(/\(/g) || []).length;
      const closeParens = (js.match(/\)/g) || []).length;

      if (openParens !== closeParens) {
        errors.push('Unbalanced parentheses in JavaScript');
      }

      if (errors.length > 0) {
        return {
          isValid: false,
          errors,
        };
      }

      return {
        isValid: true,
        data: result.data,
      };
    }

    return {
      isValid: false,
      errors: result.error.errors.map(err => err.message),
    };
  } catch (error) {
    return {
      isValid: false,
      errors: [`JavaScript validation error: ${error instanceof Error ? error.message : 'Unknown error'}`],
    };
  }
}

/**
 * Validates component metadata
 * @param metadata - Metadata object to validate
 * @returns Validation result
 */
export function validateComponentMetadata(metadata: unknown): ValidationResult<ComponentMetadata> {
  return validateComponent(metadata);
}

/**
 * Validates multiple components
 * @param components - Array of components to validate
 * @returns Validation result for each component
 */
export function validateComponents(
  components: unknown[]
): Array<ValidationResult<ComponentMetadata>> {
  return components.map(comp => validateComponent(comp));
}

/**
 * Validates a partial component update
 * @param update - Partial component data
 * @returns Validation result
 */
export function validatePartialComponent(
  update: Partial<ComponentMetadata>
): ValidationResult<Partial<ComponentMetadata>> {
  try {
    const PartialComponentSchema = ComponentMetadataSchema.partial();
    const result = PartialComponentSchema.safeParse(update);

    if (result.success) {
      return {
        isValid: true,
        data: result.data as Partial<ComponentMetadata>,
      };
    }

    const errors = result.error.errors.map(err => {
      const path = err.path.join('.');
      return `${path}: ${err.message}`;
    });

    return {
      isValid: false,
      errors,
    };
  } catch (error) {
    return {
      isValid: false,
      errors: [`Validation error: ${error instanceof Error ? error.message : 'Unknown error'}`],
    };
  }
}

/**
 * Validates component ID format
 * @param id - Component ID to validate
 * @returns Validation result
 */
export function validateComponentId(id: string): ValidationResult<string> {
  const idSchema = z.string().regex(/^comp-[a-zA-Z0-9-]+$/, 'Invalid component ID format');

  try {
    const result = idSchema.safeParse(id);

    if (result.success) {
      return {
        isValid: true,
        data: result.data,
      };
    }

    return {
      isValid: false,
      errors: result.error.errors.map(err => err.message),
    };
  } catch (error) {
    return {
      isValid: false,
      errors: [`ID validation error: ${error instanceof Error ? error.message : 'Unknown error'}`],
    };
  }
}

/**
 * Validates tags array
 * @param tags - Tags array to validate
 * @returns Validation result
 */
export function validateTags(tags: unknown): ValidationResult<string[]> {
  const tagsSchema = z.array(z.string().min(1)).min(1, 'At least one tag is required');

  try {
    const result = tagsSchema.safeParse(tags);

    if (result.success) {
      return {
        isValid: true,
        data: result.data,
      };
    }

    return {
      isValid: false,
      errors: result.error.errors.map(err => err.message),
    };
  } catch (error) {
    return {
      isValid: false,
      errors: [`Tags validation error: ${error instanceof Error ? error.message : 'Unknown error'}`],
    };
  }
}
