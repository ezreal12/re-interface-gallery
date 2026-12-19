import type { ComponentMetadata, PaginatedResult } from '../types/component';

export interface ComponentApiConfig {
  baseUrl: string;
  timeout: number;
  retries: number;
}

const DEFAULT_CONFIG: ComponentApiConfig = {
  baseUrl: process.env.REACT_APP_API_BASE_URL || 'http://localhost:3000/api',
  timeout: 10000,
  retries: 3,
};

class ComponentApiClient {
  private config: ComponentApiConfig;

  constructor(config: Partial<ComponentApiConfig> = {}) {
    this.config = { ...DEFAULT_CONFIG, ...config };
  }

  /**
   * TODO: API 호출 구현
   * GET /api/components
   */
  async getComponents(): Promise<ComponentMetadata[]> {
    console.log('[ComponentApi] TODO: Implement GET /api/components');
    // const response = await fetch(`${this.config.baseUrl}/components`);
    // const data = await response.json();
    // return data;
    return [];
  }

  /**
   * TODO: API 호출 구현
   * GET /api/components/:id
   */
  async getComponentById(id: string): Promise<ComponentMetadata | null> {
    console.log(`[ComponentApi] TODO: Implement GET /api/components/${id}`);
    // const response = await fetch(`${this.config.baseUrl}/components/${id}`);
    // const data = await response.json();
    // return data;
    return null;
  }

  /**
   * TODO: API 호출 구현
   * POST /api/components
   *
   * 구현 시 고려사항:
   * 1. 낙관적 업데이트 (Optimistic Update)
   *    - 요청 전에 로컬 상태 업데이트
   *    - 서버 응답 실패 시 롤백
   * 2. 에러 처리
   *    - 네트워크 에러
   *    - 서버 에러 (400, 500 등)
   *    - 검증 에러 (400)
   * 3. 재시도 로직
   *    - 지수 백오프 (exponential backoff)
   *    - 최대 3회 재시도
   */
  async createComponent(componentData: Omit<ComponentMetadata, 'id' | 'createdAt' | 'updatedAt'>): Promise<ComponentMetadata> {
    console.log('[ComponentApi] TODO: Implement POST /api/components');
    console.log('Payload:', componentData);

    // const response = await fetch(`${this.config.baseUrl}/components`, {
    //   method: 'POST',
    //   headers: { 'Content-Type': 'application/json' },
    //   body: JSON.stringify(componentData),
    //   timeout: this.config.timeout,
    // });
    //
    // if (!response.ok) {
    //   throw new Error(`Failed to create component: ${response.statusText}`);
    // }
    //
    // const data = await response.json();
    // return data;

    const id = require('../utils/id-generator').generateUUID();
    const now = new Date().toISOString();

    return {
      ...componentData,
      id,
      createdAt: now,
      updatedAt: now,
    } as ComponentMetadata;
  }

  /**
   * TODO: API 호출 구현
   * PUT /api/components/:id
   *
   * 구현 시 고려사항:
   * 1. 낙관적 업데이트
   * 2. 버전 관리 (ETag, Last-Modified)
   * 3. 충돌 해결 (409 Conflict)
   */
  async updateComponent(id: string, updates: Partial<ComponentMetadata>): Promise<ComponentMetadata> {
    console.log(`[ComponentApi] TODO: Implement PUT /api/components/${id}`);
    console.log('Updates:', updates);

    // const response = await fetch(`${this.config.baseUrl}/components/${id}`, {
    //   method: 'PUT',
    //   headers: { 'Content-Type': 'application/json' },
    //   body: JSON.stringify(updates),
    //   timeout: this.config.timeout,
    // });
    //
    // if (!response.ok) {
    //   throw new Error(`Failed to update component: ${response.statusText}`);
    // }
    //
    // const data = await response.json();
    // return data;

    return { id, ...updates } as ComponentMetadata;
  }

  /**
   * TODO: API 호출 구현
   * DELETE /api/components/:id
   */
  async deleteComponent(id: string): Promise<void> {
    console.log(`[ComponentApi] TODO: Implement DELETE /api/components/${id}`);

    // const response = await fetch(`${this.config.baseUrl}/components/${id}`, {
    //   method: 'DELETE',
    //   timeout: this.config.timeout,
    // });
    //
    // if (!response.ok) {
    //   throw new Error(`Failed to delete component: ${response.statusText}`);
    // }
  }

  /**
   * TODO: API 호출 구현
   * GET /api/components?page=:page&limit=:limit&sort=:sort
   */
  async getPaginatedComponents(
    page: number = 1,
    limit: number = 12,
    _sortBy: string = 'createdAt',
    _sortOrder: 'asc' | 'desc' = 'desc'
  ): Promise<PaginatedResult<ComponentMetadata>> {
    console.log('[ComponentApi] TODO: Implement GET /api/components (paginated)');

    // const params = new URLSearchParams({
    //   page: page.toString(),
    //   limit: limit.toString(),
    //   sort: sortBy,
    //   order: sortOrder,
    // });
    //
    // const response = await fetch(
    //   `${this.config.baseUrl}/components?${params.toString()}`
    // );
    // const data = await response.json();
    // return data;

    return {
      items: [],
      currentPage: page,
      totalPages: 1,
      totalItems: 0,
      pageSize: limit,
      hasNextPage: false,
      hasPreviousPage: false,
    };
  }

  /**
   * TODO: API 호출 구현
   * GET /api/components/search?q=:query
   */
  async searchComponents(query: string): Promise<ComponentMetadata[]> {
    console.log(`[ComponentApi] TODO: Implement GET /api/components/search?q=${query}`);

    // const params = new URLSearchParams({ q: query });
    // const response = await fetch(
    //   `${this.config.baseUrl}/components/search?${params.toString()}`
    // );
    // const data = await response.json();
    // return data;

    return [];
  }


  /**
   * API 설정 업데이트
   */
  setConfig(config: Partial<ComponentApiConfig>): void {
    this.config = { ...this.config, ...config };
    console.log('[ComponentApi] Config updated:', this.config);
  }

  /**
   * API 설정 조회
   */
  getConfig(): ComponentApiConfig {
    return { ...this.config };
  }
}

export const ComponentApi = new ComponentApiClient();
