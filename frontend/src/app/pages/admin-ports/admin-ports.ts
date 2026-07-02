import { CurrencyPipe } from '@angular/common';
import { ChangeDetectionStrategy, Component, inject, OnInit, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { finalize } from 'rxjs';
import { Port, PortStatus } from '../../models/port.model';
import { apiErrorMessage } from '../../services/api-utils';
import { PortService } from '../../services/port.service';
import { Feedback } from '../../shared/feedback/feedback';

@Component({
  selector: 'app-admin-ports',
  imports: [ReactiveFormsModule, CurrencyPipe, Feedback],
  templateUrl: './admin-ports.html',
  styleUrl: './admin-ports.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class AdminPorts implements OnInit {
  private readonly fb = inject(FormBuilder);
  private readonly service = inject(PortService);
  readonly ports = signal<Port[]>([]);
  readonly loading = signal(true);
  readonly error = signal('');
  readonly notice = signal('');
  readonly saving = signal(false);
  readonly deletingId = signal('');
  readonly editorOpen = signal(false);
  readonly editing = signal<Port | null>(null);
  readonly search = this.fb.nonNullable.control('');
  readonly form = this.fb.nonNullable.group({
    portId: ['', Validators.required],
    stationId: ['', Validators.required],
    stationName: ['', Validators.required],
    operator: [''],
    address: [''],
    city: ['', Validators.required],
    county: [''],
    postcode: [''],
    longitude: ['-0.1276', Validators.required],
    latitude: ['51.5072', Validators.required],
    portNumber: ['1'],
    connectorType: ['CCS', Validators.required],
    chargerType: ['Rapid', Validators.required],
    powerKw: ['50', [Validators.required, Validators.min(1)]],
    pricePerKwh: ['0.45', [Validators.required, Validators.min(0)]],
    availabilityStatus: ['Available' as PortStatus, Validators.required],
    estimatedWaitMinutes: ['0'],
    openTime: ['24 hours'],
    amenities: [''],
    paymentMethods: [''],
    supportedVehicleTypes: ['Car'],
    maxStayMinutes: ['120'],
    rating: ['0'],
    reviewCount: ['0'],
    bookingRequired: [true],
    isActive: [true],
  });

  ngOnInit(): void { this.load(); }

  openCreate(): void {
    this.editing.set(null);
    this.form.reset({
      portId: '', stationId: '', stationName: '', operator: '', address: '', city: '', county: '', postcode: '',
      longitude: '-0.1276', latitude: '51.5072', portNumber: '1', connectorType: 'CCS', chargerType: 'Rapid',
      powerKw: '50', pricePerKwh: '0.45', availabilityStatus: 'Available', estimatedWaitMinutes: '0',
      openTime: '24 hours', amenities: '', paymentMethods: '', supportedVehicleTypes: 'Car', maxStayMinutes: '120',
      rating: '0', reviewCount: '0', bookingRequired: true, isActive: true,
    });
    this.editorOpen.set(true);
  }

  openEdit(port: Port): void {
    this.editing.set(port);
    this.form.patchValue({
      portId: port.portId, stationId: port.stationId, stationName: port.stationName, operator: port.operator || '',
      address: port.address || '', city: port.city || '', county: port.county || '', postcode: port.postcode || '',
      longitude: String(port.location?.coordinates?.[0] ?? ''), latitude: String(port.location?.coordinates?.[1] ?? ''),
      portNumber: String(port.portNumber ?? 1), connectorType: port.connectorType || '', chargerType: port.chargerType || '',
      powerKw: String(port.powerKw ?? 0), pricePerKwh: String(port.pricePerKwh ?? 0), availabilityStatus: port.availabilityStatus,
      estimatedWaitMinutes: String(port.estimatedWaitMinutes ?? 0), openTime: port.openTime || '',
      amenities: (port.amenities || []).join(', '), paymentMethods: (port.paymentMethods || []).join(', '),
      supportedVehicleTypes: (port.supportedVehicleTypes || []).join(', '), maxStayMinutes: String(port.maxStayMinutes ?? 0),
      rating: String(port.rating ?? 0), reviewCount: String(port.reviewCount ?? 0),
      bookingRequired: port.bookingRequired ?? false, isActive: port.isActive ?? true,
    });
    this.editorOpen.set(true);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  save(): void {
    if (this.form.invalid || this.saving()) { this.form.markAllAsTouched(); return; }
    this.saving.set(true);
    this.error.set('');
    this.notice.set('');
    const v = this.form.getRawValue();
    const split = (value: string) => value.split(',').map((item) => item.trim()).filter(Boolean);
    const payload: Port = {
      portId: v.portId.trim(), stationId: v.stationId.trim(), stationName: v.stationName.trim(), operator: v.operator.trim(),
      address: v.address.trim(), city: v.city.trim(), county: v.county.trim(), postcode: v.postcode.trim(),
      location: { type: 'Point', coordinates: [Number(v.longitude), Number(v.latitude)] },
      portNumber: Number(v.portNumber), connectorType: v.connectorType, chargerType: v.chargerType,
      powerKw: Number(v.powerKw), pricePerKwh: Number(v.pricePerKwh), availabilityStatus: v.availabilityStatus,
      availableNow: v.availabilityStatus === 'Available', estimatedWaitMinutes: Number(v.estimatedWaitMinutes),
      openTime: v.openTime, amenities: split(v.amenities), paymentMethods: split(v.paymentMethods),
      supportedVehicleTypes: split(v.supportedVehicleTypes), maxStayMinutes: Number(v.maxStayMinutes),
      rating: Number(v.rating), reviewCount: Number(v.reviewCount), bookingRequired: v.bookingRequired,
      isActive: v.isActive, lastUpdated: new Date().toISOString(),
    };
    const current = this.editing();
    const operation = current ? this.service.updatePort(current.portId, payload) : this.service.createPort(payload);
    operation.pipe(finalize(() => this.saving.set(false))).subscribe({
      next: () => { this.notice.set(current ? 'Charging port updated.' : 'Charging port created.'); this.editorOpen.set(false); this.load(this.search.value); },
      error: (error) => this.error.set(apiErrorMessage(error, 'Unable to save this charging port.')),
    });
  }

  remove(port: Port): void {
    if (!confirm(`Permanently delete ${port.stationName} (${port.portId})?`)) return;
    this.deletingId.set(port.portId);
    this.service.deletePort(port.portId).pipe(finalize(() => this.deletingId.set(''))).subscribe({
      next: (response) => { this.notice.set(response.message || 'Charging port deleted.'); this.ports.update((items) => items.filter((item) => item.portId !== port.portId)); },
      error: (error) => this.error.set(apiErrorMessage(error, 'Unable to delete this charging port.')),
    });
  }

  load(search = ''): void {
    this.loading.set(true);
    this.error.set('');
    this.service.getPorts({ search, limit: 100, sortBy: 'newest' }).subscribe({
      next: (result) => { this.ports.set(result.items); this.loading.set(false); },
      error: (error) => { this.error.set(apiErrorMessage(error, 'Unable to load the port inventory.')); this.loading.set(false); },
    });
  }
}
