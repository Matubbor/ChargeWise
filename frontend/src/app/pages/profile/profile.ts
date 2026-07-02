import { DatePipe } from '@angular/common';
import { ChangeDetectionStrategy, Component, computed, inject, OnInit, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { forkJoin } from 'rxjs';
import { Booking } from '../../models/booking.model';
import { User } from '../../models/user.model';
import { apiErrorMessage } from '../../services/api-utils';
import { BookingService } from '../../services/booking.service';
import { ProfileService } from '../../services/profile.service';
import { Feedback } from '../../shared/feedback/feedback';

@Component({
  selector: 'app-profile',
  imports: [DatePipe, RouterLink, Feedback],
  templateUrl: './profile.html',
  styleUrl: './profile.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class Profile implements OnInit {
  private readonly profiles = inject(ProfileService);
  private readonly bookingsService = inject(BookingService);
  readonly user = signal<User | null>(null);
  readonly bookings = signal<Booking[]>([]);
  readonly loading = signal(true);
  readonly error = signal('');
  readonly initials = computed(() => this.user()?.name.split(/\s+/).map((part) => part[0]).slice(0, 2).join('').toUpperCase() || 'CW');

  ngOnInit(): void {
    forkJoin({ user: this.profiles.getProfile(), bookings: this.bookingsService.getMyBookings() }).subscribe({
      next: ({ user, bookings }) => { this.user.set(user); this.bookings.set(bookings); this.loading.set(false); },
      error: (error) => { this.error.set(apiErrorMessage(error, 'Unable to load your profile.')); this.loading.set(false); },
    });
  }
}
