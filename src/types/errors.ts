export enum ErrorCode {
  RENDER_ERROR = 'RENDER_ERROR',
  VALIDATION_ERROR = 'VALIDATION_ERROR',
  TIMEOUT_ERROR = 'TIMEOUT_ERROR',
  PARSE_ERROR = 'PARSE_ERROR',
  SANDBOX_ERROR = 'SANDBOX_ERROR',
  NOT_FOUND = 'NOT_FOUND',
}

export interface ErrorDetails {
  field?: string;
  expected?: string;
  received?: string;
  context?: Record<string, unknown>;
  stack?: string;
}

export class BaseComponentError extends Error {
  public readonly code: ErrorCode;
  public readonly details?: ErrorDetails;
  public readonly timestamp: string;

  constructor(code: ErrorCode, message: string, details?: ErrorDetails) {
    super(message);
    this.name = this.constructor.name;
    this.code = code;
    this.details = details;
    this.timestamp = new Date().toISOString();
    Object.setPrototypeOf(this, new.target.prototype);
  }

  toJSON() {
    return {
      name: this.name,
      code: this.code,
      message: this.message,
      details: this.details,
      timestamp: this.timestamp,
    };
  }
}

export class RenderError extends BaseComponentError {
  constructor(message: string, details?: ErrorDetails) {
    super(ErrorCode.RENDER_ERROR, message, details);
  }

  static fromHTMLError(html: string, error: Error): RenderError {
    return new RenderError(`Failed to render component HTML: ${error.message}`, {
      context: { html: html.substring(0, 100) },
      stack: error.stack,
    });
  }

  static fromCSSError(css: string, error: Error): RenderError {
    return new RenderError(`Failed to apply component CSS: ${error.message}`, {
      context: { css: css.substring(0, 100) },
      stack: error.stack,
    });
  }

  static fromJavaScriptError(javascript: string, error: Error): RenderError {
    return new RenderError(`Failed to execute component JavaScript: ${error.message}`, {
      context: { javascript: javascript.substring(0, 100) },
      stack: error.stack,
    });
  }
}

export class ValidationError extends BaseComponentError {
  constructor(message: string, details?: ErrorDetails) {
    super(ErrorCode.VALIDATION_ERROR, message, details);
  }

  static fieldRequired(field: string): ValidationError {
    return new ValidationError(`Field '${field}' is required`, {
      field,
    });
  }

  static fieldTypeMismatch(field: string, expected: string, received: string): ValidationError {
    return new ValidationError(`Field '${field}' type mismatch`, {
      field,
      expected,
      received,
    });
  }

  static fieldOutOfRange(field: string, expected: string, received: string): ValidationError {
    return new ValidationError(`Field '${field}' value out of range`, {
      field,
      expected,
      received,
    });
  }

  static invalidFormat(field: string, expected: string): ValidationError {
    return new ValidationError(`Field '${field}' has invalid format`, {
      field,
      expected,
    });
  }
}

export class TimeoutError extends BaseComponentError {
  public readonly duration: number;

  constructor(message: string, duration: number, details?: ErrorDetails) {
    super(ErrorCode.TIMEOUT_ERROR, message, details);
    this.duration = duration;
  }

  static renderTimeout(componentId: string, timeout: number): TimeoutError {
    return new TimeoutError(
      `Component render exceeded timeout of ${timeout}ms`,
      timeout,
      {
        context: { componentId, timeout },
      }
    );
  }

  static scriptExecutionTimeout(componentId: string, timeout: number): TimeoutError {
    return new TimeoutError(
      `Component script execution exceeded timeout of ${timeout}ms`,
      timeout,
      {
        context: { componentId, timeout },
      }
    );
  }

  toJSON() {
    return {
      ...super.toJSON(),
      duration: this.duration,
    };
  }
}

export class ParseError extends BaseComponentError {
  constructor(message: string, details?: ErrorDetails) {
    super(ErrorCode.PARSE_ERROR, message, details);
  }

  static jsonParseError(json: string, error: Error): ParseError {
    return new ParseError(`Failed to parse JSON: ${error.message}`, {
      context: { json: json.substring(0, 100) },
      stack: error.stack,
    });
  }

  static htmlParseError(html: string, error: Error): ParseError {
    return new ParseError(`Failed to parse HTML: ${error.message}`, {
      context: { html: html.substring(0, 100) },
      stack: error.stack,
    });
  }

  static cssParseError(css: string, error: Error): ParseError {
    return new ParseError(`Failed to parse CSS: ${error.message}`, {
      context: { css: css.substring(0, 100) },
      stack: error.stack,
    });
  }
}

export class SandboxError extends BaseComponentError {
  constructor(message: string, details?: ErrorDetails) {
    super(ErrorCode.SANDBOX_ERROR, message, details);
  }

  static securityViolation(violation: string): SandboxError {
    return new SandboxError(`Sandbox security violation: ${violation}`, {
      context: { violation },
    });
  }

  static iframeCreationFailed(error: Error): SandboxError {
    return new SandboxError(`Failed to create sandbox iframe: ${error.message}`, {
      stack: error.stack,
    });
  }

  static communicationFailed(error: Error): SandboxError {
    return new SandboxError(`Sandbox communication failed: ${error.message}`, {
      stack: error.stack,
    });
  }
}

export class NotFoundError extends BaseComponentError {
  constructor(message: string, details?: ErrorDetails) {
    super(ErrorCode.NOT_FOUND, message, details);
  }

  static componentNotFound(componentId: string): NotFoundError {
    return new NotFoundError(`Component not found: ${componentId}`, {
      context: { componentId },
    });
  }

  static resourceNotFound(resourceType: string, resourceId: string): NotFoundError {
    return new NotFoundError(`${resourceType} not found: ${resourceId}`, {
      context: { resourceType, resourceId },
    });
  }
}

export function isComponentError(error: unknown): error is BaseComponentError {
  return error instanceof BaseComponentError;
}

export function getErrorMessage(error: unknown): string {
  if (isComponentError(error)) {
    return error.message;
  }
  if (error instanceof Error) {
    return error.message;
  }
  return String(error);
}

export function getErrorCode(error: unknown): ErrorCode | undefined {
  if (isComponentError(error)) {
    return error.code;
  }
  return undefined;
}

export function formatErrorForDisplay(error: unknown): string {
  if (isComponentError(error)) {
    const details = error.details
      ? ` (${JSON.stringify(error.details, null, 2)})`
      : '';
    return `[${error.code}] ${error.message}${details}`;
  }
  if (error instanceof Error) {
    return error.message;
  }
  return String(error);
}
