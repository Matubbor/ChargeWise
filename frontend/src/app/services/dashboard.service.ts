import { inject, Injectable } from '@angular/core';
import { forkJoin, map, Observable } from 'rxjs';
import { Booking } from '../models/booking.model';
import { Port, PortStats } from '../models/port.model';
import { AuthService } from './auth.service';
import { BookingService } from './booking.service';
import { PortService } from './port.service';

export interface DashboardData {
  stats: PortStats;
  bookings: Booking[];
  ports: Port[];
}

@Injectable({ providedIn: 'root' })
export class DashboardService {
  private readonly auth = inject(AuthService);
  private readonly ports = inject(PortService);
  private readonly bookings = inject(BookingService);

  load(): Observable<DashboardData> {
    const bookings$ = this.auth.isAdmin() ? this.bookings.getAllBookings() : this.bookings.getMyBookings();
    return forkJoin({ stats: this.ports.getStats(), bookings: bookings$, portPage: this.ports.getPorts({ limit: 100 }) }).pipe(
      map(({ stats, bookings, portPage }) => ({ stats, bookings: bookings || [], ports: portPage.items })),
    );
  }
}
