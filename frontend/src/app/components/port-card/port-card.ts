import { CurrencyPipe, DecimalPipe } from '@angular/common';
import { ChangeDetectionStrategy, Component, input } from '@angular/core';
import { RouterLink } from '@angular/router';
import { Port } from '../../models/port.model';
import { AuthService } from '../../services/auth.service';

@Component({
  selector: 'app-port-card',
  imports: [RouterLink, CurrencyPipe, DecimalPipe],
  template: `
    <article class="port-card">
      <div class="port-visual" aria-hidden="true">
        <span class="connector-line"></span>
        <span class="charger">⚡</span>
        <span class="availability-dot" [class.available]="port().availabilityStatus === 'Available'"></span>
      </div>
      <div class="port-content">
        <div class="card-heading">
          <div><span class="eyebrow">{{ port().operator || 'ChargeWise network' }}</span><h3>{{ port().stationName }}</h3></div>
          <span class="status" [attr.data-status]="port().availabilityStatus">{{ port().availabilityStatus }}</span>
        </div>
        <p class="location">{{ port().address }}{{ port().address && port().city ? ', ' : '' }}{{ port().city }}</p>
        <div class="spec-grid">
          <div><span>Power</span><strong>{{ port().powerKw || 0 }} kW</strong></div>
          <div><span>Price</span><strong>{{ port().pricePerKwh || 0 | currency:'GBP':'symbol':'1.2-2' }}/kWh</strong></div>
          <div><span>Connector</span><strong>{{ port().connectorType || '—' }}</strong></div>
          <div><span>Rating</span><strong>★ {{ port().rating || 0 | number:'1.1-1' }}</strong></div>
        </div>
        <div class="card-actions">
          <a class="btn btn-secondary btn-small" [routerLink]="['/ports', port().portId]">View details</a>
          @if (port().availabilityStatus === 'Available') {
            <a class="btn btn-primary btn-small" [routerLink]="auth.isAuthenticated() ? ['/booking', port().portId] : ['/login']" [queryParams]="auth.isAuthenticated() ? null : { returnUrl: '/booking/' + port().portId }">Book session</a>
          } @else {
            <button class="btn btn-disabled btn-small" disabled>Unavailable</button>
          }
        </div>
      </div>
    </article>
  `,
  styleUrl: './port-card.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class PortCard {
  port = input.required<Port>();
  constructor(readonly auth: AuthService) {}
}
