import { CurrencyPipe, DatePipe } from '@angular/common';
import { ChangeDetectionStrategy, Component, inject, OnInit, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { finalize } from 'rxjs';
import { Booking, BookingStatus } from '../../models/booking.model';
import { User } from '../../models/user.model';
import { apiErrorMessage } from '../../services/api-utils';
import { BookingService } from '../../services/booking.service';
import { Feedback } from '../../shared/feedback/feedback';

@Component({
  selector: 'app-admin-bookings',
  imports: [FormsModule, CurrencyPipe, DatePipe, Feedback],
  templateUrl: './admin-bookings.html',
  styleUrl: './admin-bookings.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class AdminBookings implements OnInit {
  private readonly service = inject(BookingService);
  readonly bookings = signal<Booking[]>([]);
  readonly loading = signal(true);
  readonly error = signal('');
  readonly notice = signal('');
  readonly actionId = signal('');
  readonly filter = signal<BookingStatus | ''>('');
  readonly statuses: BookingStatus[] = ['Pending', 'Confirmed', 'Completed', 'Cancelled'];

  ngOnInit(): void { this.load(); }

  load(): void {
    this.loading.set(true);
    this.service.getAllBookings(this.filter()).subscribe({
      next: (bookings) => { this.bookings.set(bookings); this.loading.set(false); },
      error: (error) => { this.error.set(apiErrorMessage(error, 'Unable to load booking operations.')); this.loading.set(false); },
    });
  }

  update(booking: Booking, status: BookingStatus): void {
    if (status === booking.status) return;
    this.actionId.set(booking._id);
    this.service.updateStatus(booking._id, status).pipe(finalize(() => this.actionId.set(''))).subscribe({
      next: (updated) => { this.bookings.update((items) => items.map((item) => item._id === updated._id ? updated : item)); this.notice.set(`Booking status updated to ${status}.`); },
      error: (error) => this.error.set(apiErrorMessage(error, 'Unable to update the booking status.')),
    });
  }

  remove(booking: Booking): void {
    if (!confirm(`Delete booking ${booking._id}? This records it as cancelled in the backend.`)) return;
    this.actionId.set(booking._id);
    this.service.cancelBooking(booking._id).pipe(finalize(() => this.actionId.set(''))).subscribe({
      next: () => { this.bookings.update((items) => items.map((item) => item._id === booking._id ? { ...item, status: 'Cancelled' } : item)); this.notice.set('Booking cancelled successfully.'); },
      error: (error) => this.error.set(apiErrorMessage(error, 'Unable to cancel this booking.')),
    });
  }

  userName(booking: Booking): string {
    return typeof booking.user === 'object' ? (booking.user as User).name : 'ChargeWise driver';
  }

  userEmail(booking: Booking): string {
    return typeof booking.user === 'object' ? (booking.user as User).email : '';
  }
}
