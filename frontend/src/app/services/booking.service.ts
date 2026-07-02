import { HttpClient, HttpParams } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { map, Observable } from 'rxjs';
import { environment } from '../../environments/environment';
import { Booking, BookingStatus, CreateBookingRequest } from '../models/booking.model';
import { extractArray, extractObject } from './api-utils';

@Injectable({ providedIn: 'root' })
export class BookingService {
  private readonly http = inject(HttpClient);
  private readonly api = `${environment.apiUrl}/bookings`;

  createBooking(payload: CreateBookingRequest): Observable<Booking> {
    return this.http.post<unknown>(this.api, payload).pipe(map((r) => extractObject<Booking>(r, ['booking'])));
  }

  getMyBookings(): Observable<Booking[]> {
    return this.http.get<unknown>(`${this.api}/my-bookings`).pipe(map((r) => extractArray<Booking>(r, ['bookings'])));
  }

  getAllBookings(status?: BookingStatus | ''): Observable<Booking[]> {
    const params = status ? new HttpParams().set('status', status) : undefined;
    return this.http.get<unknown>(this.api, { params }).pipe(map((r) => extractArray<Booking>(r, ['bookings'])));
  }

  updateStatus(id: string, status: BookingStatus): Observable<Booking> {
    return this.http.put<unknown>(`${this.api}/${id}/status`, { status }).pipe(map((r) => extractObject<Booking>(r, ['booking'])));
  }

  cancelBooking(id: string): Observable<{ message: string; booking?: Booking }> {
    return this.http.delete<{ message: string; booking?: Booking }>(`${this.api}/${id}`);
  }
}
