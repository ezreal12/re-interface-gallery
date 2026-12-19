/**
 * Input Validation Module
 *
 * Implements 42 validation rules from DataModels_TypeSystem_Analysis.md Section 5
 * Validates ComponentDefinition input data before submission
 */

const TAG_REGEX = /^[a-z0-9_-]+$/;
const DANGEROUS_HTML_REGEX = /<script|<iframe|on\w+\s*=|javascript:/i;

export interface ValidationResult {
  valid: boolean;
  error?: string;
}

export interface FieldValidationErrors {
  [field: string]: string;
}

export interface ComponentValidationResult {
  valid: boolean;
  errors: FieldValidationErrors;
}

export function validateComponentName(value: string): ValidationResult {
  const trimmed = value.trim();

  if (trimmed.length === 0) {
    return { valid: false, error: 'Name is required' };
  }

  if (trimmed.length > 100) {
    return { valid: false, error: 'Name must be at most 100 characters' };
  }

  if (DANGEROUS_HTML_REGEX.test(trimmed)) {
    return { valid: false, error: 'Name cannot contain HTML/script tags or event handlers' };
  }

  return { valid: true };
}

export function validateHTMLCode(value: string): ValidationResult {
  if (value.trim().length === 0) {
    return { valid: false, error: 'HTML is required' };
  }

  if (value.length > 100000) {
    return { valid: false, error: 'HTML exceeds 100KB limit (100,000 characters)' };
  }

  if (/<script/i.test(value)) {
    return { valid: false, error: 'HTML cannot contain <script> tags (use JavaScript field)' };
  }

  if (/<iframe/i.test(value)) {
    return { valid: false, error: 'HTML cannot contain <iframe> tags' };
  }

  if (/on\w+\s*=/i.test(value)) {
    return { valid: false, error: 'HTML cannot contain inline event handlers (onclick, onload, etc.)' };
  }

  if (/javascript:/i.test(value)) {
    return { valid: false, error: 'HTML cannot contain javascript: protocol' };
  }

  try {
    const parser = new DOMParser();
    const doc = parser.parseFromString(value, 'text/html');
    const parseErrors = doc.querySelectorAll('parsererror');
    if (parseErrors.length > 0) {
      return { valid: false, error: 'HTML markup is malformed or unparseable' };
    }
  } catch (e) {
    return { valid: false, error: `HTML parsing failed: ${e instanceof Error ? e.message : 'unknown error'}` };
  }

  return { valid: true };
}

