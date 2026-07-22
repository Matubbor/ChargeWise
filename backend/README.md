# ChargeWise Backend API

Backend API for the ChargeWise Angular frontend. It uses Node.js, Express, MongoDB, JWT authentication, role-based access, bookings, port management, and email verification.

## Setup

```bash
npm install
cp .env.example .env
```

For local coursework development, `.env` should include:

```text
PORT=5050
MONGO_URI=mongodb://127.0.0.1:27017/ev_charging_system
JWT_SECRET=change_this_to_any_long_secret_text_for_coursework
FRONTEND_URL=http://localhost:4200
SMTP_HOST=
SMTP_PORT=587
SMTP_USER=
SMTP_PASS=
SMTP_FROM="ChargeWise <no-reply@chargewise.local>"
EMAIL_DEBUG=true
```

### Gmail SMTP setup

1. Sign in to the Google Account that will send ChargeWise emails.
2. Enable **2-Step Verification** under **Google Account → Security**.
3. Open **App passwords**, create an app password for ChargeWise, and copy the generated 16-character password.
4. Remove spaces from the app password and add these values to `backend/.env`:

```text
SMTP_HOST=smtp.gmail.com
SMTP_PORT=587
SMTP_USER=your_email@gmail.com
SMTP_PASS=your_16_character_gmail_app_password
SMTP_FROM="ChargeWise <your_email@gmail.com>"
FRONTEND_URL=http://localhost:4200
EMAIL_DEBUG=true
```

`SMTP_FROM` must use the same Gmail address as `SMTP_USER`. Port `587` uses STARTTLS with Nodemailer `secure: false`. Restart the backend after changing `.env`.

Use a Gmail App Password, never the normal Google Account password. Keep `.env` out of source control and do not paste credentials into coursework screenshots or commits.

When Gmail accepts a message, the API returns:

```text
Verification email sent. Please check your inbox.
```

If Gmail rejects authentication, the connection, or the recipient, the backend logs the SMTP error and returns a safe failure message. It never reports that an email was sent. Development terminal-link fallback is used only when required SMTP variables are missing.

Seed MongoDB:

```bash
npm run seed
```

Start backend:

```bash
npm run dev
```

Backend URL: `http://127.0.0.1:5050`
Health check: `http://127.0.0.1:5050/api/health`

## Demo Logins

The seed file marks these demo users as email verified:

- Admin: `admin@example.com` / `Admin123!`
- Driver: `driver@example.com` / `Driver123!`

## Email Verification

Registration creates users with `isEmailVerified: false`, stores a hashed 24-hour token, and sends a verification link:

```text
http://localhost:4200/verify-email?token=<token>
```

Verified users can login normally. Unverified users receive:

```text
Please verify your email before logging in.
```

If SMTP is not configured in local development, the backend logs a development verification link instead of crashing. The API returns a non-success info response so the frontend does not claim that a real email was sent.

## API Endpoints

```text
GET    /api/health
POST   /api/auth/register
POST   /api/auth/login
GET    /api/auth/me
POST   /api/auth/verify-email
POST   /api/auth/resend-verification
GET    /api/ports
GET    /api/ports/stats/summary
GET    /api/ports/:id
POST   /api/ports
PUT    /api/ports/:id
DELETE /api/ports/:id
POST   /api/bookings
GET    /api/bookings/my-bookings
GET    /api/bookings
PUT    /api/bookings/:id/status
DELETE /api/bookings/:id
```

Example filters:

```text
/api/ports?city=London
/api/ports?availabilityStatus=Available
/api/ports?connectorType=CCS%20Type%202
/api/ports?maxPrice=0.60
/api/ports?minPower=50
/api/ports?sortBy=priceAsc
/api/ports?search=London&page=1&limit=12
```

Use `data/ev_charging_ports_seed_100.json` as the main database seed file.
