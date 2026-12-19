export const RENDER_TIMEOUT = 5000;

export const MAX_COMPONENT_SIZE = 2 * 1024 * 1024;

export const MAX_HTML_SIZE = 100 * 1024;

export const MAX_CSS_SIZE = 50 * 1024;

export const MAX_JAVASCRIPT_SIZE = 50 * 1024;

export const SANDBOX_FLAGS = [
  'allow-scripts',
  'allow-same-origin',
] as const;

export const SANDBOX_POLICY = {
  sandbox: SANDBOX_FLAGS.join(' '),
  allow: 'scripts same-origin',
} as const;

export const GRID_BREAKPOINTS = {
  mobile: 320,
  tablet: 768,
  desktop: 1024,
  large: 1440,
  xlarge: 1920,
} as const;

export const GRID_COLUMNS = {
  mobile: 1,
  tablet: 2,
  desktop: 3,
  large: 4,
  xlarge: 6,
} as const;

export const GRID_GAP = 16;

export const CARD_MIN_WIDTH = 280;

export const CARD_MAX_WIDTH = 400;

export const ITEMS_PER_PAGE = 12;

export const ITEMS_PER_PAGE_OPTIONS = [6, 12, 24, 48] as const;

export const MAX_ITEMS_PER_PAGE = 48;

export const MIN_ITEMS_PER_PAGE = 6;

export const SEARCH_DEBOUNCE_MS = 300;

export const SCROLL_THROTTLE_MS = 100;

export const ANIMATION_DURATION_MS = 300;

export const TOAST_DURATION_MS = 3000;

export const CACHE_TTL_MS = 300000;

export const API_BASE_URL = 'http://localhost:3000/api';

export const API_TIMEOUT_MS = 30000;

export const API_RETRY_ATTEMPTS = 3;

export const API_RETRY_DELAY_MS = 1000;

export const SUPPORTED_CATEGORIES = [
  'button',
  'form',
  'card',
  'layout',
  'animation',
  'navigation',
  'modal',
  'table',
  'list',
  'other',
] as const;

export const SUPPORTED_THEMES = ['light', 'dark', 'auto'] as const;

export const DEFAULT_THEME = 'light';

export const SUPPORTED_SORT_FIELDS = ['name', 'createdAt', 'author', 'category'] as const;

export const SUPPORTED_SORT_ORDERS = ['asc', 'desc'] as const;

export const DEFAULT_SORT_FIELD = 'createdAt';

export const DEFAULT_SORT_ORDER = 'desc';

export const DETAIL_MODAL_TABS = ['preview', 'html', 'css', 'js', 'info'] as const;

export const DEFAULT_DETAIL_TAB = 'preview';

export const THUMBNAIL_PLACEHOLDER = 'data:image/svg+xml,%3Csvg xmlns="http://www.w3.org/2000/svg" width="400" height="300"%3E%3Crect width="400" height="300" fill="%23f0f0f0"/%3E%3Ctext x="50%25" y="50%25" dominant-baseline="middle" text-anchor="middle" font-family="sans-serif" font-size="24" fill="%23999"%3ENo Preview%3C/text%3E%3C/svg%3E';

export const ERROR_MESSAGES = {
  RENDER_ERROR: 'Failed to render component',
  VALIDATION_ERROR: 'Component validation failed',
  TIMEOUT_ERROR: 'Operation timed out',
  PARSE_ERROR: 'Failed to parse component',
  SANDBOX_ERROR: 'Sandbox security error',
  NOT_FOUND: 'Component not found',
  NETWORK_ERROR: 'Network request failed',
  UNKNOWN_ERROR: 'An unexpected error occurred',
} as const;

export const VALIDATION_RULES = {
  MIN_NAME_LENGTH: 1,
  MAX_NAME_LENGTH: 100,
  MIN_DESCRIPTION_LENGTH: 1,
  MAX_DESCRIPTION_LENGTH: 500,
  MIN_AUTHOR_LENGTH: 1,
  MAX_AUTHOR_LENGTH: 100,
  MIN_TAGS: 1,
  MAX_TAGS: 20,
  MAX_TAG_LENGTH: 50,
} as const;