export function validateCSSCode(value: string): ValidationResult {
  if (value.trim().length === 0) {
    return { valid: false, error: 'CSS is required' };
  }

  if (value.length > 50000) {
    return { valid: false, error: 'CSS exceeds 50KB limit (50,000 characters)' };
  }

  if (/javascript:/i.test(value)) {
    return { valid: false, error: 'CSS cannot contain javascript: protocol' };
  }

  if (/expression\(/i.test(value)) {
    return { valid: false, error: 'CSS cannot contain expression() (IE legacy)' };
  }

  const openBraces = (value.match(/\{/g) || []).length;
  const closeBraces = (value.match(/\}/g) || []).length;
  if (openBraces !== closeBraces) {
    return { valid: false, error: `CSS has unbalanced braces (${openBraces} open, ${closeBraces} close)` };
  }

  return { valid: true };
}

export function validateJSCode(value: string): ValidationResult {
  if (value.length > 50000) {
    return { valid: false, error: 'JavaScript exceeds 50KB limit (50,000 characters)' };
  }

  if (/eval\s*\(/i.test(value)) {
    return { valid: false, error: 'JavaScript cannot use eval() function' };
  }

  if (/window\.parent/i.test(value)) {
    return { valid: false, error: 'JavaScript cannot access window.parent' };
  }

  if (/localStorage|sessionStorage/i.test(value)) {
    return { valid: false, error: 'JavaScript cannot access localStorage or sessionStorage' };
  }

  return { valid: true };
}

export function validateDescription(value: string): ValidationResult {
  const trimmed = value.trim();

  if (trimmed.length === 0) {
    return { valid: false, error: 'Description is required' };
  }

  if (trimmed.length > 200) {
    return { valid: false, error: 'Description must be at most 200 characters' };
  }

  if (DANGEROUS_HTML_REGEX.test(trimmed)) {
    return { valid: false, error: 'Description cannot contain HTML/script tags' };
  }

  return { valid: true };
}

export function validateAuthor(value: string): ValidationResult {
  const trimmed = value.trim();

  if (trimmed.length === 0) {
    return { valid: false, error: 'Author is required' };
  }

  if (trimmed.length > 50) {
    return { valid: false, error: 'Author must be at most 50 characters' };
  }

  if (DANGEROUS_HTML_REGEX.test(trimmed)) {
    return { valid: false, error: 'Author cannot contain HTML/script tags' };
  }

  return { valid: true };
}

export function validateTags(values: string[]): ValidationResult {
  if (values.length > 10) {
    return { valid: false, error: 'Maximum 10 tags allowed' };
  }

  const seen = new Set<string>();
  for (let i = 0; i < values.length; i++) {
    const tag = values[i].trim().toLowerCase();

    if (tag.length === 0) {
      return { valid: false, error: `Tag #${i + 1} is empty` };
    }

    if (tag.length < 2 || tag.length > 30) {
      return { valid: false, error: `Tag "${tag}" must be 2-30 characters` };
    }

    if (!TAG_REGEX.test(tag)) {
      return { valid: false, error: `Tag "${tag}" contains invalid characters (use a-z, 0-9, -, _)` };
    }

    if (seen.has(tag)) {
      return { valid: false, error: `Duplicate tag: "${tag}"` };
    }

    seen.add(tag);
  }

  return { valid: true };
}

export function validateThumbnail(file?: File): ValidationResult {
  if (!file) {
    return { valid: true };
  }

  if (!file.type.startsWith('image/')) {
    return { valid: false, error: 'Thumbnail must be an image file' };
  }

  const maxSize = 500 * 1024;
  if (file.size > maxSize) {
    return { valid: false, error: `Thumbnail must be less than 500KB (current: ${Math.round(file.size / 1024)}KB)` };
  }

  return { valid: true };
}

export function validateCategory(value: string): ValidationResult {
  const validCategories = [
    'Button',
    'Card',
    'Form',
    'Layout',
    'Navigation',
    'Other'
  ];

  if (value && !validCategories.includes(value)) {
    return { valid: false, error: `Category must be one of: ${validCategories.join(', ')}` };
  }

  return { valid: true };
}

export interface ComponentInputData {
  name: string;
  html: string;
  css: string;
  javascript?: string;
  description: string;
  author: string;
  tags?: string[];
  thumbnail?: File;
  category?: string;
}

export function validateComponentData(data: Partial<ComponentInputData>): ComponentValidationResult {
  const errors: FieldValidationErrors = {};

  const nameResult = validateComponentName(data.name || '');
  if (!nameResult.valid) {
    errors.name = nameResult.error!;
  }

  const htmlResult = validateHTMLCode(data.html || '');
  if (!htmlResult.valid) {
    errors.html = htmlResult.error!;
  }

  const cssResult = validateCSSCode(data.css || '');
  if (!cssResult.valid) {
    errors.css = cssResult.error!;
  }

  if (data.javascript) {
    const jsResult = validateJSCode(data.javascript);
    if (!jsResult.valid) {
      errors.javascript = jsResult.error!;
    }
  }

  const descResult = validateDescription(data.description || '');
  if (!descResult.valid) {
    errors.description = descResult.error!;
  }

  const authorResult = validateAuthor(data.author || '');
  if (!authorResult.valid) {
    errors.author = authorResult.error!;
  }

  if (data.tags && data.tags.length > 0) {
    const tagsResult = validateTags(data.tags);
    if (!tagsResult.valid) {
      errors.tags = tagsResult.error!;
    }
  }

  if (data.thumbnail) {
    const thumbResult = validateThumbnail(data.thumbnail);
    if (!thumbResult.valid) {
      errors.thumbnail = thumbResult.error!;
    }
  }

  if (data.category) {
    const catResult = validateCategory(data.category);
    if (!catResult.valid) {
      errors.category = catResult.error!;
    }
  }

  return {
    valid: Object.keys(errors).length === 0,
    errors
  };
}
