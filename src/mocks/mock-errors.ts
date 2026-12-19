import { ComponentMetadata } from '../types/component';
import {
  RenderError,
  ValidationError,
  TimeoutError,
  ParseError,
  SandboxError,
  NotFoundError,
} from '../types/errors';
import { THUMBNAIL_PLACEHOLDER } from '../config/constants';

export const errorScenarios = {
  renderError: {
    malformedHTML: {
      component: {
        id: 'error-render-001',
        name: 'Malformed HTML Component',
        description: 'Component with unclosed HTML tags',
        author: 'Test User',
        category: 'button' as const,
        tags: ['test', 'error'],
        createdAt: new Date().toISOString(),
        thumbnail: THUMBNAIL_PLACEHOLDER,
        html: '<div><button>Click Me</div>',
        css: 'button { color: red; }',
      } as ComponentMetadata,
      error: RenderError.fromHTMLError(
        '<div><button>Click Me</div>',
        new Error('Unclosed HTML tag: button')
      ),
    },
    invalidCSS: {
      component: {
        id: 'error-render-002',
        name: 'Invalid CSS Component',
        description: 'Component with malformed CSS',
        author: 'Test User',
        category: 'button' as const,
        tags: ['test', 'error'],
        createdAt: new Date().toISOString(),
        thumbnail: THUMBNAIL_PLACEHOLDER,
        html: '<button>Click Me</button>',
        css: 'button { color: red; background: ',
      } as ComponentMetadata,
      error: RenderError.fromCSSError(
        'button { color: red; background: ',
        new Error('Unexpected end of CSS input')
      ),
    },
    scriptError: {
      component: {
        id: 'error-render-003',
        name: 'Script Error Component',
        description: 'Component with JavaScript runtime error',
        author: 'Test User',
        category: 'button' as const,
        tags: ['test', 'error'],
        createdAt: new Date().toISOString(),
        thumbnail: THUMBNAIL_PLACEHOLDER,
        html: '<button id="error-btn">Click Me</button>',
        css: 'button { color: red; }',
        javascript: 'document.getElementById("nonexistent").click();',
      } as ComponentMetadata,
      error: RenderError.fromJavaScriptError(
        'document.getElementById("nonexistent").click();',
        new Error("Cannot read property 'click' of null")
      ),
    },
  },

  validationError: {
    missingRequiredField: {
      invalidData: {
        name: 'Test Component',
        description: 'Missing id field',
        author: 'Test User',
        html: '<div>Test</div>',
        css: 'div { color: red; }',
      },
      error: ValidationError.fieldRequired('id'),
    },
    typeMismatch: {
      invalidData: {
        id: 12345,
        name: 'Test Component',
        description: 'ID should be string UUID',
        author: 'Test User',
        html: '<div>Test</div>',
        css: 'div { color: red; }',
      },
      error: ValidationError.fieldTypeMismatch('id', 'string (UUID)', 'number'),
    },
    outOfRange: {
      invalidData: {
        id: '550e8400-e29b-41d4-a716-446655440000',
        name: '',
        description: 'Name is too short',
        author: 'Test User',
        html: '<div>Test</div>',
        css: 'div { color: red; }',
      },
      error: ValidationError.fieldOutOfRange('name', 'min 1 character', '0 characters'),
    },
    invalidFormat: {
      invalidData: {
        id: 'not-a-uuid',
        name: 'Test Component',
        description: 'Invalid UUID format',
        author: 'Test User',
        html: '<div>Test</div>',
        css: 'div { color: red; }',
      },
      error: ValidationError.invalidFormat('id', 'UUID v4 format'),
    },
    tooManyTags: {
      invalidData: {
        id: '550e8400-e29b-41d4-a716-446655440000',
        name: 'Test Component',
        description: 'Too many tags',
        author: 'Test User',
        html: '<div>Test</div>',
        css: 'div { color: red; }',
        tags: Array(25).fill('tag'),
      },
      error: ValidationError.fieldOutOfRange('tags', 'max 20 tags', '25 tags'),
    },
  },

  timeoutError: {
    renderTimeout: {
      component: {
        id: 'error-timeout-001',
        name: 'Slow Render Component',
        description: 'Component that takes too long to render',
        author: 'Test User',
        category: 'animation' as const,
        tags: ['test', 'error', 'timeout'],
        createdAt: new Date().toISOString(),
        thumbnail: THUMBNAIL_PLACEHOLDER,
        html: '<div class="slow-render">Loading...</div>',
        css: '.slow-render { animation: slowAnimation 10s infinite; }',
      } as ComponentMetadata,
      error: TimeoutError.renderTimeout('error-timeout-001', 5000),
    },
    scriptTimeout: {
      component: {
        id: 'error-timeout-002',
        name: 'Infinite Loop Component',
        description: 'Component with infinite loop in JavaScript',
        author: 'Test User',
        category: 'button' as const,
        tags: ['test', 'error', 'timeout'],
        createdAt: new Date().toISOString(),
        thumbnail: THUMBNAIL_PLACEHOLDER,
        html: '<button>Click Me</button>',
        css: 'button { color: red; }',
        javascript: 'while(true) { console.log("infinite"); }',
      } as ComponentMetadata,
      error: TimeoutError.scriptExecutionTimeout('error-timeout-002', 5000),
    },
  },

  parseError: {
    invalidJSON: {
      invalidData: '{ "id": "test", "name": "Test" invalid }',
      error: ParseError.jsonParseError(
        '{ "id": "test", "name": "Test" invalid }',
        new SyntaxError('Unexpected token i in JSON at position 32')
      ),
    },
    malformedHTML: {
      invalidData: '<div><span>Unclosed tags',
      error: ParseError.htmlParseError(
        '<div><span>Unclosed tags',
        new Error('Unclosed HTML tags detected')
      ),
    },
    invalidCSS: {
      invalidData: '.class { color: red; background: }',
      error: ParseError.cssParseError(
        '.class { color: red; background: }',
        new Error('Missing value for background property')
      ),
    },
  },

  sandboxError: {
    securityViolation: {
      component: {
        id: 'error-sandbox-001',
        name: 'Security Violation Component',
        description: 'Component attempting to access parent window',
        author: 'Test User',
        category: 'button' as const,
        tags: ['test', 'error', 'security'],
        createdAt: new Date().toISOString(),
        thumbnail: THUMBNAIL_PLACEHOLDER,
        html: '<button>Malicious Button</button>',
        css: 'button { color: red; }',
        javascript: 'window.parent.document.body.innerHTML = "";',
      } as ComponentMetadata,
      error: SandboxError.securityViolation('Attempted to access parent window'),
    },
    iframeCreationFailed: {
      error: SandboxError.iframeCreationFailed(
        new Error('Failed to create iframe: Permission denied')
      ),
    },
    communicationFailed: {
      error: SandboxError.communicationFailed(
        new Error('postMessage failed: Target origin mismatch')
      ),
    },
  },

  notFoundError: {
    componentNotFound: {
      componentId: 'nonexistent-component-id',
      error: NotFoundError.componentNotFound('nonexistent-component-id'),
    },
    resourceNotFound: {
      resourceType: 'thumbnail',
      resourceId: 'missing-thumbnail.png',
      error: NotFoundError.resourceNotFound('thumbnail', 'missing-thumbnail.png'),
    },
  },
};

