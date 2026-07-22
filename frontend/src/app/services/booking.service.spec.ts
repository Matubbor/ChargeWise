import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { environment } from '../../environments/environment';
import { BookingService } from './booking.service';

describe('BookingService', () => {
  let service: BookingService;
  let http: HttpTestingController;
  const booking = {
    _id: 'b1', portId: 'P-1', bookingDate: '2026-07-10', startTime: '10:00', endTime: '11:00',
    vehicleRegistration: 'CW26 EV', status: 'Confirmed' as const,
  };

  beforeEach(() => {
    TestBed.configureTestingModule({ providers: [BookingService, provideHttpClient(), provideHttpClientTesting()] });
    service = TestBed.inject(BookingService);
    http = TestBed.inject(HttpTestingController);
  });

  afterEach(() => http.verify());

  it('creates a booking using the backend payload contract', () => {
    service.createBooking({ portId: 'P-1', bookingDate: '2026-07-10', startTime: '10:00', endTime: '11:00', vehicleRegistration: 'CW26 EV', vehicleType: 'Car' }).subscribe();
    const request = http.expectOne(`${environment.apiUrl}/bookings`);
    expect(request.request.method).toBe('POST');
    expect(request.request.body.portId).toBe('P-1');
    request.flush(booking);
  });

  it('parses a directly returned bookings array', () => {
    let count = 0;
    service.getMyBookings().subscribe((bookings) => count = bookings.length);
    http.expectOne(`${environment.apiUrl}/bookings/my-bookings`).flush([booking]);
    expect(count).toBe(1);
  });

  it('updates status through the admin endpoint', () => {
    service.updateStatus('b1', 'Completed').subscribe();
    const request = http.expectOne(`${environment.apiUrl}/bookings/b1/status`);
    expect(request.request.method).toBe('PUT');
    expect(request.request.body).toEqual({ status: 'Completed' });
    request.flush({ ...booking, status: 'Completed' });
  });
});
