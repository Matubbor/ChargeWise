# COM661 Coursework Notes

## Requirements mapping

| Requirement | ChargeWise evidence |
|---|---|
| Angular frontend | Angular 20 application with strict compilation |
| Components | Standalone page, layout, feedback, stat and port-card components |
| Services | Auth, Port, Booking, Profile and Dashboard services |
| Routing | Lazy routes for every required public, driver and admin page plus wildcard |
| Guards | Functional Auth, Admin and Guest guards |
| HTTP Client | `provideHttpClient` and typed service requests |
| Interceptors | Functional JWT interceptor with `401` session handling |
| CRUD | Admin port create/read/update/delete; booking create/read/status/cancel |
| Authentication | Register, verify, resend, login, persisted JWT, logout and `/auth/me` |
| Query parameters | Port filters/pagination and login return URL |
| Error handling | Backend message extraction, page states and form states |
| Usability | Clear actions, booking summary, responsive navigation, empty/loading states |
| Professional UI | Bespoke CSS design system, premium cards, typography and subtle motion |
| Documentation | README, API, testing, video and coursework notes |
| Testing | Service HTTP tests, component test and production build |

## Architecture decisions

- Standalone components reduce module boilerplate and match current Angular practice.
- Lazy loading keeps page features out of the initial bundle until needed.
- Signals hold local UI/session state; RxJS remains the HTTP composition layer.
- The interceptor adds JWTs only to the configured ChargeWise API URL.
- Guards control route entry while the navbar independently controls role-aware visibility.
- Port filters are server-side and represented in the URL so browser navigation remains meaningful.
- Dashboard values are calculated only from live port statistics, port records and booking records.
- Shared parsing functions tolerate the response wrappers specified in the brief without hiding backend failures.

## Security and integrity

- Password fields use native password inputs and no credentials appear in the interface.
- Admin visibility is not treated as security; backend `adminOnly` middleware remains authoritative.
- Registration cannot choose an administrator role.
- The frontend never stores the password.
- JWT storage uses local storage for the coursework architecture. A production system should prefer a secure, same-site, HTTP-only cookie issued by the backend.
- Destructive admin/booking actions require explicit confirmation.

## Accessibility and responsive design

- Every form control has a visible or screen-reader label.
- A skip link and visible `:focus-visible` styles support keyboard users.
- Status is conveyed by text as well as colour.
- Reduced-motion preferences are respected.
- Grids collapse for tablet/mobile and the top navigation becomes a menu without introducing a sidebar.

## Known scope boundaries

- Profile editing and favourite stations are not exposed by the supplied backend, so the profile is read-only and favourites are truthfully labelled as unavailable.
- There is no separate booking-detail backend endpoint; complete booking details are expanded within My Bookings.
- `DELETE /bookings/:id` performs cancellation in the supplied backend rather than physical deletion. The admin interface labels the result according to that real behaviour.
