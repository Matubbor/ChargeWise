import { CurrencyPipe, DecimalPipe } from '@angular/common';
import { ChangeDetectionStrategy, Component, inject, OnInit, signal } from '@angular/core';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { Port } from '../../models/port.model';
import { apiErrorMessage } from '../../services/api-utils';
import { AuthService } from '../../services/auth.service';
import { PortService } from '../../services/port.service';
import { Feedback } from '../../shared/feedback/feedback';

@Component({
  selector: 'app-port-detail',
  imports: [RouterLink, CurrencyPipe, DecimalPipe, Feedback],
  templateUrl: './port-detail.html',
  styleUrl: './port-detail.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class PortDetail implements OnInit {
  private readonly route = inject(ActivatedRoute);
  private readonly service = inject(PortService);
  readonly auth = inject(AuthService);
  readonly port = signal<Port | null>(null);
  readonly loading = signal(true);
  readonly error = signal('');

  ngOnInit(): void {
    this.service.getPort(this.route.snapshot.paramMap.get('id') || '').subscribe({
      next: (port) => { this.port.set(port); this.loading.set(false); },
      error: (error) => { this.error.set(apiErrorMessage(error, 'Unable to load this charging port.')); this.loading.set(false); },
    });
  }
}
