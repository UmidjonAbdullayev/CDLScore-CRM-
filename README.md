# CDLScore CRM

Driver hiring CRM that shares the CDL Score Supabase database.

## Setup

```bash
npm install
npm run dev
```

Runs at **http://localhost:5174** (CDL Score runs on 5173).

## Admin: create CRM logins

1. Open CDL Score as platform admin → **Admin Panel** → **CRM Access**
2. Enter name, email, password, and carrier company
3. Share credentials with the recruiter

## Features

- Same dark navy UI as `cdl_driver_crm.html`
- Full hiring pipeline (Lead → Hired and all intermediate stages)
- CDL Score scores & flags on each candidate (when linked)
- Notes, timeline, activity feed
- CDL Score shows **From your CRM · Current hiring stage** when a carrier views a linked driver

## Linking drivers to CDL Score

When adding a driver, type their name — matching CDL Score records appear so you can link scores and flags automatically.
