import { CurrencyPipe } from '@angular/common';
import { ChangeDetectionStrategy, Component, inject, OnInit, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { forkJoin } from 'rxjs';
import { PortCard } from '../../components/port-card/port-card';
import { Port, PortStats } from '../../models/port.model';
import { apiErrorMessage } from '../../services/api-utils';
import { AuthService } from '../../services/auth.service';
import { PortService } from '../../services/port.service';
import { Feedback } from '../../shared/feedback/feedback';

@Component({
  selector: 'app-home',
  imports: [RouterLink, PortCard, Feedback, CurrencyPipe],
  templateUrl: './home.html',
  styleUrl: './home.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class Home implements OnInit {
  private readonly portsService = inject(PortService);
  private readonly auth = inject(AuthService);
  readonly stats = signal<PortStats | null>(null);
  readonly featured = signal<Port[]>([]);
  readonly loading = signal(true);
  readonly error = signal('');

  get heroCtaLabel(): string {
    if (this.auth.isAdmin()) {
      return 'Manage charging ports';
    }

    if (this.auth.isAuthenticated()) {
      return 'Explore charging ports';
    }

    return 'Join ChargeWise';
  }

  get heroCtaRoute(): string {
    if (this.auth.isAdmin()) {
      return '/admin/ports';
    }

    if (this.auth.isAuthenticated()) {
      return '/ports';
    }

    return '/register';
  }

  ngOnInit(): void {
    forkJoin({
      stats: this.portsService.getStats(),
      ports: this.portsService.getPorts({ availableNow: true, sortBy: 'ratingDesc', limit: 3 }),
    }).subscribe({
      next: ({ stats, ports }) => {
        this.stats.set(stats);
        this.featured.set(ports.items);
        this.loading.set(false);
      },
      error: (error) => {
        this.error.set(apiErrorMessage(error, 'The charging network is temporarily unavailable.'));
        this.loading.set(false);
      },
    });
  }
}
