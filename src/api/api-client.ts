import type { APIRequestContext, APIResponse } from '@playwright/test';
import { loadEnvironment } from '../data/env-loader.js';
import { createChildLogger } from '../core/logger.js';

const log = createChildLogger({ module: 'api-client' });

/**
 * API client for setup/teardown — prefer API over UI for test prep.
 */
export class ApiClient {
  private baseUrl: string;

  constructor(private request: APIRequestContext) {
    const env = loadEnvironment();
    this.baseUrl = env.apiUrl ?? env.baseUrl;
  }

  private url(path: string): string {
    return path.startsWith('http') ? path : `${this.baseUrl}${path}`;
  }

  async get(path: string, options?: { headers?: Record<string, string> }): Promise<APIResponse> {
    log.debug({ path }, 'API GET');
    return this.request.get(this.url(path), { headers: options?.headers });
  }

  async post(
    path: string,
    data?: unknown,
    options?: { headers?: Record<string, string> },
  ): Promise<APIResponse> {
    log.debug({ path }, 'API POST');
    return this.request.post(this.url(path), {
      data,
      headers: { 'Content-Type': 'application/json', ...options?.headers },
    });
  }

  async delete(
    path: string,
    options?: { headers?: Record<string, string> },
  ): Promise<APIResponse> {
    log.debug({ path }, 'API DELETE');
    return this.request.delete(this.url(path), { headers: options?.headers });
  }

  /** Login via API and return auth token */
  async login(username: string, password: string): Promise<{ token: string }> {
    const response = await this.post('/auth/login', { username, password });
    if (!response.ok()) {
      throw new Error(`API login failed: ${response.status()} ${await response.text()}`);
    }
    const body = (await response.json()) as { token: string };
    return body;
  }

  async createResource<T>(path: string, payload: unknown): Promise<T> {
    const response = await this.post(path, payload);
    if (!response.ok()) {
      throw new Error(`Create failed: ${response.status()}`);
    }
    return response.json() as Promise<T>;
  }

  async cleanup(path: string): Promise<void> {
    const response = await this.delete(path);
    if (!response.ok() && response.status() !== 404) {
      log.warn({ path, status: response.status() }, 'Cleanup failed');
    }
  }
}
