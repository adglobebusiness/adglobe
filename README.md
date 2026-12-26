# Amamaza

Amamaza is a worldwide advertising platform for adverts, services, businesses, artists, events and communities. It is not an online shop.

## Technology

- Next.js App Router and TypeScript
- Tailwind CSS
- Supabase PostgreSQL, Auth, Storage and Realtime
- Zod input validation

## Phase 1 setup

1. Copy `.env.example` to `.env.local`.
2. Create a Supabase project.
3. Add the project URL and anonymous key to `.env.local`.
4. Run `supabase/migrations/20261225000001_phase1_accounts.sql` in the Supabase SQL editor.
5. Install dependencies and start the site:

```bash
npm install
npm run dev
```

Open `http://localhost:3000`.

## Test Phase 1

- Open `/sign-up` and create a member account.
- Repeat with the advertiser account path.
- Confirm the selected country and role are stored in `public.profiles`.
- Open `/sign-in` and verify role-based redirection.
- Switch the language control and confirm the choice is stored in browser storage.

## Security

Never commit `.env.local`, Supabase service-role keys or payment credentials. Keep server-only secrets outside browser code. SQL migrations enable Row Level Security and add policies for profile access.

## Phase 2 test

1. Run `supabase/migrations/20261226000002_phase2_adverts.sql` in the Supabase SQL editor.
2. Restart `npm run dev`.
3. Open `/adverts` and test search by text, category and country.
4. Sign in as an advertiser and open `/advertiser/adverts/new`.
5. Submit a valid advert and confirm it appears as `pending` in Supabase.
6. Change the advert status to `approved` in Supabase for a public test, then reopen `/adverts`.
7. Open an approved advert and submit a report while signed in.
