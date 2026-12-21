# First run without sending email

Use this walkthrough to check an installation with no inbox, contacts or outgoing mail. The recording shows a disposable local account and a sample setup code. Always use your own unique secrets.

[Watch the 19-second walkthrough (MP4)](https://github.com/rhfardin/freesender/releases/download/v1.0.0/FreeSender-first-run.mp4) · [Report setup feedback](https://github.com/rhfardin/freesender/issues/new?template=installation.yml)

## Preview the rules first

[Open the interactive demo](https://freesender.site/demo/). Choose **Missing opt-out line** and add a new line with `Reply "stop" and I won't email again`. The block should clear. You can also test how first-name fallbacks work and how the reply rules treat quoted text. Use invented data. The demo does not create an account, write to a database or send email.

## Choose an installation

For a hosted instance, follow the [Cloudflare instructions](../README.md#install-the-easy-way-no-terminal), then continue at [Create the owner account](#create-the-owner-account). For a local trial, follow the steps below.

## Run locally

Use Node.js 24 or 26 and pnpm 10.18.0. Run these commands in a new folder. Skip the first two lines if you have already cloned your fork.

```sh
git clone https://github.com/rhfardin/freesender.git
cd freesender
pnpm install --frozen-lockfile
cp -n .dev.vars.example .dev.vars
```

Open `.dev.vars` in a text editor. Fill the three empty values with **different** random strings. You can run `openssl rand -base64 32` separately for each value. Keep the file private.

| Variable | Purpose |
| --- | --- |
| `BETTER_AUTH_SECRET` | Signs sessions and tracking links. |
| `CREDENTIALS_KEY` | Encrypts inbox credentials. Use 32 random bytes encoded as base64. Keep a backup. |
| `SETUP_CODE` | Protects the first signup. Use it once in the setup screen. |

```sh
pnpm db:migrate
pnpm dev
```

Open [localhost:8795](http://localhost:8795). The local database is separate from a hosted installation. Leave the terminal running until you finish.

## Create the owner account

Enter your setup code, a name, an email and a password of at least 12 characters. Use a separate password from the setup code. Select **Create account**. Signup closes after the first account is created.

![Owner setup with the four empty fields](images/setup.png)

## Check the dashboard

A new installation opens **Overview** with zero sends. The reminder about a postal address is expected. You can explore drafts without filling it in.

![Overview on a fresh installation with no connected inboxes](images/overview.png)

## Make a draft and stop

Open **Campaigns**, type **First draft** into **New campaign name**, and select **Create**. Open **Review**. Confirm the status is **Draft**, the **Sent** counter is zero and the approval queue is empty. Reload to check that the draft was saved.

Leave the campaign in draft. No contacts or inboxes are needed. For a local trial, press Ctrl+C in the terminal when you finish.

![Draft campaign with zero sends and an empty approval queue](images/review.png)

## Troubleshooting

| Symptom | Next step |
| --- | --- |
| Local server says port 8795 is busy | Stop the other local instance or run `pnpm build` followed by `pnpm exec wrangler dev --port 8796`. Open the address Wrangler prints. |
| Setup code is missing or wrong | Check the value on the same installation. Restart local Wrangler after editing `.dev.vars`. A hosted instance uses its own Worker secrets. |
| The login screen appears instead of setup | An owner already exists in that database. Use the original owner account and confirm the hostname. |
| Local database reports missing tables | From the project root run `pnpm db:migrate` and restart `pnpm dev`. For hosted deployments, verify the target Worker and database before following the remote migration step in the README. |
| Sign-in reports an untrusted origin | Open the configured `APP_URL` exactly, including its scheme and port. Check the custom domain configuration if you use one. |
| The dashboard requests a postal address | Add it under **Settings** before starting a real campaign. This reminder does not block the draft walkthrough. |

If the issue persists, [share the last step that worked](https://github.com/rhfardin/freesender/issues/new?template=installation.yml). Redact private URLs, identifiers, credentials and all contact or message data.

## Check reply handling without a mailbox

Run `pnpm exec vitest run test/replies.test.ts` after installation. These synthetic replies run locally. A request such as “Yes, I saw this. Please don’t email me again” must resolve to `do_not_contact`. A quoted opt-out from a previous message must stay out of that decision.

To report a missed opt-out, replace names, addresses and domains with fictional examples. Keep the original punctuation, line breaks and quote markers. Include your expected category and the actual result.
