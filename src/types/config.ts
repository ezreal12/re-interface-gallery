import { z } from 'zod';
import { ThemeSchema, SortFieldSchema, SortOrderSchema } from './app-state';

export const RenderConfigSchema = z.object({
  timeout: z.number().int().positive().default(5000),
  maxComponentSize: z.number().int().positive().default(2 * 1024 * 1024),
  sandboxFlags: z.array(z.string()).default(['allow-scripts', 'allow-same-origin']),
  enableJavaScript: z.boolean().default(true),
  enableStyleIsolation: z.boolean().default(true),
});

export type RenderConfig = z.infer<typeof RenderConfigSchema>;

export const PaginationConfigSchema = z.object({
  itemsPerPage: z.number().int().positive().default(12),
  maxItemsPerPage: z.number().int().positive().default(48),
  minItemsPerPage: z.number().int().positive().default(6),
  showPageNumbers: z.boolean().default(true),
  showQuickJump: z.boolean().default(true),
});

export type PaginationConfig = z.infer<typeof PaginationConfigSchema>;

export const GridConfigSchema = z.object({
  defaultColumns: z.number().int().min(1).max(6).default(3),
  minColumns: z.number().int().min(1).default(1),
  maxColumns: z.number().int().max(6).default(6),
  gap: z.number().nonnegative().default(16),
  cardMinWidth: z.number().positive().default(280),
  cardMaxWidth: z.number().positive().default(400),
});

export type GridConfig = z.infer<typeof GridConfigSchema>;

export const BreakpointsSchema = z.object({
  mobile: z.number().positive().default(320),
  tablet: z.number().positive().default(768),
  desktop: z.number().positive().default(1024),
  large: z.number().positive().default(1440),
  xlarge: z.number().positive().default(1920),
});

export type Breakpoints = z.infer<typeof BreakpointsSchema>;

export const PerformanceConfigSchema = z.object({
  enableVirtualization: z.boolean().default(true),
  lazyLoadImages: z.boolean().default(true),
  debounceSearchMs: z.number().nonnegative().default(300),
  throttleScrollMs: z.number().nonnegative().default(100),
  cacheEnabled: z.boolean().default(true),
  cacheTTL: z.number().positive().default(300000),
});

export type PerformanceConfig = z.infer<typeof PerformanceConfigSchema>;

export const SecurityConfigSchema = z.object({
  enableCSP: z.boolean().default(true),
  allowedScriptSources: z.array(z.string()).default(["'self'", "'unsafe-inline'"]),
  allowedStyleSources: z.array(z.string()).default(["'self'", "'unsafe-inline'"]),
  maxHTMLSize: z.number().int().positive().default(100 * 1024),
  maxCSSSize: z.number().int().positive().default(50 * 1024),
  maxJavaScriptSize: z.number().int().positive().default(50 * 1024),
  sanitizeHTML: z.boolean().default(true),
});

export type SecurityConfig = z.infer<typeof SecurityConfigSchema>;

export const FeatureFlagsSchema = z.object({
  enableAnalytics: z.boolean().default(false),
  enableErrorReporting: z.boolean().default(true),
  enableDebugMode: z.boolean().default(false),
  enableExperimentalFeatures: z.boolean().default(false),
  enableOfflineMode: z.boolean().default(false),
  enableAutoSave: z.boolean().default(true),
});

export type FeatureFlags = z.infer<typeof FeatureFlagsSchema>;

export const APIConfigSchema = z.object({
  baseURL: z.string().url().default('http://localhost:3000/api'),
  timeout: z.number().int().positive().default(30000),
  retries: z.number().int().nonnegative().default(3),
  retryDelay: z.number().int().nonnegative().default(1000),
  enableMocks: z.boolean().default(true),
});

export type APIConfig = z.infer<typeof APIConfigSchema>;

export const LoggingConfigSchema = z.object({
  enabled: z.boolean().default(true),
  level: z.enum(['debug', 'info', 'warn', 'error']).default('info'),
  enableConsole: z.boolean().default(true),
  enableRemote: z.boolean().default(false),
  remoteEndpoint: z.string().url().optional(),
});

export type LoggingConfig = z.infer<typeof LoggingConfigSchema>;

export const AppConfigSchema = z.object({
  version: z.string().default('1.0.0'),
  environment: z.enum(['development', 'staging', 'production']).default('development'),
  theme: ThemeSchema.default('light'),
  render: RenderConfigSchema,
  pagination: PaginationConfigSchema,
  grid: GridConfigSchema,
  breakpoints: BreakpointsSchema,
  performance: PerformanceConfigSchema,
  security: SecurityConfigSchema,
  features: FeatureFlagsSchema,
  api: APIConfigSchema,
  logging: LoggingConfigSchema,
  defaultSort: z.object({
    field: SortFieldSchema.default('createdAt'),
    order: SortOrderSchema.default('desc'),
  }),
});

export type AppConfig = z.infer<typeof AppConfigSchema>;

export const RuntimeConfigSchema = z.object({
  startTime: z.string().datetime(),
  buildNumber: z.string().optional(),
  gitCommit: z.string().optional(),
  isProduction: z.boolean(),
  isDevelopment: z.boolean(),
  isTest: z.boolean(),
  userAgent: z.string().optional(),
  platform: z.string().optional(),
  viewport: z.object({
    width: z.number().positive(),
    height: z.number().positive(),
  }).optional(),
});

export type RuntimeConfig = z.infer<typeof RuntimeConfigSchema>;

export function getDefaultRenderConfig(): RenderConfig {
  return {
    timeout: 5000,
    maxComponentSize: 2 * 1024 * 1024,
    sandboxFlags: ['allow-scripts', 'allow-same-origin'],
    enableJavaScript: true,
    enableStyleIsolation: true,
  };
}

export function getDefaultPaginationConfig(): PaginationConfig {
  return {
    itemsPerPage: 12,
    maxItemsPerPage: 48,
    minItemsPerPage: 6,
    showPageNumbers: true,
    showQuickJump: true,
  };
}

export function getDefaultGridConfig(): GridConfig {
  return {
    defaultColumns: 3,
    minColumns: 1,
    maxColumns: 6,
    gap: 16,
    cardMinWidth: 280,
    cardMaxWidth: 400,
  };
}

export function getDefaultBreakpoints(): Breakpoints {
  return {
    mobile: 320,
    tablet: 768,
    desktop: 1024,
    large: 1440,
    xlarge: 1920,
  };
}

export function getDefaultPerformanceConfig(): PerformanceConfig {
  return {
    enableVirtualization: true,
    lazyLoadImages: true,
    debounceSearchMs: 300,
    throttleScrollMs: 100,
    cacheEnabled: true,
    cacheTTL: 300000,
  };
}

export function getDefaultSecurityConfig(): SecurityConfig {
  return {
    enableCSP: true,
    allowedScriptSources: ["'self'", "'unsafe-inline'"],
    allowedStyleSources: ["'self'", "'unsafe-inline'"],
    maxHTMLSize: 100 * 1024,
    maxCSSSize: 50 * 1024,
    maxJavaScriptSize: 50 * 1024,
    sanitizeHTML: true,
  };
}
