import {
  CurrencyPipe,
  DecimalPipe,
} from '@angular/common';

import {
  ChangeDetectionStrategy,
  Component,
  input,
} from '@angular/core';

import {
  RouterLink,
} from '@angular/router';

import {
  Port,
} from '../../models/port.model';

import {
  AuthService,
} from '../../services/auth.service';

@Component({
  selector: 'app-port-card',

  imports: [
    RouterLink,
    CurrencyPipe,
    DecimalPipe,
  ],

  template: `
    <article class="port-card">
      <div class="port-visual">
        <img
          class="station-image"
          [src]="stationImage"
          [alt]="port().stationName"
          loading="lazy"
          (error)="handleImageError($event)"
        />

        <div class="image-overlay"></div>

        <span
          class="status image-status"
          [attr.data-status]="
            port().availabilityStatus
          "
        >
          {{ port().availabilityStatus }}
        </span>

        <div class="image-power">
          <span>⚡</span>

          <strong>
            {{ port().powerKw || 0 }} kW
          </strong>
        </div>
      </div>

      <div class="port-content">
        <div class="card-heading">
          <div>
            <span class="eyebrow">
              {{
                port().operator ||
                'ChargeWise network'
              }}
            </span>

            <h3>
              {{ port().stationName }}
            </h3>
          </div>
        </div>

        <p class="location">
          {{ port().address }}

          @if (
            port().address &&
            port().city
          ) {
            <span>, </span>
          }

          {{ port().city }}
        </p>

        <div class="spec-grid">
          <div>
            <span>Power</span>

            <strong>
              {{ port().powerKw || 0 }} kW
            </strong>
          </div>

          <div>
            <span>Price</span>

            <strong>
              {{
                port().pricePerKwh || 0
                  | currency:
                      'GBP':
                      'symbol':
                      '1.2-2'
              }}/kWh
            </strong>
          </div>

          <div>
            <span>Connector</span>

            <strong>
              {{
                port().connectorType ||
                '—'
              }}
            </strong>
          </div>

          <div>
            <span>Rating</span>

            <strong>
              ★
              {{
                port().rating || 0
                  | number: '1.1-1'
              }}
            </strong>
          </div>
        </div>

        <div class="card-actions">
          <a
            class="btn btn-secondary btn-small"
            [routerLink]="[
              '/ports',
              port().portId
            ]"
          >
            View details
          </a>

          @if (auth.isAdmin()) {
            <a
              class="btn btn-primary btn-small"
              routerLink="/admin/ports"
            >
              Manage port
            </a>
          } @else if (
            port().availabilityStatus ===
            'Available'
          ) {
            <a
              class="btn btn-primary btn-small"
              [routerLink]="
                auth.isAuthenticated()
                  ? [
                      '/booking',
                      port().portId
                    ]
                  : ['/login']
              "
              [queryParams]="
                auth.isAuthenticated()
                  ? null
                  : {
                      returnUrl:
                        '/booking/' +
                        port().portId
                    }
              "
            >
              Book session
            </a>
          } @else {
            <button
              class="btn btn-disabled btn-small"
              disabled
            >
              Unavailable
            </button>
          }
        </div>
      </div>
    </article>
  `,

  styleUrl: './port-card.css',

  changeDetection:
    ChangeDetectionStrategy.OnPush,
})
export class PortCard {
  readonly port = input.required<Port>();

  readonly fallbackImage =
    '/images/stations/1.jpeg';

  constructor(
    readonly auth: AuthService,
  ) {}

  get stationImage(): string {
    const imageUrl =
      this.port().imageUrl?.trim();

    if (!imageUrl) {
      return this.fallbackImage;
    }

    /*
     * Converts the old database path:
     * assets/images/stations/1.jpeg
     *
     * into the new public path:
     * /images/stations/1.jpeg
     */
    if (
      imageUrl.startsWith(
        'assets/images/',
      )
    ) {
      return imageUrl.replace(
        'assets/images/',
        '/images/',
      );
    }

    if (
      imageUrl.startsWith(
        '/images/',
      )
    ) {
      return imageUrl;
    }

    if (
      imageUrl.startsWith(
        'images/',
      )
    ) {
      return `/${imageUrl}`;
    }

    return imageUrl;
  }

  handleImageError(
    event: Event,
  ): void {
    const image =
      event.target as HTMLImageElement;

    if (
      image.getAttribute('src') ===
      this.fallbackImage
    ) {
      return;
    }

    image.src = this.fallbackImage;
  }
}
