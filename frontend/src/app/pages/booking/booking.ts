import { CurrencyPipe, DatePipe } from '@angular/common';
import { ChangeDetectionStrategy, Component, inject, OnInit, signal } from '@angular/core';
import { AbstractControl, FormBuilder, ReactiveFormsModule, ValidationErrors, Validators } from '@angular/forms';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { finalize } from 'rxjs';
import { Booking } from '../../models/booking.model';
import { Port } from '../../models/port.model';
import { apiErrorMessage } from '../../services/api-utils';
import { BookingService } from '../../services/booking.service';
import { PortService } from '../../services/port.service';
import { Feedback } from '../../shared/feedback/feedback';

function validTimeRange(control: AbstractControl): ValidationErrors | null {
  const start = control.get('startTime')?.value;
  const end = control.get('endTime')?.value;
  return start && end && end <= start ? { invalidTimeRange: true } : null;
}

@Component({
  selector: 'app-booking-page',
  imports: [ReactiveFormsModule, RouterLink, CurrencyPipe, DatePipe, Feedback],
  templateUrl: './booking.html',
  styleUrl: './booking.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class BookingPage implements OnInit {
  private readonly fb = inject(FormBuilder);
  private readonly route = inject(ActivatedRoute);
  private readonly ports = inject(PortService);
  private readonly bookings = inject(BookingService);
  readonly port = signal<Port | null>(null);
  readonly booking = signal<Booking | null>(null);
  readonly loading = signal(true);
  readonly submitting = signal(false);
  readonly error = signal('');
  readonly minDate = new Date().toISOString().slice(0, 10);
  readonly form = this.fb.nonNullable.group({
    bookingDate: [this.minDate, Validators.required],
    startTime: ['', Validators.required],
    endTime: ['', Validators.required],
    vehicleRegistration: ['', [Validators.required, Validators.minLength(2), Validators.maxLength(15)]],
    vehicleType: ['Car', Validators.required],
  }, { validators: validTimeRange });

  ngOnInit(): void {
    this.ports.getPort(this.route.snapshot.paramMap.get('id') || '').subscribe({
      next: (port) => { this.port.set(port); this.loading.set(false); },
      error: (error) => { this.error.set(apiErrorMessage(error, 'Unable to prepare this booking.')); this.loading.set(false); },
    });
  }

  submit(): void {
    const port = this.port();
    if (!port || this.form.invalid || this.submitting()) { this.form.markAllAsTouched(); return; }
    this.error.set('');
    this.submitting.set(true);
    this.bookings.createBooking({ portId: port.portId, ...this.form.getRawValue() }).pipe(finalize(() => this.submitting.set(false))).subscribe({
      next: (booking) => this.booking.set(booking),
      error: (error) => this.error.set(apiErrorMessage(error, 'Unable to confirm this booking.')),
    });
  }
}
