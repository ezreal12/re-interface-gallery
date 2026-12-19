import { AppConfig } from '../types/config';
import {
  RENDER_TIMEOUT,
  MAX_COMPONENT_SIZE,
  SANDBOX_FLAGS,
  ITEMS_PER_PAGE,
  MAX_ITEMS_PER_PAGE,
  MIN_ITEMS_PER_PAGE,
  GRID_BREAKPOINTS,
  SEARCH_DEBOUNCE_MS,
  SCROLL_THROTTLE_MS,
  CACHE_TTL_MS,
  API_BASE_URL,
  API_TIMEOUT_MS,
  API_RETRY_ATTEMPTS,
  API_RETRY_DELAY_MS,
  MAX_HTML_SIZE,
  MAX_CSS_SIZE,
  MAX_JAVASCRIPT_SIZE,
  DEFAULT_SORT_FIELD,
  DEFAULT_SORT_ORDER,
} from './constants';

const developmentConfig: AppConfig = {
  version: '1.0.0',
  environment: 'development',
  theme: 'light',
  render: {
    timeout: RENDER_TIMEOUT * 2,
    maxComponentSize: MAX_COMPONENT_SIZE,
    sandboxFlags: [...SANDBOX_FLAGS],
    enableJavaScript: true,
    enableStyleIsolation: true,
  },
  pagination: {
    itemsPerPage: ITEMS_PER_PAGE,
    maxItemsPerPage: MAX_ITEMS_PER_PAGE,
    minItemsPerPage: MIN_ITEMS_PER_PAGE,
    showPageNumbers: true,
    showQuickJump: true,
  },
  grid: {
    defaultColumns: 3,
    minColumns: 1,
    maxColumns: 6,
    gap: 16,
    cardMinWidth: 280,
    cardMaxWidth: 400,
  },
  breakpoints: { ...GRID_BREAKPOINTS },
  performance: {
    enableVirtualization: false,
    lazyLoadImages: false,
    debounceSearchMs: SEARCH_DEBOUNCE_MS,
    throttleScrollMs: SCROLL_THROTTLE_MS,
    cacheEnabled: true,
    cacheTTL: CACHE_TTL_MS,
  },
  security: {
    enableCSP: false,
    allowedScriptSources: ["'self'", "'unsafe-inline'", "'unsafe-eval'"],
    allowedStyleSources: ["'self'", "'unsafe-inline'"],
    maxHTMLSize: MAX_HTML_SIZE,
    maxCSSSize: MAX_CSS_SIZE,
    maxJavaScriptSize: MAX_JAVASCRIPT_SIZE,
    sanitizeHTML: false,
  },
  features: {
    enableAnalytics: false,
    enableErrorReporting: true,
    enableDebugMode: true,
    enableExperimentalFeatures: true,
    enableOfflineMode: false,
    enableAutoSave: true,
  },
  api: {
    baseURL: API_BASE_URL,
    timeout: API_TIMEOUT_MS,
    retries: API_RETRY_ATTEMPTS,
    retryDelay: API_RETRY_DELAY_MS,
    enableMocks: true,
  },
  logging: {
    enabled: true,
    level: 'debug',
    enableConsole: true,
    enableRemote: false,
  },
  defaultSort: {
    field: DEFAULT_SORT_FIELD,
    order: DEFAULT_SORT_ORDER,
  },
};

