# ChargeWise API Integration

Base URL: `http://127.0.0.1:5050/api`

All protected requests receive `Authorization: Bearer <token>` from the Angular HTTP interceptor. Errors use the backend `message` value wherever available.

## Authentication

| Method | Endpoint | Access | Frontend use |
|---|---|---|---|
| POST | `/auth/register` | Public | Create a driver account and begin email verification |
| POST | `/auth/login` | Guest | Authenticate and persist the JWT/user session |
| GET | `/auth/me` | Authenticated | Refresh the current profile |
| POST | `/auth/verify-email` | Public | Verify the raw token from the email URL |
| POST | `/auth/resend-verification` | Public | Request a replacement verification link |

Registration body:

```json
{ "name": "A Driver", "email": "driver@example.com", "password": "secure-password" }
```

Login body:

```json
{ "email": "driver@example.com", "password": "secure-password" }
```

The frontend honours `success`, `emailSent`, `code`, `alreadyVerified`, `emailMessageId` and `message`. `EMAIL_NOT_CONFIGURED` is an informational state because no email was sent.

## Charging ports

| Method | Endpoint | Access | Frontend use |
|---|---|---|---|
| GET | `/ports` | Public | Search, filter, sort and paginate ports |
| GET | `/ports/:id` | Public | Load one port by `portId` or MongoDB ID |
| GET | `/ports/stats/summary` | Public | Home and dashboard live statistics |
| POST | `/ports` | Admin | Create a port |
| PUT | `/ports/:id` | Admin | Update a port |
| DELETE | `/ports/:id` | Admin | Delete a port |

Supported `/ports` query parameters:

- `search`
- `city`
- `connectorType`
- `chargerType`
- `availabilityStatus`
- `availableNow`
- `maxPrice`
- `minPower`
- `sortBy`
- `page`
- `limit`

The public search page writes filters and pagination into the browser URL. This makes searches shareable and demonstrates Angular query parameter handling.

## Bookings

| Method | Endpoint | Access | Frontend use |
|---|---|---|---|
| POST | `/bookings` | Authenticated | Create a booking |
| GET | `/bookings/my-bookings` | Authenticated | Driver booking history |
| GET | `/bookings?status=` | Admin | All bookings, optionally filtered |
| PUT | `/bookings/:id/status` | Admin | Change status |
| DELETE | `/bookings/:id` | Owner/Admin | Cancel a booking |

Create booking body:

```json
{
  "portId": "PORT-001",
  "bookingDate": "2026-07-20",
  "startTime": "10:00",
  "endTime": "11:00",
  "vehicleRegistration": "CW26 EV",
  "vehicleType": "Car"
}
```

Allowed admin statuses are `Pending`, `Confirmed`, `Cancelled` and `Completed`.

## Defensive response parsing

The services safely accept:

- an array returned directly;
- `response.data`;
- `response.results`;
- `response.ports`;
- `response.bookings`;
- `response.summary`;
- a direct object for detail endpoints.

The parser returns an empty collection instead of throwing when an optional wrapper is absent. Backend errors remain visible to the user through explicit error states.
