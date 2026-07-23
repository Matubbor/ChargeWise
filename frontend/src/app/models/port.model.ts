export type PortStatus =
  | 'Available'
  | 'In Use'
  | 'Reserved'
  | 'Out of Service';

export interface GeoLocation {
  type: 'Point';
  coordinates: [number, number];
}

export interface Port {
  _id?: string;
  portId: string;
  stationId: string;
  stationName: string;
  operator?: string;
  address?: string;
  city?: string;
  county?: string;
  postcode?: string;
  imageUrl?: string;
  location: GeoLocation;
  portNumber?: number;
  connectorType?: string;
  chargerType?: string;
  powerKw?: number;
  pricePerKwh?: number;
  availabilityStatus: PortStatus;
  availableNow?: boolean;
  estimatedWaitMinutes?: number;
  openTime?: string;
  paymentMethods?: string[];
  amenities?: string[];
  rating?: number;
  reviewCount?: number;
  maxStayMinutes?: number;
  supportedVehicleTypes?: string[];
  bookingRequired?: boolean;
  lastServicedDate?: string;
  lastUpdated?: string;
  isActive?: boolean;
  createdAt?: string;
}

export interface PortQuery {
  search?: string;
  city?: string;
  connectorType?: string;
  chargerType?: string;
  availabilityStatus?: string;
  availableNow?: boolean;
  maxPrice?: number;
  minPower?: number;
  sortBy?: string;
  page?: number;
  limit?: number;
}

export interface PortStats {
  totalPorts: number;
  availablePorts: number;
  reservedPorts: number;
  inUsePorts: number;
  outOfServicePorts: number;
  cities: string[];
  priceStats: {
    minPrice?: number;
    maxPrice?: number;
    averagePrice?: number;
    maxPower?: number;
  };
}