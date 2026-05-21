# AI Meeting Agent

NestJS application that schedules Google Meet meetings via natural language — through a REST API or Slack slash command.

## How It Works

1. User sends a natural language request (API or Slack)
2. OpenAI Agent extracts title, time, timezone, and attendees
3. Google Calendar event is created with a Meet link
4. Attendees receive Google Calendar invitations

---

## Prerequisites

- Node.js 20+
- Google Cloud project with Calendar API enabled
- OpenAI API key
- Slack workspace (for Slack integration)

---

## Installation

```bash
npm install
```

---

## Environment Setup

Copy `.env.example` to `.env`:

```bash
cp .env.example .env
```

```env
OPENAI_API_KEY=

GOOGLE_CLIENT_ID=
GOOGLE_CLIENT_SECRET=
GOOGLE_REDIRECT_URI=http://localhost:3000/auth/google/callback
GOOGLE_REFRESH_TOKEN=

SLACK_BOT_TOKEN=xoxb-
SLACK_APP_TOKEN=xapp-

PORT=3000
```

---

## Google Calendar Setup

### 1. Create OAuth2 Credentials

1. Go to [console.cloud.google.com](https://console.cloud.google.com)
2. Create a project (or select existing)
3. Enable **Google Calendar API** — APIs & Services → Library → search "Google Calendar API" → Enable
4. Go to **APIs & Services → Credentials → Create Credentials → OAuth 2.0 Client ID**
5. Application type: **Web application**
6. Add Authorized redirect URI: `http://localhost:3000/auth/google/callback`
7. Copy **Client ID** and **Client Secret** into `.env`

### 2. Configure OAuth Consent Screen

1. **APIs & Services → OAuth consent screen**
2. User Type: **External**
3. Fill in app name and support email
4. Add scope: `https://www.googleapis.com/auth/calendar.events`
5. Under **Test users** → add your Google account email

### 3. Get Refresh Token

Start the server:

```bash
npm run start:dev
```

Open in browser:

```
http://localhost:3000/auth/google
```

- Approve the Google consent screen
- Page displays your `GOOGLE_REFRESH_TOKEN` — copy it into `.env`
- Restart the server

> **Note:** If no refresh token appears, revoke app access at [myaccount.google.com/permissions](https://myaccount.google.com/permissions) and try again. Google only returns a refresh token on first consent.

---

## Slack App Setup

### 1. Create the App

1. Go to [api.slack.com/apps](https://api.slack.com/apps) → **Create New App → From scratch**
2. Name it (e.g. `Meeting Agent`) and select your workspace

### 2. Enable Socket Mode

1. Left sidebar → **Socket Mode** → toggle **Enable** ON
2. **Generate** an App-Level Token with scope `connections:write`
3. Copy the `xapp-...` token → paste as `SLACK_APP_TOKEN` in `.env`

### 3. Add Bot Token Scopes

Left sidebar → **OAuth & Permissions → Scopes → Bot Token Scopes** → add:

| Scope | Purpose |
|---|---|
| `app_mentions:read` | Receive @mentions |
| `chat:write` | Send messages |
| `users:read` | Look up workspace users |
| `users:read.email` | Resolve user emails |

### 4. Create Slash Command

Left sidebar → **Slash Commands → Create New Command**:

| Field | Value |
|---|---|
| Command | `/meeting` |
| Request URL | `https://placeholder.com` *(ignored in Socket Mode)* |
| Short description | `Schedule a Google Meet` |
| Usage hint | `sync tomorrow 3pm @alice @bob` |

Save.

### 5. Subscribe to Events

Left sidebar → **Event Subscriptions** → Enable → under **Subscribe to bot events** → add `app_mention` → Save.

### 6. Install to Workspace

Left sidebar → **OAuth & Permissions → Install to Workspace → Allow**

Copy the `xoxb-...` **Bot User OAuth Token** → paste as `SLACK_BOT_TOKEN` in `.env`

---

## Running

```bash
# development
npm run start:dev

# production
npm run build
npm run start
```

Server starts at `http://localhost:3000`  
Swagger docs at `http://localhost:3000/docs`

Expected terminal output:
```
Server: http://localhost:3000
Docs:   http://localhost:3000/docs
Slack bot connected via Socket Mode
/meeting slash command handler registered
```

---

## Usage

### REST API

**POST** `/v1/meetings/schedule`

```json
{
  "message": "Schedule a team sync tomorrow at 3pm with alice@example.com and bob@example.com",
  "timezone": "Asia/Karachi"
}
```

`timezone` is optional — defaults to `Asia/Karachi`. Accepts any IANA timezone name.

**Response:**

```json
{
  "finalOutput": "Meeting scheduled! Google Meet: https://meet.google.com/xxx-xxxx-xxx",
  "agentName": "Meeting Scheduler"
}
```

### Slack

**Slash command** (works in any channel or DM):

```
/meeting team sync tomorrow at 3pm @alice @bob
```

**@mention the bot** (bot must be in the channel):

```
@MeetingAgent schedule a sync today at 5pm @alice @bob
```

The bot replies in-channel with the Meet link. All mentioned users receive Google Calendar invitations.

> **Tip:** For reliable user lookup, select teammates from Slack's autocomplete dropdown (type `@` and pick from the list) rather than typing the name manually.

---

## Project Structure

```
src/
├── app.module.ts
├── main.ts
├── config/
│   ├── app.config.ts          # Namespaced config (google, openai, slack, app)
│   ├── config.module.ts
│   └── env.validation.ts      # Startup env validation
├── auth/
│   ├── auth.controller.ts     # GET /auth/google  →  OAuth flow
│   └── auth.service.ts
├── calendar/
│   └── calendar.service.ts    # Google Calendar API wrapper
├── meeting/
│   ├── agents/
│   │   └── meeting.agent.ts   # OpenAI Agent (factory provider)
│   ├── tools/
│   │   └── calendar.tool.ts   # Agent tool → CalendarService
│   ├── dto/
│   ├── meeting.controller.ts  # POST /v1/meetings/schedule
│   └── meeting.service.ts
└── slack/
    ├── slack.service.ts       # Bolt app, user lookup
    └── slack.listener.ts      # /meeting command + @mention handler
```

---

## Tech Stack

| Layer | Technology |
|---|---|
| Framework | NestJS |
| AI Agent | OpenAI Agents SDK (`gpt-4.1`) |
| Calendar | Google Calendar API v3 |
| Slack | Slack Bolt (Socket Mode) |
| Validation | class-validator + class-transformer |
| API Docs | Swagger / OpenAPI |
