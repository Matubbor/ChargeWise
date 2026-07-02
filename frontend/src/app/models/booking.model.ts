import { Port } from './port.model';
import { User } from './user.model';

export type BookingStatus = 'Pending' | 'Confirmed' | 'Cancelled' | 'Completed';

export interface Booking {
  _id: string;
  user?: string | User;
  port?: string | Port;
  portId: string;
  stationName?: string;
  city?: string;
  bookingDate: string;
  startTime: string;
  endTime: string;
  vehicleRegistration: string;
  vehicleType?: string;
  status: BookingStatus;
  estimatedCost?: number;
  createdAt?: string;
  updatedAt?: string;
}

export interface CreateBookingRequest {
  portId: string;
  bookingDate: string;
  startTime: string;
  endTime: string;
  vehicleRegistration: string;
  vehicleType: string;
}