const productionConfig: AppConfig = {
  version: '1.0.0',
  environment: 'production',
  theme: 'light',
  render: {
    timeout: RENDER_TIMEOUT,
    maxComponentSize: MAX_COMPONENT_SIZE,
    sandboxFlags: [...SANDBOX_FLAGS],
    enableJavaScript: true,
    enableStyleIsolation: true,
  },
  pagination: {
    itemsPerPage: ITEMS_PER_PAGE,
    maxItemsPerPage: MAX_ITEMS_PER_PAGE,
    minItemsPerPage: MIN_ITEMS_PER_PAGE,
    showPageNumbers: true,
    showQuickJump: false,
  },
  grid: {
    defaultColumns: 3,
    minColumns: 1,
    maxColumns: 6,
    gap: 16,
    cardMinWidth: 280,
    cardMaxWidth: 400,
  },
  breakpoints: { ...GRID_BREAKPOINTS },
  performance: {
    enableVirtualization: true,
    lazyLoadImages: true,
    debounceSearchMs: SEARCH_DEBOUNCE_MS,
    throttleScrollMs: SCROLL_THROTTLE_MS,
    cacheEnabled: true,
    cacheTTL: CACHE_TTL_MS,
  },
  security: {
    enableCSP: true,
    allowedScriptSources: ["'self'", "'unsafe-inline'"],
    allowedStyleSources: ["'self'", "'unsafe-inline'"],
    maxHTMLSize: MAX_HTML_SIZE,
    maxCSSSize: MAX_CSS_SIZE,
    maxJavaScriptSize: MAX_JAVASCRIPT_SIZE,
    sanitizeHTML: true,
  },
  features: {
    enableAnalytics: true,
    enableErrorReporting: true,
    enableDebugMode: false,
    enableExperimentalFeatures: false,
    enableOfflineMode: true,
    enableAutoSave: true,
  },
  api: {
    baseURL: 'https://api.component-gallery.com',
    timeout: API_TIMEOUT_MS,
    retries: API_RETRY_ATTEMPTS,
    retryDelay: API_RETRY_DELAY_MS,
    enableMocks: false,
  },
  logging: {
    enabled: true,
    level: 'error',
    enableConsole: false,
    enableRemote: true,
    remoteEndpoint: 'https://logging.component-gallery.com/api/logs',
  },
  defaultSort: {
    field: DEFAULT_SORT_FIELD,
    order: DEFAULT_SORT_ORDER,
  },
};

const stagingConfig: AppConfig = {
  ...productionConfig,
  environment: 'staging',
  features: {
    ...productionConfig.features,
    enableDebugMode: true,
    enableExperimentalFeatures: true,
  },
  logging: {
    enabled: true,
    level: 'info',
    enableConsole: true,
    enableRemote: true,
    remoteEndpoint: 'https://staging-logging.component-gallery.com/api/logs',
  },
  api: {
    ...productionConfig.api,
    baseURL: 'https://staging-api.component-gallery.com',
  },
};

let currentConfig: AppConfig = developmentConfig;

export function getConfig(): AppConfig {
  return currentConfig;
}

export function setConfig(config: AppConfig): void {
  currentConfig = config;
}

export function getConfigForEnvironment(env: 'development' | 'staging' | 'production'): AppConfig {
  switch (env) {
    case 'development':
      return developmentConfig;
    case 'staging':
      return stagingConfig;
    case 'production':
      return productionConfig;
    default:
      return developmentConfig;
  }
}

export function initializeConfig(env?: 'development' | 'staging' | 'production'): void {
  const environment = env || (process.env.NODE_ENV as 'development' | 'staging' | 'production') || 'development';
  currentConfig = getConfigForEnvironment(environment);
}

export function updateConfig(partial: Partial<AppConfig>): void {
  currentConfig = {
    ...currentConfig,
    ...partial,
  };
}

export function resetConfig(): void {
  initializeConfig();
}

export function isProduction(): boolean {
  return currentConfig.environment === 'production';
}

export function isDevelopment(): boolean {
  return currentConfig.environment === 'development';
}

export function isStaging(): boolean {
  return currentConfig.environment === 'staging';
}

export function getVersion(): string {
  return currentConfig.version;
}

export function getEnvironment(): 'development' | 'staging' | 'production' {
  return currentConfig.environment;
}

initializeConfig();

export { developmentConfig, productionConfig, stagingConfig };
