# Deployment guide (beginner, step by step)

This guide deploys ScamShield LK for the first time:

- **Supabase**: database, sign-in, private storage
- **Railway**: FastAPI backend
- **Vercel**: Next.js website

Do the parts in order; later parts need values from earlier ones. Plan for about 1–2 hours.

The short operator checklist is in [OPERATIONS_RUNBOOK.md](OPERATIONS_RUNBOOK.md#vercel-and-railway-setup). This guide explains the same steps in more detail.

---

## Part 0: Before you start

### Accounts

| Service | What it hosts | Sign up with |
|---|---|---|
| Supabase (supabase.com) | Database, sign-in, private file storage | GitHub |
| Railway (railway.com) | FastAPI backend | GitHub |
| Vercel (vercel.com) | Website | GitHub |
| Email service (for example Resend or Brevo) | Sign-up and password-reset emails | Email |

### Cost

Check each pricing page before signing up.

- **Vercel:** the Hobby plan is free for personal, non-commercial use.
- **Supabase:** the free plan is enough to start. Free projects pause after about a week without use and have no automatic backups.
- **Railway:** gives trial credit, then needs a paid plan.

### Private notes file

Keep a private notes file on your computer and never commit it. Fill it in as you go:

```
SUPABASE_PROJECT_REF   =
SUPABASE_URL           =
SUPABASE_PUBLISHABLE   =   (safe for the browser)
SUPABASE_SECRET        =   (service role, backend ONLY)
SUPABASE_DB_PASSWORD   =
RAILWAY_API_URL        =   e.g. https://xxxx.up.railway.app
VERCEL_SITE_URL        =   e.g. https://scamshield-lk.vercel.app
```

> ⚠️ **Golden rule:** the Supabase **secret / service-role key** goes **only** into Railway. Never put it in Vercel, in any `NEXT_PUBLIC_` variable, in chat, or in Git.

Run commands from a clean checkout of the latest `main`.

---

## Part 1: Supabase (database and sign-in)

### 1.1 Create the project

1. In Supabase, click **New project** and name it, for example `scamshield-lk-prod`.
2. **Database password:** click **Generate** and copy it to your notes.
3. **Region:** choose Southeast Asia (Singapore), the closest region to Sri Lanka.
4. Click **Create** and wait about 2 minutes.

### 1.2 Copy your keys

In **Project Settings → General**, copy the **Project ID / Reference ID**. This is `SUPABASE_PROJECT_REF`.

In **Project Settings → API / API Keys**, copy:

- **Project URL** (`https://<ref>.supabase.co`) → `SUPABASE_URL`
- **publishable** (or "anon") key → `SUPABASE_PUBLISHABLE`
- **secret** (or "service_role") key → `SUPABASE_SECRET`

### 1.3 Create the database tables (migrations)

```powershell
npx supabase login
npx supabase link --project-ref <SUPABASE_PROJECT_REF>
npx supabase db push --dry-run
npx supabase db push
```

- `npx supabase login` opens the browser so you can approve the CLI.
- `npx supabase link` asks for the database password from your notes.
- `npx supabase db push --dry-run` only lists what would change. Check that it shows no errors.
- `npx supabase db push` applies the changes for real.

✅ **Check:** **Table Editor** lists tables such as `reports`, `profiles` and `scamshield_moderators`.

> ❌ **Never** run `supabase db reset` against this project, load `seed.sql`, or run `npm run local:env` against it. They are only for the local stack.
>
> `supabase link` creates `supabase/.temp/`. Don't commit that folder.

### 1.4 Sign-in settings (Authentication)

1. **Sign In / Providers → Email:**
   - keep **Email** enabled
   - turn **Confirm email** ON
   - turn **Secure password change** ON
2. **Password settings:**
   - set the minimum length to **8**
   - require **letters and digits**
   - turn on **leaked password protection** if your plan has it
3. **SMTP settings:** the built-in sender is limited and may only deliver to your team's own addresses.
   1. Create an account with an email service such as Resend or Brevo.
   2. Verify a sending domain or address there.
   3. In Supabase, turn **custom SMTP** on.
   4. Enter the host, port, username, password and sender address from the email service.
4. **URL Configuration:** you will fill this in during Part 4.
5. **Email Templates:** in each template below, replace the `{{ .ConfirmationURL }}` link with the line shown.
   - **Confirm signup:**
     ```
     {{ .SiteURL }}/auth/confirm?token_hash={{ .TokenHash }}&type=email
     ```
   - **Reset password:**
     ```
     {{ .SiteURL }}/auth/confirm?token_hash={{ .TokenHash }}&type=recovery
     ```

---

## Part 2: Railway (backend API)

### 2.1 Create the service

1. In Railway, choose **New Project → Deploy from GitHub repo**.
2. Allow access to the repository and select it.
3. In the service's **Settings**:
   - **Root Directory:** `/backend`
   - **Config file path:** `/backend/railway.json`, if Railway does not detect it on its own. This file sets the Dockerfile build and the `/api/v1/health` health check.
4. Check that Railway now says it is building with the **Dockerfile**.

### 2.2 Variables

Open the service's **Variables** tab and add:

| Name | Value |
|---|---|
| `SUPABASE_URL` | from your notes |
| `SUPABASE_PUBLISHABLE_KEY` | from your notes |
| `SUPABASE_SERVICE_ROLE_KEY` | the **secret** key |
| `SCAMSHIELD_CORS_ORIGINS` | `https://placeholder.vercel.app` for now; replaced in Part 4 |
| `SCAMSHIELD_RADAR_INTAKE_ENABLED` | `false` |
| `SCAMSHIELD_LLM_ENABLED` | `false` |
| `SCAMSHIELD_ASSISTANT_ENABLED` | `false` |
| `SCAMSHIELD_OCR_ENABLED` | `false` |

- **`SCAMSHIELD_CORS_ORIGINS` format:** any of these work:
  - one URL: `https://your-site.vercel.app`
  - comma-separated URLs
  - a JSON list: `["https://your-site.vercel.app"]`

  Type plain straight quotes. Never use `*`.
- **`SCAMSHIELD_ENV=production`:** already built into the image, so you don't need to add it.
- **`FORWARDED_ALLOW_IPS`:** leave it unset. See the runbook for why.

### 2.3 Deploy and get the address

1. Wait for the deployment to show **Active / Success**.
2. Open **Settings → Networking → Generate Domain**.
3. If it asks for a port, find the line `Uvicorn running on http://0.0.0.0:XXXX` in **Deploy Logs** and use that number.
4. Copy the domain into your notes as `RAILWAY_API_URL`.

✅ **Check in a browser:**

- `https://<RAILWAY_API_URL>/api/v1/health` returns `{"status":"ok","service":"scamshield-api"}`.
- `https://<RAILWAY_API_URL>/api/docs` returns **404**. That's expected: production hides the API docs.

---

## Part 3: Vercel (website)

### 3.1 Import

1. In Vercel, choose **Add New → Project** and import the repository.
2. **Framework:** Next.js. Vercel detects it automatically.
3. **Root Directory:** leave it at the repository root (`./`).

### 3.2 Environment variables (Production only)

| Name | Value |
|---|---|
| `NEXT_PUBLIC_API_BASE_URL` | `https://<RAILWAY_API_URL>`, with no trailing `/` |
| `NEXT_PUBLIC_SUPABASE_URL` | from your notes |
| `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` | the **publishable** key |
| `SITE_URL` | set it in Part 4 |

Set these for Production only, so preview deployments never touch real data. Without the values, previews show "unavailable" messages instead.

### 3.3 Deploy

1. Click **Deploy** and wait 2–4 minutes.
2. Copy the site address into your notes as `VERCEL_SITE_URL`.
3. Open **Settings → Functions → Region** and choose **Singapore (sin1)**.
4. Open **Settings → Git** and check that the production branch is `main`.

---

## Part 4: Connect the three services

1. **Railway → Variables:**
   - set `SCAMSHIELD_CORS_ORIGINS` to `https://<VERCEL_SITE_URL>`
   - the address must match exactly: `https`, and the same host
   - Railway redeploys automatically
2. **Vercel → Settings → Environment Variables:**
   - set `SITE_URL=https://<VERCEL_SITE_URL>` for Production
   - then go to **Deployments → ⋯ → Redeploy**; new values apply only after a redeploy
3. **Supabase → Authentication → URL Configuration:**
   - **Site URL:** `https://<VERCEL_SITE_URL>`
   - **Redirect URLs:** add `https://<VERCEL_SITE_URL>/auth/confirm`

---

## Part 5: Test the live site

Use made-up messages only.

- [ ] **Home page:** it loads, and English, Sinhala and Tamil all switch correctly.
- [ ] **Message check:** "Your account has been frozen. Chat with our officer on Telegram." comes back **High risk**.
- [ ] **Link check:** `http://bit.ly/test` is flagged as a shortened link.
- [ ] **Screenshot tab:** hidden, because OCR is off.
- [ ] **AI options:** hidden, because AI is off.
- [ ] **Academy:** a lesson and its quiz work.
- [ ] **ScamRadar:** the page loads, and "Report a pattern" says intake is closed.
- [ ] **Assistant:** the urgent check works for "I already shared my OTP".
- [ ] **Sign up:** the confirmation email arrives, the link opens the site, and you can sign in.
- [ ] **Forgot password:** the email arrives and the reset works.

If the browser console (F12) shows a **CORS** error, `SCAMSHIELD_CORS_ORIGINS` doesn't match the site address.

---

## Part 6: Make yourself moderator and source reviewer

1. Sign up on the live site and confirm your email.
2. In Supabase, open **SQL Editor** and run:

   ```sql
   select id, email from auth.users where email = 'YOUR-EMAIL-HERE';
   ```

3. Copy the `id` from the result, then run:

   ```sql
   insert into public.scamshield_moderators (user_id) values ('PASTE-ID');
   insert into public.assistant_source_reviewers (user_id) values ('PASTE-ID');
   ```

4. Sign out and sign back in. `/moderation` and `/assistant/review` should now open.

---

## Part 7: Turning features on later

| Feature | Turn on when | How |
|---|---|---|
| AI explanation and second opinion | You accept that a redacted copy is sent to the AI provider, and the privacy policy names it | In Railway, add the AI provider key as `GROQ_API_KEY`, then set `SCAMSHIELD_LLM_ENABLED=true` |
| Community reports | Backups and the daily retention job are set up | 1. Set a random 32+ character `SCAMSHIELD_RETENTION_JOB_TOKEN`.<br>2. Schedule the retention call (runbook step 4).<br>3. Set `SCAMSHIELD_RADAR_INTAKE_ENABLED=true`. |
| Assistant answers | Official sources have been reviewed and approved | `SCAMSHIELD_ASSISTANT_ENABLED=true` |
| Screenshots | Sinhala and Tamil OCR quality has been checked | Build with `WITH_OCR=true`, then set `SCAMSHIELD_OCR_ENABLED=true` |
| Custom domain | Optional | 1. Add the domain in Vercel → Domains.<br>2. Update `SITE_URL`, Railway CORS and the Supabase URLs. |

---

## Troubleshooting

| Symptom | Likely cause and fix |
|---|---|
| Railway 502 and `error parsing value for field "cors_origins"` in Deploy Logs | `SCAMSHIELD_CORS_ORIGINS` is empty or has broken JSON. Set it to a plain `https://…` URL. Images older than the CORS parsing fix need the JSON list `["https://…"]`. |
| Site says "analysis unavailable" | `NEXT_PUBLIC_API_BASE_URL` is wrong, or Vercel wasn't redeployed after you changed it. |
| CORS error in the browser console | The Railway `SCAMSHIELD_CORS_ORIGINS` value doesn't match the site address exactly. |
| Railway build fails | Root Directory isn't `/backend`. Check **Build Logs**. |
| Railway shows "unhealthy" | Check **Deploy Logs** for the port, and use that port in Networking. |
| No confirmation email | Custom SMTP isn't set up, or the sender isn't verified. Also check spam. |
| Email link says invalid or expired | The Supabase Site URL or redirect URL doesn't match, or the email templates weren't edited. |
| Many "service unavailable" messages | Migrations weren't pushed (redo step 1.3), or the Supabase keys in Railway are wrong. |

## Deploying updates

Merge a pull request into `main`:

- **Vercel** redeploys the website automatically.
- **Railway** redeploys the API, as long as auto-deploy is on.

If a pull request adds files under `supabase/migrations/`, run `npx supabase db push` **before** merging it.
