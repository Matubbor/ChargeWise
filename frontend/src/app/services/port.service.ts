import { HttpClient, HttpParams } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { map, Observable } from 'rxjs';
import { environment } from '../../environments/environment';
import { Pagination } from '../models/api-response.model';
import { Port, PortQuery, PortStats } from '../models/port.model';
import { extractArray, extractObject } from './api-utils';

@Injectable({ providedIn: 'root' })
export class PortService {
  private readonly http = inject(HttpClient);
  private readonly api = `${environment.apiUrl}/ports`;

  getPorts(query: PortQuery = {}): Observable<Pagination<Port>> {
    let params = new HttpParams();
    Object.entries(query).forEach(([key, value]) => {
      if (value !== undefined && value !== null && value !== '') params = params.set(key, String(value));
    });
    return this.http.get<unknown>(this.api, { params }).pipe(map((response) => {
      const record = (response || {}) as Record<string, unknown>;
      return {
        items: extractArray<Port>(response, ['ports']),
        total: Number(record['total'] ?? extractArray<Port>(response, ['ports']).length),
        page: Number(record['page'] ?? query.page ?? 1),
        pages: Number(record['pages'] ?? 1),
      };
    }));
  }

  getPort(id: string): Observable<Port> {
    return this.http.get<unknown>(`${this.api}/${encodeURIComponent(id)}`).pipe(map((r) => extractObject<Port>(r, ['port'])));
  }

  getStats(): Observable<PortStats> {
    return this.http.get<unknown>(`${this.api}/stats/summary`).pipe(map((r) => extractObject<PortStats>(r, ['summary'])));
  }

  createPort(port: Port): Observable<Port> {
    return this.http.post<Port>(this.api, port);
  }

  updatePort(id: string, port: Partial<Port>): Observable<Port> {
    return this.http.put<Port>(`${this.api}/${encodeURIComponent(id)}`, port);
  }

  deletePort(id: string): Observable<{ message: string }> {
    return this.http.delete<{ message: string }>(`${this.api}/${encodeURIComponent(id)}`);
  }
}
