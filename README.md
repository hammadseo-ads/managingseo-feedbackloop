# ManagingSEO — Year-End Feedback & Evaluation Portal

A Next.js (App Router) + Tailwind CSS + Neon Postgres web application styled in ManagingSEO's carbon dark theme with `#5ED84B` green accents.

## Features
- **Form 1 (`/anonymous`):** Strictly anonymous culture & operations survey protected by a shared `TEAM_PASSCODE`. No name, email, department, role, IP logging, or exact timestamps (stores calendar date only).
- **Form 2 (`/evaluation`):** Named Year-End Self-Evaluation & Increment Review with role-track prompts (**Team Lead** vs. **Specialist / Junior**). Supports either the shared `TEAM_PASSCODE` or optional individual `EVAL_PASSCODES`.
- **Owner Dashboard (`/admin`):** Password-protected dashboard to view all responses, see average culture score, open/close either form on demand, delete test entries, and export responses to CSV.
- **Auto-Setup Database:** Tables are created automatically on first request once `DATABASE_URL` is connected.

---

## Deploy to Vercel in 5 Minutes

### 1. Push to GitHub
Unzip this folder and push it to a new private GitHub repository:
```bash
git init
git add .
git commit -m "Initial ManagingSEO feedback portal"
git branch -M main
git remote add origin https://github.com/YOUR_USERNAME/managingseo-feedback.git
git push -u origin main
```

### 2. Import into Vercel
1. Go to [vercel.com/new](https://vercel.com/new) and import your `managingseo-feedback` repository.
2. Click **Deploy** (it will build right away).

### 3. Attach Free Neon Postgres Database
1. In your Vercel project dashboard, click the **Storage** tab.
2. Click **Create Database** → select **Neon** (Serverless Postgres, Free tier).
3. Connect it to your project. Vercel will automatically add `DATABASE_URL` to your Environment Variables.

### 4. Add Environment Variables
Go to **Settings → Environment Variables** in Vercel and add:

| Variable | Example Value | Purpose |
| :--- | :--- | :--- |
| `ADMIN_PASSWORD` | `YourStrongOwnerPass2026!` | Password to log into `/admin` |
| `TEAM_PASSCODE` | `MSEO-2026` | Shared passcode to unlock Form 1 (and Form 2 by default) |
| `SESSION_SECRET` | `any-long-random-32-char-string-here` | Signs your admin login cookie securely |
| `EVAL_PASSCODES` *(optional)* | `Suhaib:SUH26,Babar:BAB26,Hamza:HAM26,Bilal:BIL26,Sarmad:SAR26` | Optional individual passcodes for Form 2 (auto-fills employee name). Leave empty to use `TEAM_PASSCODE`. |

### 5. Redeploy
Go to **Deployments** → click the three dots on the latest deployment → **Redeploy** so the new environment variables take effect.

Optional: Connect a custom subdomain like `feedback.managingseo.com` under **Settings → Domains**.
