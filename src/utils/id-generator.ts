/**
 * Generates a UUID v4 compliant unique identifier
 * @returns UUID v4 string
 */
export function generateUUID(): string {
  try {
    if (typeof crypto !== 'undefined' && crypto.randomUUID) {
      return crypto.randomUUID();
    }

    // Fallback implementation
    return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, (c) => {
      const r = (Math.random() * 16) | 0;
      const v = c === 'x' ? r : (r & 0x3) | 0x8;
      return v.toString(16);
    });
  } catch (error) {
    console.error('[IDGenerator] Error generating UUID:', error);
    return `fallback-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
  }
}

/**
 * Generates a unique ID for components with prefix
 * @returns Component ID string (format: comp-{uuid})
 */
export function generateComponentId(): string {
  const uuid = generateUUID();
  return `comp-${uuid}`;
}

/**
 * Generates a unique ID for DOM elements with optional prefix
 * @param prefix - Optional prefix for the ID (default: 'elem')
 * @returns Element ID string
 */
export function generateElementId(prefix: string = 'elem'): string {
  const timestamp = Date.now();
  const random = Math.random().toString(36).substr(2, 9);
  return `${prefix}-${timestamp}-${random}`;
}

/**
 * Validates if a string is a valid UUID v4
 * @param id - String to validate
 * @returns True if valid UUID v4
 */
export function isValidUUID(id: string): boolean {
  const uuidRegex = /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;
  return uuidRegex.test(id);
}

/**
 * Generates a short unique ID (8 characters)
 * @returns Short ID string
 */
export function generateShortId(): string {
  return Math.random().toString(36).substr(2, 8);
}

/**
 * Generates a unique sandbox frame ID
 * @returns Sandbox frame ID string
 */
export function generateSandboxId(): string {
  return `sandbox-${generateShortId()}`;
}

/**
 * Generates a unique preview ID
 * @returns Preview ID string
 */
export function generatePreviewId(): string {
  return `preview-${generateShortId()}`;
}

/**
 * Generates a unique modal ID
 * @returns Modal ID string
 */
export function generateModalId(): string {
  return `modal-${generateShortId()}`;
}

/**
 * Generates a unique tab ID
 * @returns Tab ID string
 */
export function generateTabId(): string {
  return `tab-${generateShortId()}`;
}

/**
 * Checks if an element ID already exists in the DOM
 * @param id - Element ID to check
 * @returns True if ID exists in DOM
 */
export function isElementIdExists(id: string): boolean {
  return document.getElementById(id) !== null;
}

/**
 * Generates a unique element ID that doesn't exist in the DOM
 * @param prefix - Prefix for the ID
 * @param maxAttempts - Maximum number of generation attempts (default: 100)
 * @returns Unique element ID
 */
export function generateUniqueElementId(prefix: string = 'elem', maxAttempts: number = 100): string {
  for (let i = 0; i < maxAttempts; i++) {
    const id = generateElementId(prefix);
    if (!isElementIdExists(id)) {
      return id;
    }
  }

  // Fallback with timestamp to ensure uniqueness
  return `${prefix}-${Date.now()}-${Math.random().toString(36).substr(2, 12)}`;
}

/**
 * Extracts the prefix from a generated ID
 * @param id - ID string to extract prefix from
 * @returns Prefix string or null if not found
 */
export function extractIdPrefix(id: string): string | null {
  const match = id.match(/^([a-z]+)-/i);
  return match ? match[1] : null;
}

/**
 * Validates if an ID follows the expected format
 * @param id - ID string to validate
 * @param expectedPrefix - Optional expected prefix
 * @returns True if ID is valid
 */
export function isValidGeneratedId(id: string, expectedPrefix?: string): boolean {
  if (!id || typeof id !== 'string') {
    return false;
  }

  const parts = id.split('-');
  if (parts.length < 2) {
    return false;
  }

  if (expectedPrefix && parts[0] !== expectedPrefix) {
    return false;
  }

  return true;
}

/**
 * Generates a unique cache key
 * @param namespace - Namespace for the key
 * @param identifier - Identifier for the cached item
 * @returns Cache key string
 */
export function generateCacheKey(namespace: string, identifier: string): string {
  return `${namespace}:${identifier}:${Date.now()}`;
}

/**
 * Generates a unique session ID
 * @returns Session ID string
 */
export function generateSessionId(): string {
  return `session-${generateUUID()}`;
}

/**
 * Generates a unique worker ID for Web Workers
 * @returns Worker ID string
 */
export function generateWorkerId(): string {
  return `worker-${generateShortId()}`;
}
