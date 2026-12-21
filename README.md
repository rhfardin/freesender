# FreeSender

[![Checks](https://github.com/rhfardin/freesender/actions/workflows/checks.yml/badge.svg)](https://github.com/rhfardin/freesender/actions/workflows/checks.yml) · [Latest release](https://github.com/rhfardin/freesender/releases/latest) · [MIT license](LICENSE)

FreeSender is a self-hosted email campaign manager for Cloudflare Workers. Review a batch before it goes out, follow replies across inboxes and stop follow-ups when a recipient opts out. You control your deployment and choose your own mail provider.

**[Try FreeSender in your browser](https://freesender.site/demo/)** · [First-run guide](docs/first-run.md) · [Watch setup (19s)](https://github.com/rhfardin/freesender/releases/download/v1.0.0/FreeSender-first-run.mp4) · [Contribute](CONTRIBUTING.md)

### Try it without an inbox

Choose **Missing merge tag** to see why a draft gets blocked. Replace `{{topic}}` with `{{topic|workshop}}` to fix it. In **Reply handling**, compare an opt-out with a reply that quotes an old footer. The demo runs the project's own text rules in your browser. It uses sample data and sends no email.

| Goal | Where to start |
| --- | --- |
| Test the rules offline | [Build one HTML file](CONTRIBUTING.md#run-the-demo-offline) |
| Explore the full dashboard | [Create a local draft](docs/first-run.md#run-locally) |
| Host your own instance | [Prepare keys and deploy](#install-the-easy-way-no-terminal) |
| Report a setup problem | [Installation feedback](https://github.com/rhfardin/freesender/issues/new?template=installation.yml) |

![FreeSender dashboard on a fresh installation](docs/images/overview.png)

## What it does

- **Many inboxes, one campaign.** Sends rotate across your inboxes, and each inbox has its own daily cap, gaps between emails and ramp-up.
- **Threaded follow-ups.** Follow-ups go out as replies in the same thread, after the number of days you choose.
- **Approval before every wave.** Nothing is sent until you approve it. Or switch a campaign to "approve once" and let it run.
- **Spreadsheet upload.** CSV or XLSX. Every column becomes a merge tag (`{{company}}`, `{{site_link}}`, anything). Spintax `{hi|hey}` and fallbacks `{{first_name|there}}` work.
- **Replies handled for you.** A reply stops that lead (and their colleagues in the same campaign). "Stop" and bounces add the address to the do-not-contact list. Out-of-office replies pause the lead instead of stopping them.
- **A replies inbox.** One conversation per person, with saved replies, snooze, stars and notes. You answer from the same inbox the email came from.
- **Bounce protection.** Addresses are checked before sending: syntax, typo domains, throwaway domains, MX records, parked or expired domains, and the business's own website. An optional "hello" email from a spare inbox catches dead addresses before the real email goes out.
- **Deliverability tools.** SPF, DKIM and DMARC checks, and an inbox only switches on when its DNS passes. Campaigns and inboxes pause themselves if bounces or complaints climb. Also warm-up between your own inboxes, placement tests and blocklist lookups.
- **Tracking.** Click tracking, an optional open pixel, a one-click unsubscribe header and reports by day, inbox and campaign.
- **Works on a phone.** The dashboard has a real phone layout.
- **Extras.** A/B tests that pick a winner automatically, follow-up paths between campaigns, API keys, signed webhooks, Telegram alerts, nightly backups and optional AI reply sorting.

### Inbox types

| Inbox | Status |
|---|---|
| Google Workspace or Gmail, with an app password (SMTP + IMAP) | Used every day |
| Any other SMTP + IMAP mailbox | Built and tested |
| SMTP2GO (API key) | Built and tested |
| Gmail or Microsoft 365 sign-in (OAuth; needs your own client id) | Built and tested, less used |

## What you need

- A Cloudflare account. The free plan is enough to try it. FreeSender runs a small job every minute, so for daily sending across several inboxes, Workers Paid ($5 a month) gives you plenty of headroom.
- One or more inboxes to send from, on domains whose SPF, DKIM and DMARC you can set.

## Install: the easy way (no terminal)

1. **Make three secret values.** Open [freesender.site/#keys](https://freesender.site/#keys) and press "Make keys". The keys are made in your browser and sent nowhere. Save them somewhere safe; you need `CREDENTIALS_KEY` again only if you ever move the app.
2. **Press the button** below. Cloudflare copies this project into your GitHub account, creates the database, storage and inbox timers, and asks for the three values from step 1.
3. **Create your account.** Open the address Cloudflare gives you (it looks like `https://freesender.yourname.workers.dev`), enter the `SETUP_CODE` and pick your email and password. This works once; after that, sign-up is closed for good.

[![Deploy to Cloudflare](https://deploy.workers.cloudflare.com/button)](https://deploy.workers.cloudflare.com/?url=https://github.com/rhfardin/freesender)

## Install: with a terminal

Use Node.js 24 or 26 and pnpm 10.18.0. Check that Wrangler is signed into the intended account before deploying.

```bash
git clone https://github.com/rhfardin/freesender.git
cd freesender
pnpm install --frozen-lockfile
pnpm exec wrangler login
pnpm exec wrangler whoami
```

For a new installation, copy `.dev.vars.example` to `.dev.vars` and [fill the three required values](docs/first-run.md#run-locally) with fresh production secrets. Keep this file private. Only include values intended for this deployment. The following command uploads all secrets in that file with the Worker. Preserve existing keys when updating a deployment.

```bash
pnpm build && pnpm exec wrangler deploy --secrets-file .dev.vars
```

Once deployment succeeds, check the database name and account, then apply the database migrations.

```bash
pnpm db:migrate:remote
```

Open the Worker URL and [create the owner account](docs/first-run.md#create-the-owner-account).

**Your own domain:** add `"routes": [{ "pattern": "app.yourdomain.com", "custom_domain": true }]` to `wrangler.jsonc` (the domain must be on Cloudflare) and deploy again. If the app keeps its workers.dev address too, also set `"vars": { "APP_URL": "https://app.yourdomain.com" }`, so sign-in is accepted only on your own domain.

## First campaign

For a no-send trial, [stop at the draft review screen](docs/first-run.md#make-a-draft-and-stop). Before starting a real campaign, add your postal address under **Settings**.

1. **Inboxes → Add inbox.** For Google Workspace or Gmail, turn on 2-Step Verification and make an app password in your Google account, then pick "Google Workspace or Gmail (app password)". Got many inboxes? "Upload Google inboxes" reads a sheet of addresses and app passwords.
2. **Check DNS.** Press "Check DNS" on the inbox. It switches on only when SPF, DKIM and DMARC pass.
3. **Leads → Upload leads.** Drop a CSV or XLSX and match the columns. Addresses are checked in the background.
4. **Campaigns → New campaign.** Write Email 1 and the follow-ups, pick inboxes, days and hours, and add the leads.
5. **Review and approve.** Read the emails waiting for you and approve them. They go out inside each lead's own time zone window.

Replies from SMTP + IMAP, Gmail and Microsoft inboxes are fetched about every two minutes and can be forwarded to your own address. For domains on Cloudflare, you can also route mail straight to the Worker with Email Routing.

## Optional settings

Put these in `.dev.vars` locally, or set them with `pnpm exec wrangler secret put NAME`:

| Secret | What it turns on |
|---|---|
| `SMTP2GO_WEBHOOK_SECRET` | Bounce and complaint handling for SMTP2GO inboxes |
| `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET` | "Sign in with Google" inboxes |
| `MS_CLIENT_ID`, `MS_CLIENT_SECRET` | "Sign in with Microsoft" inboxes |
| `ANTHROPIC_API_KEY` | AI reply sorting and reply drafts |
| `TELEGRAM_BOT_TOKEN` | Telegram alerts (put your chat id in Settings) |
| `SATELLITE_SECRET` | Domains in another Cloudflare account (see `satellite/README.md`) |

## Safety rules built in

- Nothing is sent without your approval of that wave (or your "approve once" choice for that campaign).
- An email whose result is unknown is never re-sent automatically, so nobody gets it twice.
- An address on the do-not-contact list is never emailed.
- Inbox passwords and API keys are stored encrypted and are never sent back to the browser.

## Use it responsibly

Only email people you have a real reason to contact, say who you are, and honour every opt-out. FreeSender adds an opt-out line and a one-click unsubscribe header, but following the law where you and your recipients live (CAN-SPAM, GDPR, CASL and others) is your job.

## Develop

Read the [contribution guide](CONTRIBUTING.md) for the local setup, testing and pull request process. For installation problems, see [troubleshooting](docs/first-run.md#troubleshooting).

```bash
cp -n .dev.vars.example .dev.vars   # keep existing local secrets
pnpm install --frozen-lockfile
# Fill in the three required values in .dev.vars before continuing.
pnpm db:migrate                   # local database
pnpm dev                          # http://localhost:8795
pnpm typecheck && pnpm test && pnpm build
```

The stack:

- TypeScript in one Cloudflare Worker: a Hono API, D1 with Drizzle, R2, a Durable Object per inbox for send timing, and a cron trigger.
- The dashboard is React, Vite, Tailwind and TanStack Router and Query.
- Tests run inside workerd with `@cloudflare/vitest-pool-workers`.

Folders:

- `src/core` is platform-free logic.
- `src/worker` is the Worker.
- `src/web` is the dashboard.
- `migrations` is append-only.

## License

MIT. See [LICENSE](LICENSE).
