# Campus Sports Booking frontend

The React and TypeScript application provides the facility catalog, availability
calendar, bookings, waitlist offers, subscriptions, and administration.
Vite serves and builds it, Tailwind CSS provides styling, React Router
handles navigation, and TanStack Query manages server state. [Backend repository](https://github.com/Superdev-IP/sports-booking-backend)

## Local setup

1. Use Node 24.15 or newer within the 24.x line and install the locked
   dependencies with `npm ci`.
2. Initialize and start the API. For local development it listens on
   `http://127.0.0.1:8000`. [Backend setup](https://github.com/Superdev-IP/sports-booking-backend#database-setup)
3. Create `.env.development.local` in this repository with the API base URL.

   ```dotenv
   VITE_API_URL=http://127.0.0.1:8000/api/v1
   ```

4. Run `npm run dev` and open `http://localhost:5173`. If Vite uses a
   different origin, add it to the backend's `CORS_ORIGINS` setting.

The API URL includes the `/api/v1` prefix. Vite loads it at startup and
embeds it in production builds. Restart Vite after changing local settings.
Keep secrets in the backend environment because `VITE_` values are public
to browsers. [API configuration](src/api/client.ts)

## Structure and components

| Path | Responsibility |
| --- | --- |
| `src/main.tsx`, `src/App.tsx` | App entry point and providers for routing, authentication, and queries. |
| `src/pages/` | Route screens that own data queries, mutations, and page state. |
| `src/components/Layout.tsx` | Navigation, content frame, and unread notification indicator. |
| `src/components/FacilityTile.tsx`, `AvailabilityCalendar.tsx` | Catalog summary cards and a lazy-loaded FullCalendar week view in campus time. |
| `src/components/FacilityForm.tsx`, `FacilityRulesFields.tsx` | Facility details, opening hours, and booking priority editing. |
| `src/components/BookingForm.tsx`, `BookingQuoteReview.tsx`, `BookingActions.tsx` | Interval and equipment selection, quote review, cancellation, and waitlist offer actions. |
| `src/api/`, `src/auth/` | Fetch client, TypeScript API models, and session context. |
| `src/index.css`, `src/assets/`, `public/` | Global styles and assets. |
| `src/features/facilities/` | Mock facility screens and data retained from earlier development. Active routes are registered in `src/App.tsx`. |

| Route | Screen |
| --- | --- |
| `/`, `/facilitati/:id` | Search the catalog and see facility details and weekly availability. |
| `/login`, `/register`, `/cont` | Sign in, create an account, and view the current profile. |
| `/rezervari` | Request a quote, confirm, cancel, or manage a waitlist entry or offer. |
| `/abonamente`, `/notificari` | Browse plans and manage memberships, or read the in-app inbox. |
| `/admin/facilitati`, `/admin/servicii` | Administrator screens for facilities, booking oversight, equipment, and subscription plans. |

## Data flow

```mermaid
flowchart LR
    UI[Route or form] --> Query[TanStack Query]
    Query --> Client[Typed fetch client]
    Client --> API[FastAPI JSON API]
    API --> Client
    Client --> Query
    Query --> UI
```

- **Sign-in.** The auth provider calls `/auth/login`, then `/auth/me` with
  the returned token. It keeps the token and profile in React state, so a
  full reload requires a new sign-in. Protected requests send
  `Authorization: Bearer …`. The API enforces role and ownership checks.
- **Availability.** The facility route fetches its details. The calendar
  requests availability for the displayed week and renders campus time
  (`Europe/Bucharest`). Booking inputs use the device's local time and send ISO
  timestamps to the API.
- **Booking.** React Hook Form and Zod validate inputs before requesting a
  quote. The API supplies the price breakdown and any priority warning. The
  confirmation includes the reviewed quote. An occupied-interval response can
  offer a waitlist action. A successful booking or cancellation invalidates
  the booking and availability queries so the next fetch reflects the change.
- **Notifications.** The layout and inbox query notifications every 30
  seconds while signed in. The inbox refreshes after a member marks an entry
  as read.

## Checks and deployment

```sh
npm run lint
npm test
npm run build
```

Vitest and Testing Library run the component tests for booking review,
cancellation, offer acceptance, and subscription activation and cancellation.
The build type-checks the app and produces `dist/`. CI runs these commands
on pushes to `main` and PRs targeting `main`. [Frontend CI](.github/workflows/ci.yml)

### Browser tests with Playwright

The Playwright foundation lives in `playwright.config.ts` and
`tests/e2e/`. The initial smoke test opens the sign-in route and checks its
visible form. It does not require a backend, user account, or seeded data.

Install the Chromium browser once after `npm ci`, then run browser tests.

```sh
npx playwright install chromium
npm run test:e2e
```

The test command starts the Vite development server automatically at
`http://127.0.0.1:4173` and stops it after the run. To use an already-running
frontend, set `PLAYWRIGHT_BASE_URL` to its origin. Use `npm run test:e2e:ui`
for Playwright's interactive runner or
`npm run test:e2e -- --reporter=html` followed by
`npx playwright show-report` to inspect an HTML report.

Add a browser test in `tests/e2e/` with a descriptive `.pw.ts` name. Use
Playwright role, label, and text locators to exercise user-visible behavior.
Use `page.route()` to stub API responses when a test does not need the real
backend. For end-to-end API scenarios, start the backend against a disposable
database and create only the data the test needs. Avoid production services,
shared mutable accounts, or assumptions about records left by another test.
Each test should establish its own starting state and be safe to run in
parallel. Put reusable test helpers alongside the e2e specs and document any
required test environment variables in this section.

The frontend CI workflow installs Chromium and runs `npm run test:e2e` after
the unit tests and build. Traces and screenshots are retained on failures to
help diagnose browser-only issues. Create feature tests on your own branch,
run `npm run test:e2e` locally, and submit them as a PR to `main`.

Authentication examples are in `tests/e2e/auth.pw.ts`. They stub the auth API,
assert the request bodies and Bearer token, and cover successful sign-in,
rejected sign-in, account creation, an email conflict, and client-side weak
password rejection. To add another flow, create a separate branch, add a
`.pw.ts` test, and stub only the API responses needed by that scenario. Useful
next cases include malformed-email validation, a too-short display name,
offline/server-error feedback, duplicate-submit prevention, and a session
being unauthenticated after refresh. For backend role and persistence behavior,
prefer the backend's PostgreSQL integration tests or a dedicated disposable
end-to-end environment instead of relying on shared accounts.

For deployment, set `VITE_API_URL` to the target API before building and
serve `dist/` as static files. Configure the host to serve `index.html` for
client-side routes such as `/rezervari`. Add the deployed site's origin to
the API's CORS settings. Use `npm run preview` to smoke-test a local build.

Each build writes `dist/_headers` with the production Content Security
Policy, `X-Frame-Options`, and `X-Content-Type-Options`. Hosts that support
the `_headers` format can apply this file to static responses. For other
hosts, configure the same values as HTTP response headers at the web server
or reverse proxy. The CSP's `connect-src` includes the origin from
`VITE_API_URL` and needs to match the API URL used at build time. Inline
styles are allowed for FullCalendar, while scripts must load from the
frontend's own origin. Vite preview also sends these headers.

If the catalog fails to load, check the browser's request URL and the API log.
An unexpected host usually points to Vite's environment settings. A 500
response with a missing database column means the backend needs its schema
setup or pending migrations.
