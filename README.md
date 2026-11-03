# TenGear

Online store and T-shirt design studio for TenGear, Kushtia, Bangladesh.

Built with Next.js, TypeScript, Tailwind CSS and Drizzle ORM on libSQL (a local file in development, Turso in production). The plan and brand direction are in [docs/PLAN.md](docs/PLAN.md).

## Run it on your computer

You need Node.js 22.12 or newer.

```bash
npm install
```

```bash
cp .env.example .env
```

Open `.env` and set `SESSION_SECRET`, `ADMIN_EMAIL` and `ADMIN_PASSWORD`. Then:

```bash
npm run setup
```

```bash
npm run dev
```

- Website: http://localhost:3000
- Admin: http://localhost:3000/admin (sign in with the email and password from `.env`)

## Put it online for free

**1. Create the database on [Turso](https://turso.tech).** The free plan is enough to start. Create a database and copy its URL (`libsql://...`) and an auth token.

**2. Fill the database.** Set these for one PowerShell window, so your local `.env` stays as it is, then run setup in that window:

```powershell
$env:DATABASE_URL="libsql://YOUR-DATABASE-URL"; $env:DATABASE_AUTH_TOKEN="YOUR-TOKEN"; $env:ADMIN_EMAIL="YOUR-EMAIL"; $env:ADMIN_PASSWORD="A-STRONG-PASSWORD"
```

```bash
npm run setup
```

**3. Deploy on [Netlify](https://www.netlify.com).** Vercel's free plan is for non-commercial use only, so it doesn't suit a shop; Netlify's free plan allows commercial projects. Push this folder to a private GitHub repository, import it in Netlify, and add these environment variables:

| Name | Value |
| --- | --- |
| `DATABASE_URL` | Your Turso URL |
| `DATABASE_AUTH_TOKEN` | Your Turso token |
| `SESSION_SECRET` | A random string of 32 or more characters |
| `NEXT_PUBLIC_SITE_URL` | Your site's address, such as `https://www.tengear.shop` |
| `SHOW_SAMPLE_CONTENT` | `false` |

**4. Sign in to `/admin`** and work through the "Before you launch" list on the Overview page.

**Free plan limits.** Netlify gives 300 credits a month: 15 per production deploy, 20 per GB of bandwidth, 2 per 10,000 requests, 10 per GB-hour of compute. If they run out, the site is suspended until the next month or until you upgrade. Changes made in the admin use no deploys, so push code only when needed.

## Good to know

- **Payments.** Cash on Delivery works immediately. bKash and Nagad use Send Money: the customer pays your number and enters the transaction ID, and you confirm it in the admin. They appear at checkout once you save a number in Settings. Automatic payment gateways need a merchant account from bKash or Nagad and would be added as a separate step.
- **Uploads** are stored in the database, so no separate storage account is needed. Each file is limited to 4 MB, and the site shrinks larger images before uploading. Every saved studio design also stores preview images. If the database grows close to your Turso limit, move uploads to a storage service.
- **Product images.** Products without photos show a generated shirt image. Upload real photos in Admin > Products when you have them.
- **Starter graphics.** The library comes from `src/data/graphics.json`, built by `scripts/build-graphics.mjs`. You can add your own in Admin > Design library.

## Checks

```bash
npm test
```

```bash
npm run typecheck
```

With the site running against a **test** database (this places real test orders):

```bash
node tests/smoke.mjs http://localhost:3000
```

To erase all data, including orders, and restore the starter catalog on a test database:

```bash
npm run db:seed -- --reset
```
