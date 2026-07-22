# ChargeWise Frontend

ChargeWise is a standalone Angular frontend for COM661 Coursework 2. It connects to the existing Express and MongoDB backend at `http://127.0.0.1:5050/api` and presents the charging network through a responsive black, graphite and gold interface.

The application uses only Angular, TypeScript, HTML and CSS. It does not contain mock APIs, local JSON data, demo credentials in the interface, CSS frameworks, component libraries or a sidebar.

## Requirements

- Node.js 20 or later
- npm
- The existing ChargeWise backend in `../backend`
- MongoDB configured through the backend `.env`

## Run locally

Open two terminals from the `Ev Charging` directory.

Backend:

```bash
cd backend
npm install
npm start
```

Frontend:

```bash
cd frontend
npm install
npm start
```

Open `http://localhost:4200`. The frontend accepts both `localhost` and `127.0.0.1` backend access through the backend CORS configuration.

## Verify the project

```bash
npm run build
npm test -- --watch=false
```

The backend can be seeded with its real coursework dataset:

```bash
cd ../backend
npm run seed
```

The seed script resets the backend collections and creates its documented administrator and driver accounts. Credentials remain in backend/coursework documentation, not in the login UI.

## Features

- Standalone Angular components with lazy-loaded routes
- Public landing page with live backend statistics
- Port search, filters, sorting and server-side pagination through query parameters
- Port product details and authenticated booking creation
- Registration, login, email verification and resend flows
- JWT interceptor and role-aware auth, guest and admin guards
- Driver dashboard, profile, booking history and cancellation
- Admin port create, read, update and delete controls
- Admin booking filtering, status updates and cancellation
- Responsive top navigation, loading/empty/error states, focus states and labelled forms
- Flexible parsing for direct arrays and common API wrappers

## Email verification in development

When SMTP is not configured, registration and resend return HTTP `202` with:

```json
{
  "success": false,
  "emailSent": false,
  "code": "EMAIL_NOT_CONFIGURED",
  "message": "Email service is not configured. Check the backend terminal for the verification link."
}
```

ChargeWise shows that response as amber information, not as a successful email. The backend prints:

```text
DEV EMAIL FALLBACK - verification link: http://localhost:4200/verify-email?token=...
```

Copy the complete link into the browser to verify the account. For real delivery, configure the backend SMTP variables; Gmail requires an app password rather than the normal account password.

## Structure

```text
src/app/
├── components/       reusable stat and port cards
├── guards/           auth, admin and guest route guards
├── interceptors/     JWT Authorization header
├── layouts/          shared top-navigation layout
├── models/           user, port, booking and API types
├── pages/            public, auth, driver and admin screens
├── services/         auth, ports, bookings, profile and dashboard
└── shared/           navbar, footer and feedback states
```

Additional coursework evidence is in [`docs/`](docs/).

Visual smoke-check captures are available in [`docs/screenshots/`](docs/screenshots/).
