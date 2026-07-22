import { HttpErrorResponse } from '@angular/common/http';

export function extractArray<T>(response: unknown, keys: string[] = []): T[] {
  if (Array.isArray(response)) return response as T[];
  if (!response || typeof response !== 'object') return [];
  const record = response as Record<string, unknown>;
  for (const key of ['data', 'results', ...keys]) {
    if (Array.isArray(record[key])) return record[key] as T[];
  }
  return [];
}

export function extractObject<T>(response: unknown, keys: string[] = []): T {
  if (!response || typeof response !== 'object') return response as T;
  const record = response as Record<string, unknown>;
  for (const key of ['data', 'results', ...keys]) {
    const value = record[key];
    if (value && typeof value === 'object' && !Array.isArray(value)) return value as T;
  }
  return response as T;
}

export function apiErrorMessage(error: unknown, fallback = 'Something went wrong. Please try again.'): string {
  if (error instanceof HttpErrorResponse) {
    return error.error?.message || error.error?.error || error.message || fallback;
  }
  return error instanceof Error ? error.message : fallback;
}
