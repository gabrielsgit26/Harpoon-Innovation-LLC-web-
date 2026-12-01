# Harpoon Innovation — Company Website

Responsive Next.js 15 website for Harpoon Innovation LLC, with a persistent member system, review moderation, and protected administration console.

## Stack
- Next.js 15 App Router, React 19, TypeScript
- PostgreSQL with Prisma 6
- bcrypt password hashing and signed, HTTP-only session cookies
- Resend for booking-request email delivery
- Lucide icons and responsive custom CSS

## Local development
1. Install dependencies: `npm install`
2. Copy `.env.example` to `.env` and fill in the values.
3. Apply the database migration: `npm run db:migrate`
4. Create the first administrator: `npm run db:seed`
5. Start the site: `npm run dev`

## Required environment variables

| Variable | Purpose |
| --- | --- |
| `DATABASE_URL` | PostgreSQL connection string |
| `AUTH_SECRET` | Random signing secret, at least 32 characters |
| `ADMIN_EMAIL` | Initial administrator email used by the seed script |
| `ADMIN_PASSWORD` | Initial administrator password; at least 12 characters |
| `ADMIN_NAME` | Optional administrator display name |
| `RESEND_API_KEY` | Resend API key for booking request emails |
| `RESEND_FROM_EMAIL` | Sender address verified in Resend |

Generate an authentication secret with `openssl rand -base64 48`. Never commit real secrets or put them in client-side variables.

## Database and first administrator

The project uses PostgreSQL. Configure `DATABASE_URL` in your local environment and in Vercel Project Settings → Environment Variables. Then run:

```bash
npm run db:migrate
npm run db:seed
```

The seed script creates or updates the administrator identified by `ADMIN_EMAIL`. It assigns the ADMIN role and hashes the password with bcrypt. Do not share the admin credentials or use the same password elsewhere.

For Vercel, apply the migration and seed against the production database from a trusted local environment configured with the production environment variables (for example, after pulling the Vercel environment). The Vercel build runs `prisma generate && next build`; it does not automatically seed an administrator.

## Admin and member routes

- `/admin/login` — administrator sign-in
- `/admin` — protected admin data APIs and management dashboard
- `/member/register` — public member registration
- `/member/login` — member sign-in

Members register with the MEMBER role; public registration cannot assign administrator privileges. Administrators can create member accounts, edit names and email addresses, set a new password, suspend/reactivate accounts, and permanently delete members. Admin APIs check the authenticated user's role on the server.

## Review workflow

- The public website loads only APPROVED reviews.
- Visitors submit reviews through `POST /api/reviews`; new reviews are stored in PostgreSQL as PENDING.
- Administrators can approve, reject, return to pending, or permanently delete reviews.
- Only approved reviews are visible on the public website.

## Booking requests

The call-request form sends its details to `support@harpooninnovation.com` through Resend. Configure `RESEND_API_KEY` and a verified `RESEND_FROM_EMAIL`. A request email is not a confirmed calendar booking; connect a scheduling provider if live availability and confirmed appointments are required.

## Launch and security checklist

1. Configure production PostgreSQL, `AUTH_SECRET`, and the initial admin credentials in Vercel.
2. Run the production database migration and seed the first admin account before opening the admin console.
3. Use a strong unique administrator password and rotate it after initial setup.
4. Verify the Resend sending domain and environment variables.
5. Add rate limiting and bot protection to public registration and review submission before broad public launch.
6. Add email verification and a password-reset workflow before using member accounts for sensitive business operations.
7. Replace specialist role cards with approved real bios, verified experience, and portfolio links.
8. Add verified legal address, privacy policy, terms, and any required business disclosures.
9. Publish testimonials only with the reviewers' permission and after verifying their wording.

No fabricated team identities, customer endorsements, ratings, or business claims are included.
