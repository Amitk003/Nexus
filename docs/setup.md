# Nexus Setup

## Prerequisites

- [Bun](https://bun.sh) (package manager and runtime)
- A Convex account (free tier works)

## Local development

1. Install dependencies:

```bash
bun install
```

2. Set up Convex:

```bash
bun convex dev --once
```

This generates the type files in `src/convex/_generated/`.

3. Start the dev server:

```bash
bun run dev
```

The app runs at http://localhost:5173.

4. The app auto-seeds 12 San Francisco community sites on first load.

## Environment variables

For local development, create a `.env.local` file:

```
VITE_CONVEX_URL=<your-convex-url>
```

For Twilio SMS, also set:

```
TWILIO_ACCOUNT_SID=<your-account-sid>
TWILIO_AUTH_TOKEN=<your-auth-token>
TWILIO_PHONE_NUMBER=<your-phone-number>
```

## Deploying

The app deploys to Freebuff managed hosting. The build command is:

```bash
bun run build
```

This runs TypeScript checks and then builds static files to `dist/`.

## Twilio setup

1. Create a Twilio account at https://www.twilio.com
2. Buy a phone number
3. Set the "A message comes in" webhook to:
   `https://<your-deployment>.convex.site/sms` (POST method)
4. Add your Twilio credentials to the Freebuff API Keys tab

Note: Twilio trial accounts can only message verified numbers.