export const criticalErrorComponents: ComponentMetadata[] = [
  {
    id: 'critical-error-001',
    name: 'XSS Attempt Component',
    description: 'Component containing potential XSS attack',
    author: 'Security Test',
    category: 'other' as const,
    tags: ['test', 'security', 'xss'],
    createdAt: new Date().toISOString(),
    thumbnail: THUMBNAIL_PLACEHOLDER,
    html: '<div><script>alert("XSS")</script></div>',
    css: 'div { color: red; }',
  },
  {
    id: 'critical-error-002',
    name: 'DOM Manipulation Attack',
    description: 'Component attempting malicious DOM manipulation',
    author: 'Security Test',
    category: 'other' as const,
    tags: ['test', 'security', 'dom'],
    createdAt: new Date().toISOString(),
    thumbnail: THUMBNAIL_PLACEHOLDER,
    html: '<img src="x" onerror="document.body.innerHTML=\'\'" />',
    css: 'img { display: none; }',
  },
  {
    id: 'critical-error-003',
    name: 'Resource Exhaustion Component',
    description: 'Component that attempts to exhaust browser resources',
    author: 'Security Test',
    category: 'animation' as const,
    tags: ['test', 'security', 'dos'],
    createdAt: new Date().toISOString(),
    thumbnail: THUMBNAIL_PLACEHOLDER,
    html: '<div class="resource-hog"></div>',
    css: '.resource-hog { animation: exhaust 0.001s infinite; }',
    javascript: `
      const arr = [];
      for (let i = 0; i < 1000000; i++) {
        arr.push(new Array(1000).fill(i));
      }
    `,
  },
];

export function getErrorByCode(code: string) {
  switch (code) {
    case 'RENDER_ERROR':
      return errorScenarios.renderError.malformedHTML.error;
    case 'VALIDATION_ERROR':
      return errorScenarios.validationError.missingRequiredField.error;
    case 'TIMEOUT_ERROR':
      return errorScenarios.timeoutError.renderTimeout.error;
    case 'PARSE_ERROR':
      return errorScenarios.parseError.invalidJSON.error;
    case 'SANDBOX_ERROR':
      return errorScenarios.sandboxError.securityViolation.error;
    case 'NOT_FOUND':
      return errorScenarios.notFoundError.componentNotFound.error;
    default:
      return new Error('Unknown error code');
  }
}

export function getAllErrorScenarios() {
  return {
    render: [
      errorScenarios.renderError.malformedHTML,
      errorScenarios.renderError.invalidCSS,
      errorScenarios.renderError.scriptError,
    ],
    validation: [
      errorScenarios.validationError.missingRequiredField,
      errorScenarios.validationError.typeMismatch,
      errorScenarios.validationError.outOfRange,
      errorScenarios.validationError.invalidFormat,
      errorScenarios.validationError.tooManyTags,
    ],
    timeout: [
      errorScenarios.timeoutError.renderTimeout,
      errorScenarios.timeoutError.scriptTimeout,
    ],
    parse: [
      errorScenarios.parseError.invalidJSON,
      errorScenarios.parseError.malformedHTML,
      errorScenarios.parseError.invalidCSS,
    ],
    sandbox: [
      errorScenarios.sandboxError.securityViolation,
      errorScenarios.sandboxError.iframeCreationFailed,
      errorScenarios.sandboxError.communicationFailed,
    ],
    notFound: [
      errorScenarios.notFoundError.componentNotFound,
      errorScenarios.notFoundError.resourceNotFound,
    ],
  };
}
