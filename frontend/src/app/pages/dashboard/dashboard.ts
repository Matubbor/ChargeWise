import { CurrencyPipe, DatePipe } from '@angular/common';
import { ChangeDetectionStrategy, Component, computed, inject, OnInit, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { StatCard } from '../../components/stat-card/stat-card';
import { Booking } from '../../models/booking.model';
import { AuthService } from '../../services/auth.service';
import { apiErrorMessage } from '../../services/api-utils';
import { DashboardData, DashboardService } from '../../services/dashboard.service';
import { Feedback } from '../../shared/feedback/feedback';

@Component({
  selector: 'app-dashboard',
  imports: [RouterLink, StatCard, Feedback, CurrencyPipe, DatePipe],
  templateUrl: './dashboard.html',
  styleUrl: './dashboard.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class Dashboard implements OnInit {
  private readonly service = inject(DashboardService);
  readonly auth = inject(AuthService);
  readonly data = signal<DashboardData | null>(null);
  readonly loading = signal(true);
  readonly error = signal('');
  readonly firstName = computed(() => this.auth.currentUser()?.name.split(' ')[0] || 'Driver');
  readonly pendingCount = computed(() => this.data()?.bookings.filter((b) => b.status === 'Pending').length || 0);
  readonly upcoming = computed(() => {
    const today = new Date().toISOString().slice(0, 10);
    return (this.data()?.bookings || []).filter((b) => ['Confirmed', 'Pending'].includes(b.status) && b.bookingDate >= today).slice(0, 3);
  });
  readonly averageWait = computed(() => {
    const ports = this.data()?.ports || [];
    if (!ports.length) return 0;
    return Math.round(ports.reduce((sum, port) => sum + (port.estimatedWaitMinutes || 0), 0) / ports.length);
  });

  ngOnInit(): void {
    this.service.load().subscribe({
      next: (data) => { this.data.set(data); this.loading.set(false); },
      error: (error) => { this.error.set(apiErrorMessage(error, 'Unable to load your dashboard.')); this.loading.set(false); },
    });
  }

  recent(bookings: Booking[]): Booking[] { return bookings.slice(0, 4); }
}