export const PERFORMANCE_THRESHOLDS = {
  RENDER_WARNING_MS: 1000,
  RENDER_ERROR_MS: 5000,
  SEARCH_WARNING_MS: 500,
  LOAD_WARNING_MS: 2000,
} as const;

export const LOCAL_STORAGE_KEYS = {
  USER_PREFERENCES: 'gall_user_preferences',
  THEME: 'gall_theme',
  GRID_COLUMNS: 'gall_grid_columns',
  ITEMS_PER_PAGE: 'gall_items_per_page',
  SORT_PREFERENCES: 'gall_sort_preferences',
  RECENT_SEARCHES: 'gall_recent_searches',
  FAVORITES: 'gall_favorites',
} as const;

export const SESSION_STORAGE_KEYS = {
  GALLERY_STATE: 'gall_gallery_state',
  SCROLL_POSITION: 'gall_scroll_position',
  ACTIVE_FILTERS: 'gall_active_filters',
} as const;

export const HTTP_STATUS_CODES = {
  OK: 200,
  CREATED: 201,
  NO_CONTENT: 204,
  BAD_REQUEST: 400,
  UNAUTHORIZED: 401,
  FORBIDDEN: 403,
  NOT_FOUND: 404,
  TIMEOUT: 408,
  CONFLICT: 409,
  UNPROCESSABLE_ENTITY: 422,
  INTERNAL_SERVER_ERROR: 500,
  SERVICE_UNAVAILABLE: 503,
} as const;

export const REGEX_PATTERNS = {
  UUID: /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i,
  URL: /^https?:\/\/.+/,
  DATA_URL: /^data:image\/(png|jpg|jpeg|gif|svg\+xml);base64,.+/,
  ISO_DATETIME: /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}(\.\d{3})?Z$/,
  TAG: /^[a-z0-9-]+$/,
} as const;

export const SECURITY_SETTINGS = {
  CSP_DIRECTIVES: {
    DEFAULT_SRC: ["'self'"],
    SCRIPT_SRC: ["'self'", "'unsafe-inline'"],
    STYLE_SRC: ["'self'", "'unsafe-inline'"],
    IMG_SRC: ["'self'", 'data:', 'https:'],
    FONT_SRC: ["'self'", 'data:'],
    CONNECT_SRC: ["'self'"],
    FRAME_SRC: ["'none'"],
  },
  ALLOWED_HTML_TAGS: [
    'div', 'span', 'p', 'a', 'img', 'button', 'input', 'textarea', 'select', 'option',
    'label', 'form', 'h1', 'h2', 'h3', 'h4', 'h5', 'h6', 'ul', 'ol', 'li',
    'table', 'thead', 'tbody', 'tr', 'th', 'td', 'section', 'article', 'header',
    'footer', 'nav', 'aside', 'main', 'figure', 'figcaption', 'code', 'pre',
  ],
  BLOCKED_HTML_TAGS: [
    'script', 'iframe', 'object', 'embed', 'applet', 'link', 'meta', 'base',
  ],
  ALLOWED_ATTRIBUTES: [
    'class', 'id', 'style', 'data-*', 'aria-*', 'role', 'type', 'name', 'value',
    'placeholder', 'required', 'disabled', 'readonly', 'checked', 'selected',
    'href', 'src', 'alt', 'title', 'width', 'height',
  ],
  BLOCKED_ATTRIBUTES: [
    'onclick', 'onload', 'onerror', 'onmouseover', 'onmouseout', 'onfocus', 'onblur',
  ],
} as const;

export const APP_VERSION = '1.0.0';

export const BUILD_DATE = new Date().toISOString();

export const APP_NAME = 'Component Gallery';

export const APP_DESCRIPTION = 'A beautiful gallery for UI components';

export const APP_AUTHOR = 'Gall Team';

export const APP_LICENSE = 'MIT';
