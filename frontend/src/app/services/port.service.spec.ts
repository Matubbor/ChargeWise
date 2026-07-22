import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { environment } from '../../environments/environment';
import { PortService } from './port.service';

describe('PortService', () => {
  let service: PortService;
  let http: HttpTestingController;
  const port = {
    portId: 'P-1', stationId: 'S-1', stationName: 'Central', location: { type: 'Point' as const, coordinates: [0, 0] as [number, number] },
    availabilityStatus: 'Available' as const,
  };

  beforeEach(() => {
    TestBed.configureTestingModule({ providers: [PortService, provideHttpClient(), provideHttpClientTesting()] });
    service = TestBed.inject(PortService);
    http = TestBed.inject(HttpTestingController);
  });

  afterEach(() => http.verify());

  it('sends filters as query parameters and parses paginated data', () => {
    let total = 0;
    service.getPorts({ search: 'central', page: 2, limit: 12 }).subscribe((response) => total = response.total);
    const request = http.expectOne((req) => req.url === `${environment.apiUrl}/ports`);
    expect(request.request.params.get('search')).toBe('central');
    expect(request.request.params.get('page')).toBe('2');
    request.flush({ data: [port], total: 24, page: 2, pages: 2 });
    expect(total).toBe(24);
  });

  it('supports a ports wrapper response without crashing', () => {
    let count = 0;
    service.getPorts().subscribe((response) => count = response.items.length);
    http.expectOne(`${environment.apiUrl}/ports`).flush({ ports: [port] });
    expect(count).toBe(1);
  });

  it('uses the backend CRUD endpoints', () => {
    service.deletePort('P-1').subscribe();
    const request = http.expectOne(`${environment.apiUrl}/ports/P-1`);
    expect(request.request.method).toBe('DELETE');
    request.flush({ message: 'Port deleted successfully.' });
  });
});
