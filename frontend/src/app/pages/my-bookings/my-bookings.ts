import { CurrencyPipe, DatePipe } from '@angular/common';
import { ChangeDetectionStrategy, Component, inject, OnInit, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { finalize } from 'rxjs';
import { Booking } from '../../models/booking.model';
import { apiErrorMessage } from '../../services/api-utils';
import { BookingService } from '../../services/booking.service';
import { Feedback } from '../../shared/feedback/feedback';

@Component({
  selector: 'app-my-bookings',
  imports: [RouterLink, CurrencyPipe, DatePipe, Feedback],
  templateUrl: './my-bookings.html',
  styleUrl: './my-bookings.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class MyBookings implements OnInit {
  private readonly service = inject(BookingService);
  readonly bookings = signal<Booking[]>([]);
  readonly loading = signal(true);
  readonly error = signal('');
  readonly actionId = signal('');
  readonly expandedId = signal('');

  ngOnInit(): void { this.load(); }

  cancel(booking: Booking): void {
    if (!confirm(`Cancel your booking at ${booking.stationName || 'this station'}?`)) return;
    this.actionId.set(booking._id);
    this.error.set('');
    this.service.cancelBooking(booking._id).pipe(finalize(() => this.actionId.set(''))).subscribe({
      next: () => this.bookings.update((items) => items.map((item) => item._id === booking._id ? { ...item, status: 'Cancelled' } : item)),
      error: (error) => this.error.set(apiErrorMessage(error, 'Unable to cancel this booking.')),
    });
  }

  private load(): void {
    this.service.getMyBookings().subscribe({
      next: (bookings) => { this.bookings.set(bookings); this.loading.set(false); },
      error: (error) => { this.error.set(apiErrorMessage(error, 'Unable to load your bookings.')); this.loading.set(false); },
    });
  }
}
