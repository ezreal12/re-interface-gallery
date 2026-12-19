import type { ComponentMetadata } from '../types/component';

export interface MockDataConfig {
  enabled: boolean;
  initialCount: number;
}

export const MOCK_DATA_CONFIG: MockDataConfig = {
  enabled: import.meta.env.REACT_APP_USE_MOCK_DATA === 'true',
  initialCount: import.meta.env.REACT_APP_INITIAL_MOCK_COUNT
    ? parseInt(import.meta.env.REACT_APP_INITIAL_MOCK_COUNT, 10)
    : 0,
};

export async function loadMockDataConditionally(): Promise<ComponentMetadata[]> {
  if (!MOCK_DATA_CONFIG.enabled) {
    console.log('[MockData] Disabled in current environment');
    return [];
  }

  if (MOCK_DATA_CONFIG.initialCount === 0) {
    console.log('[MockData] Starting with empty gallery (initialCount = 0)');
    return [];
  }

  try {
    const mockComponentsModule = await import('../mocks/mock-components');
    const components = mockComponentsModule.mockComponents;

    const limitedComponents = components.slice(0, MOCK_DATA_CONFIG.initialCount);
    console.log(
      `[MockData] Loaded ${limitedComponents.length} components (${MOCK_DATA_CONFIG.initialCount} requested)`
    );

    return limitedComponents;
  } catch (error) {
    console.error('[MockData] Failed to load mock data', error);
    return [];
  }
}

export function resetMockDataConfig(): void {
  console.log('[MockData] Resetting to default config');
}

export function setMockDataConfig(config: Partial<MockDataConfig>): void {
  Object.assign(MOCK_DATA_CONFIG, config);
  console.log('[MockData] Config updated:', MOCK_DATA_CONFIG);
}

export function getMockDataConfig(): MockDataConfig {
  return { ...MOCK_DATA_CONFIG };
}

export function isMockDataEnabled(): boolean {
  return MOCK_DATA_CONFIG.enabled;
}

export function canLoadInitialMockData(): boolean {
  return MOCK_DATA_CONFIG.enabled && MOCK_DATA_CONFIG.initialCount > 0;
}
