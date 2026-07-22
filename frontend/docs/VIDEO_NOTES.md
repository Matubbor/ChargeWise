# Demonstration Video Notes

Suggested duration: 6–8 minutes.

## 1. Introduction

- State that ChargeWise is an Angular standalone frontend connected to the supplied Express/MongoDB backend.
- Show the top-navigation-only luxury design and responsive layout.
- Confirm there are no mock APIs, local JSON frontend data or external UI frameworks.

## 2. Public experience

- Open Home and point out that every statistic is loaded from `/ports/stats/summary`.
- Open Charging Ports.
- Search by city or station, apply availability/power filters, sort by price and change page.
- Point to the query parameters in the address bar.
- Open a port detail page and show real price, connector, amenities and availability.

## 3. Authentication

- Register a new account.
- Explain the verification response honestly: real SMTP produces success; blank SMTP produces an amber information message.
- Copy the full `DEV EMAIL FALLBACK - verification link: ...` URL from the backend terminal when using development fallback.
- Verify and sign in. Do not show passwords in the video frame.

## 4. Driver workflow

- Show the role-aware dashboard: live stats, activity, upcoming sessions and notifications.
- Book an available port with a future date, valid time range and registration.
- Show the confirmation, then My Bookings.
- Expand details and demonstrate cancellation.
- Show Profile and its backend-derived booking count.

## 5. Administrator workflow

- Sign in with the backend's seeded administrator account without displaying the password.
- Show that admin navigation is visible only for this role.
- Add a temporary charging port, edit its status or price, then delete it.
- Filter Admin Bookings and update a booking status.

## 6. Technical evidence

- Briefly show `app.routes.ts`, the guards, JWT interceptor and one service.
- Show the service/component test files.
- Run `npm test -- --watch=false`.
- Run `npm run build`.
- End on the dashboard or home hero.
