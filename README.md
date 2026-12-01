# Harpoon Innovation — Company Website

A responsive Next.js website for Harpoon Innovation LLC, designed to introduce the company's AI training capabilities, technical services, specialist roles, collaboration process, reviews, and introductory-call request flow.

## Stack
- Next.js 15 (App Router)
- React 19 + TypeScript
- Custom responsive CSS
- Lucide icons

## Run locally
```bash
npm install
npm run dev
```
Open http://localhost:3000.

## Deploy on Vercel
Import this repository into Vercel. The project uses the standard Next.js build command (`npm run build`). Booking email delivery requires the `RESEND_API_KEY` and `RESEND_FROM_EMAIL` environment variables.

Connect the domain `harpooninnovation.com` in Vercel's project settings and follow the DNS instructions shown there.

## Important launch checklist
This is the polished front-end foundation. Before publishing:
1. Replace the specialist role cards with real team member names, approved photos, biographies, verified skills, experience, availability, and portfolio links. The current cards intentionally describe role types rather than inventing people or credentials.
2. Set `RESEND_API_KEY` and `RESEND_FROM_EMAIL` in Vercel. `RESEND_FROM_EMAIL` must be a sender address on a domain verified with Resend (for example, `Harpoon Innovation <bookings@harpooninnovation.com>` after verifying the domain). Booking requests are emailed to `support@harpooninnovation.com`, with the visitor's email set as Reply-To.
3. Connect a booking provider (such as Calendly) or a calendar-backed booking API for live availability and confirmed appointments.
4. Connect a database and a moderation workflow for public reviews. Reviews submitted in this front-end preview are held only in React state and are not saved or shared between visitors.
5. Add the company's verified legal address, privacy policy, terms, and any required business disclosures.
6. Add real client testimonials only after receiving permission and verifying the wording.

## Current form behavior
- **Book a call:** sends the submitted details from the server to `support@harpooninnovation.com` through Resend. This sends a request only; it does not create or confirm a calendar booking.
- **Write a review:** demonstrates the review experience in the current browser session. A persistent public review system requires a backend, database, spam protection, and moderation.

No fabricated team identities, customer endorsements, ratings, or business claims are included.
