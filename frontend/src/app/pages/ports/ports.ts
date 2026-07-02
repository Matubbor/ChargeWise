import { ChangeDetectionStrategy, Component, DestroyRef, inject, OnInit, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { PortCard } from '../../components/port-card/port-card';
import { Port, PortQuery, PortStats } from '../../models/port.model';
import { apiErrorMessage } from '../../services/api-utils';
import { PortService } from '../../services/port.service';
import { Feedback } from '../../shared/feedback/feedback';

@Component({
  selector: 'app-ports',
  imports: [ReactiveFormsModule, PortCard, Feedback],
  templateUrl: './ports.html',
  styleUrl: './ports.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class Ports implements OnInit {
  private readonly fb = inject(FormBuilder);
  private readonly service = inject(PortService);
  private readonly route = inject(ActivatedRoute);
  private readonly router = inject(Router);
  private readonly destroyRef = inject(DestroyRef);
  readonly ports = signal<Port[]>([]);
  readonly stats = signal<PortStats | null>(null);
  readonly loading = signal(true);
  readonly error = signal('');
  readonly total = signal(0);
  readonly page = signal(1);
  readonly pages = signal(1);
  readonly form = this.fb.nonNullable.group({
    search: [''],
    city: [''],
    connectorType: [''],
    availabilityStatus: [''],
    minPower: [''],
    maxPrice: [''],
    sortBy: [''],
  });

  ngOnInit(): void {
    this.service.getStats().pipe(takeUntilDestroyed(this.destroyRef)).subscribe({ next: (stats) => this.stats.set(stats) });
    this.route.queryParamMap.pipe(takeUntilDestroyed(this.destroyRef)).subscribe((params) => {
      const query: PortQuery = {
        search: params.get('search') || '',
        city: params.get('city') || '',
        connectorType: params.get('connectorType') || '',
        availabilityStatus: params.get('availabilityStatus') || '',
        minPower: Number(params.get('minPower')) || undefined,
        maxPrice: Number(params.get('maxPrice')) || undefined,
        sortBy: params.get('sortBy') || '',
        page: Number(params.get('page')) || 1,
        limit: 12,
      };
      this.form.patchValue({
        search: query.search || '', city: query.city || '', connectorType: query.connectorType || '',
        availabilityStatus: query.availabilityStatus || '', minPower: query.minPower ? String(query.minPower) : '',
        maxPrice: query.maxPrice ? String(query.maxPrice) : '', sortBy: query.sortBy || '',
      }, { emitEvent: false });
      this.load(query);
    });
  }

  applyFilters(): void {
    const values = this.form.getRawValue();
    const queryParams = Object.fromEntries(Object.entries({ ...values, page: 1 }).filter(([, value]) => value !== ''));
    void this.router.navigate([], { relativeTo: this.route, queryParams, replaceUrl: true });
  }

  reset(): void {
    this.form.reset();
    void this.router.navigate([], { relativeTo: this.route, queryParams: {}, replaceUrl: true });
  }

  goToPage(page: number): void {
    if (page < 1 || page > this.pages() || page === this.page()) return;
    void this.router.navigate([], { relativeTo: this.route, queryParams: { page }, queryParamsHandling: 'merge' });
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  private load(query: PortQuery): void {
    this.loading.set(true);
    this.error.set('');
    this.service.getPorts(query).pipe(takeUntilDestroyed(this.destroyRef)).subscribe({
      next: (result) => {
        this.ports.set(result.items);
        this.total.set(result.total);
        this.page.set(result.page);
        this.pages.set(Math.max(result.pages, 1));
        this.loading.set(false);
      },
      error: (error) => { this.error.set(apiErrorMessage(error, 'Unable to load charging ports.')); this.loading.set(false); },
    });
  }
}
