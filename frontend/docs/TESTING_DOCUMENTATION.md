# Testing Documentation

## Automated tests

Run once:

```bash
npm test -- --watch=false
```

Run during development:

```bash
npm test
```

The test suite covers:

- `AuthService`: login request, session persistence, logout, and non-authenticating SMTP fallback registration;
- `PortService`: query parameters, paginated `data` parsing, alternative `ports` parsing and delete endpoint;
- `BookingService`: booking creation payload, direct-array parsing and admin status endpoint;
- `StatCard`: rendering supplied live values;
- root application creation.

HTTP tests use Angular's testing backend. They validate frontend request/response behaviour only and do not replace the manual integration checks below.

## Build verification

```bash
npm run build
```

This performs Angular production compilation, strict TypeScript checking and strict template checking.

## Manual integration checklist

Start the real backend and frontend, then verify:

1. Home loads totals from `/ports/stats/summary`.
2. Charging Ports sends filters and pagination in the URL and to `/ports`.
3. Port details open by backend `portId`.
4. A logged-out booking attempt returns to login with `returnUrl`.
5. Driver login reaches the role-aware dashboard.
6. A valid future date/time and registration create a real booking.
7. My Bookings shows the new backend record and cancellation updates it.
8. Profile loads `/auth/me` and the real booking count.
9. An admin can create, edit and delete a test port.
10. An admin can filter bookings and update a booking status.
11. Admin routes are hidden from drivers and rejected by `AdminGuard`.
12. Registration with blank SMTP displays the exact amber backend message and the printed terminal link verifies successfully.
13. Keyboard focus remains visible and the mobile top navigation opens and closes.

## Error and edge cases

- Stop the backend: each data page should show an error state rather than fabricated content.
- Search for an impossible station: the port page should show an empty state.
- Submit invalid form values: labelled validation should prevent HTTP submission.
- Use an expired verification token: the verification page should offer a new link.
- Force a `401`: stored auth is cleared and the user returns to login.
- Attempt admin URLs as a driver: navigation should return to the dashboard.
