import { z } from 'zod';

export const ComponentCategorySchema = z.enum([
  'button',
  'form',
  'card',
  'layout',
  'animation',
  'navigation',
  'modal',
  'table',
  'list',
  'other'
]);

export type ComponentCategory = z.infer<typeof ComponentCategorySchema>;

export const FilterCriteriaSchema = z.object({
  category: z.string().optional(),
  tags: z.array(z.string()).optional(),
  type: z.string().optional(),
  author: z.string().optional(),
  minStars: z.number().optional(),
});

export type FilterCriteria = z.infer<typeof FilterCriteriaSchema>;

export const PaginatedResultSchema = z.object({
  items: z.array(z.unknown()),
  currentPage: z.number(),
  totalPages: z.number(),
  totalItems: z.number(),
  pageSize: z.number(),
  hasNextPage: z.boolean(),
  hasPreviousPage: z.boolean(),
});

export type PaginatedResult<T> = z.infer<typeof PaginatedResultSchema> & {
  items: T[];
};

export const ComponentMetadataSchema = z.object({
  id: z.string().uuid(),
  name: z.string().min(1).max(100),
  description: z.string().min(1).max(500),
  author: z.string().min(1).max(100),
  html: z.string().min(1),
  css: z.string().min(1),
  javascript: z.string().optional(),
  tags: z.array(z.string()).min(1),
  category: ComponentCategorySchema,
  thumbnail: z.string().url().or(z.string().startsWith('data:image/')),
  preview: z.string().optional(),
  createdAt: z.string().datetime(),
  updatedAt: z.string().datetime().optional(),
  metadata: z.record(z.string(), z.unknown()).optional(),
  type: z.enum(['component', 'pattern', 'template']).optional(),
  stars: z.number().min(0).optional(),
});

export type ComponentMetadata = z.infer<typeof ComponentMetadataSchema>;

export const ValidationResultSchema = z.object({
  isValid: z.boolean(),
  data: z.unknown().optional(),
  errors: z.array(z.string()).optional(),
});

export type ValidationResult<T = unknown> = {
  isValid: boolean;
  data?: T;
  errors?: string[];
};

export const ExtractedContentSchema = z.object({
  html: z.string(),
  css: z.string().optional(),
  javascript: z.string().optional(),
  scripts: z.array(z.string()).optional(),
  styles: z.array(z.string()).optional(),
});

export type ExtractedContent = z.infer<typeof ExtractedContentSchema>;

export const DOMPurifyConfigSchema = z.object({
  ALLOWED_TAGS: z.array(z.string()).optional(),
  ALLOWED_ATTR: z.array(z.string()).optional(),
  KEEP_CONTENT: z.boolean().optional(),
});

export type DOMPurifyConfig = z.infer<typeof DOMPurifyConfigSchema>;

export const ComponentDefinitionSchema = z.object({
  id: z.string().uuid(),
  name: z.string().min(1).max(100),
  html: z.string().min(1),
  css: z.string().min(1),
  javascript: z.string().optional(),
  metadata: z.object({
    description: z.string(),
    author: z.string(),
    tags: z.array(z.string()),
    category: ComponentCategorySchema,
  }),
});

export type ComponentDefinition = z.infer<typeof ComponentDefinitionSchema>;

export const GalleryItemSchema = z.object({
  id: z.string().uuid(),
  name: z.string(),
  description: z.string(),
  author: z.string(),
  thumbnail: z.string(),
  category: ComponentCategorySchema,
  tags: z.array(z.string()),
  createdAt: z.string().datetime(),
  previewUrl: z.string().optional(),
});

export type GalleryItem = z.infer<typeof GalleryItemSchema>;

export const RenderableComponentSchema = z.object({
  id: z.string().uuid(),
  html: z.string().min(1),
  css: z.string().min(1),
  javascript: z.string().optional(),
  sandboxFlags: z.array(z.string()).default(['allow-scripts', 'allow-same-origin']),
  timeout: z.number().positive().default(5000),
});

export type RenderableComponent = z.infer<typeof RenderableComponentSchema>;

export const ComponentValidationResultSchema = z.object({
  isValid: z.boolean(),
  errors: z.array(z.object({
    field: z.string(),
    message: z.string(),
    code: z.string(),
  })).optional(),
  warnings: z.array(z.object({
    field: z.string(),
    message: z.string(),
  })).optional(),
});

export type ComponentValidationResult = z.infer<typeof ComponentValidationResultSchema>;

export function validateComponentMetadata(data: unknown): ComponentValidationResult {
  try {
    ComponentMetadataSchema.parse(data);
    return { isValid: true };
  } catch (error) {
    if (error instanceof z.ZodError) {
      return {
        isValid: false,
        errors: error.errors.map((err) => ({
          field: err.path.join('.'),
          message: err.message,
          code: err.code,
        })),
      };
    }
    return {
      isValid: false,
      errors: [{ field: 'unknown', message: 'Unknown validation error', code: 'UNKNOWN' }],
    };
  }
}

export function validateRenderableComponent(data: unknown): ComponentValidationResult {
  try {
    RenderableComponentSchema.parse(data);
    return { isValid: true };
  } catch (error) {
    if (error instanceof z.ZodError) {
      return {
        isValid: false,
        errors: error.errors.map((err) => ({
          field: err.path.join('.'),
          message: err.message,
          code: err.code,
        })),
      };
    }
    return {
      isValid: false,
      errors: [{ field: 'unknown', message: 'Unknown validation error', code: 'UNKNOWN' }],
    };
  }
}

export function toGalleryItem(metadata: ComponentMetadata): GalleryItem {
  return {
    id: metadata.id,
    name: metadata.name,
    description: metadata.description,
    author: metadata.author,
    thumbnail: metadata.thumbnail,
    category: metadata.category,
    tags: metadata.tags,
    createdAt: metadata.createdAt,
    previewUrl: metadata.preview,
  };
}

export function toRenderableComponent(metadata: ComponentMetadata): RenderableComponent {
  return {
    id: metadata.id,
    html: metadata.html,
    css: metadata.css,
    javascript: metadata.javascript,
    sandboxFlags: ['allow-scripts', 'allow-same-origin'],
    timeout: 5000,
  };
}
