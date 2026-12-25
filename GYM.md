# Svecho Gym · Phase 1

## Try the demo

Run `npm ci` and `npm run dev`, then open `/gym/demo`. The sample gym lives in this browser's local storage. Use fictional data. Reset demo discards local changes. The registration preview adds a pending request locally. The demo disables external messaging and QR downloads.

## Connect a gym

1. Apply `supabase/migrations/20261225000000_gym_phase_one.sql` once to a staging Supabase project with Svecho's existing migrations. Check the target project before running SQL. The migration is transactional, adds seven gym tables and four functions, and leaves review records untouched.
2. Set the usual `NEXT_PUBLIC_SUPABASE_URL` and `NEXT_PUBLIC_SUPABASE_ANON_KEY` on the matching preview deployment. No new service key is needed. With no configuration, `/gym` goes to the demo.
3. Sign in with an existing owner account and finish business setup. Visit `/gym` or choose Gym management from the review dashboard. Each business has a single gym workspace. Create a plan to make it available on `/join/[slug]`.
4. Use **Join QR** on that deployment. Check its URL on a second device. Download the final QR again on the production domain after rollout. The URL follows the business slug. Review stickers still use `/r/[slug]`.
5. Register a test member. On the owner screen refresh records, open Registrations and review the request. Record only verified money. Approval requires a positive amount and supports a partial payment. Collect the remainder from Member details. Use Receipt and select Save as PDF in the print dialog.
6. Test with a second owner, including direct attempts to read the first gym's data. Check the existing review flow, sign-in and payment pages before merging. Apply the same migration to production before releasing these routes. If rolling back the app, retain the data and restrict access instead of dropping the tables.

## Operating rules

- Prices and receipts are INR. The database stores integer paise. Date boundaries use Indian Standard Time. The expiry date is the first day without access. Early renewal begins at the prior expiry, late renewal defaults to today. A month starting on 31 January expires on the last day of February.
- Member mobile numbers are unique within a gym, including archived members. Restore an existing member instead of registering a duplicate. Archiving retains records and any balance owed. Plan updates apply to future terms. Payments are append-only in the app. No refunds, reversals or automatic reconciliation in this release.
- Membership imports use the downloadable template, with an exact plan name and an Indian phone number. They import one term and at most one verified payment per row. Member exports and reports are for analysis and are not restore files. The import limit is 500 rows or 2 MB per file.
- Cash and UPI use manual verification. Never record a payment on a screenshot alone. Upload only a gym-owned QR in Settings. There is no gateway, automatic debit, or scheduled messaging. With recorded permission, WhatsApp opens a draft for manual sending. Mark it sent only after sending. Uncheck consent in Edit member on opt-out.
- The current gym loads as a single snapshot. Refresh for new requests and after a stale version warning. All mutations are scoped to the signed-in owner and saved in one transaction. Public registration is rate-limited per gym and duplicate pending requests are ignored. Public submissions are unverified until reviewed. Review abuse controls and retention policy before high-volume use.

## Checks

Run `node --test tests/gym.mjs`, `npx eslint src/gym src/app/gym src/app/join`, and `npm run build`. No Meta or PhonePe account is required for Phase 1.

For an isolated Postgres regression test, install `@electric-sql/pglite@0.6.4` with `npm install --no-save --package-lock=false @electric-sql/pglite@0.6.4` in a disposable checkout, then run `node tests/gym-database.mjs`. This creates an in-memory database with two simulated owners and an anonymous user. It never connects to the live project.
