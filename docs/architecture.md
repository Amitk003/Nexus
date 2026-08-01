# Nexus Architecture

## How it works

Nexus has a simple three-step loop:

1. A provider (pantry staff, shelter worker) texts a short message to a Twilio
   phone number. Example: "MEALS 24 till 8pm"
2. Twilio sends that message to our webhook endpoint.
3. The webhook parses the message, updates the database, and replies with a
   confirmation. The live board updates instantly.

## Components

### Backend (Convex)

- `src/convex/schema.ts` -- Database schema. Two tables: `resources` (site
  info + current status) and `statusUpdates` (history log).
- `src/convex/parser.ts` -- SMS parser. Pure regex, no AI. Handles common
  patterns like "MEALS 24 till 8pm", "CLOSED", "STATUS MISSION".
- `src/convex/statuses.ts` -- Core engine. The `processSms` mutation is called
  by both the Twilio webhook and the demo inbox. This ensures they behave
  identically.
- `src/convex/resources.ts` -- Queries for the live board, stats, history, and
  seeding.
- `src/convex/http.ts` -- Twilio webhook endpoint at `/sms`. Receives POST
  requests, parses the body, and returns TwiML.
- `src/convex/seedData.ts` -- 12 real San Francisco community resources used
  to populate the board on first load.

### Frontend (React)

- `src/pages/Landing.tsx` -- Home page with hero, how-it-works, live preview.
- `src/pages/Board.tsx` -- Live capacity board with list and map views.
- `src/pages/Provider.tsx` -- Web form for providers who prefer not to text.
- `src/pages/Inbox.tsx` -- Demo SMS inbox. Runs the same parser as the real
  webhook, but in the browser.
- `src/pages/History.tsx` -- Network-wide update history.

### SMS Parser

The parser supports three message types:

- **Update**: "MEALS 24 till 8pm", "SHELTER 3 beds", "CLOSED", "OPEN till 6"
- **Query**: "STATUS", "STATUS MISSION", "STATUS 94110"
- **Help**: "HELP", "INFO", "MENU"

Unknown messages always get a helpful reply with examples.

## Data flow

```
SMS -> Twilio -> /sms webhook -> processSms mutation -> Convex DB -> Live board
                                                    -> Status history
                                                    -> Reply SMS
```

## Staleness system

Every status update records a timestamp. The board shows four freshness tiers:

- **Live**: confirmed within 15 minutes
- **Fresh**: confirmed within 1 hour
- **Aging**: confirmed within 6 hours
- **Unconfirmed**: older than 6 hours

This is the core trust mechanism. Stale data is never hidden -- it is shown
with a red badge so people know to call ahead.
