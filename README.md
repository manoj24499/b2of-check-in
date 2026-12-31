# B2OF check-in

Parents check their children in and out on a tablet at the venue, confirmed by a code texted to the number saved for them.

## Run it

Needs Node 24 and a PostgreSQL database of its own. For development, `npm run db` runs one for you, with
`DATABASE_URL="postgresql://postgres:local@localhost:54330/b2of"`.

```
copy .env.example .env      # then fill in DATABASE_URL and AUTH_SECRET
npm install
npm run db                  # local database only; keep it running in its own terminal
npm run db:migrate
npm run create-admin -- you@example.com "Your name"
npm run dev
```

- Staff: `/admin`
- Tablet: `/kiosk` (pair it once with a code from Admin, Tablets)

For trials only, `KIOSK_PAIRING=off` in `.env` skips pairing (restart the app after changing it). Anyone with the address
can then look up parents and children, so use made-up families and remove the line afterwards.

## Where things are

| Folder | What's in it |
| --- | --- |
| `app/kiosk` | The tablet screens (`KioskApp.tsx` is the journey, `steps/` the screens, `kiosk.css` the look) |
| `app/admin` | Staff pages: Today, History, Families, Tablets |
| `app/api` | `kiosk/` for the tablet, `admin/` for staff |
| `components` | Buttons and forms used by the staff pages |
| `lib` | Codes (`otp.ts`), check-in and out (`visits.ts`), import (`families.ts`), sign-in, database |
| `prisma` | Database tables |

Colours (from the logo) are in `app/theme.css`, the logo files in `public/` and the icons in `components/Icon.tsx`.

## B2OF website connection

The B2OF website sends registrations to this app and reads attendance from it: see [docs/partner-api.md](docs/partner-api.md).
It is off until `.env` has `PARTNER_API_KEY`, a random secret of at least 32 characters (restart after adding it). After
updating the code, run `npm run db:migrate` before building.

## Not done yet

- **Text messages:** not yet tried with a real Message Central account. Put these in `.env` and restart:
  `MESSAGE_CENTRAL_CUSTOMER_ID`, then `MESSAGE_CENTRAL_KEY` (the Base64 key from their console) or
  `MESSAGE_CENTRAL_PASSWORD`. Or give only `MESSAGE_CENTRAL_TOKEN`, an auth token from their console, which has to be
  replaced when it expires. Ten digit numbers get `SMS_COUNTRY_CODE` (default `91`). `SMS_TEST_MODE=true` still wins:
  nothing is sent and the code is shown on screen.

`npm run typecheck` and `npm test` check the code.
