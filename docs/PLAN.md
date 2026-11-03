# TenGear: structure and development plan

## Brand direction

**Idea: every shirt is a piece of gear, and every shirt has a spec.** Garment-label details (style codes,
spec rows, stitched-tag labels) run through the site.

| Token | Value | Use |
| --- | --- | --- |
| Ink | `#0B1411` (green-black) | Hero, footer, dark panels, text |
| Bone | `#F2F0E9` | Page background |
| Signal | `#FF6A1A` | One orange accent: the sun disc, CTAs, badges. Text on it is Ink. `#B4440B` for small orange text on Bone |
| Bottle | `#0F4A38` | Secondary panels |

The signature image is a shirt in front of a red sun (`#F42A41`). In the design section it sits on flag green (`#006A4E`), like the flag of Bangladesh.

- **Type:** Archivo (variable width: ultra-condensed black for display), DM Mono for spec labels, Hind Siliguri for Bangla.
- **Logo:** the official TenGear mark and wordmark (`public/brand/logo.svg`), always in one colour. Slogan: "Because you're the main character."
- **Motion:** scroll reveals, pointer parallax on the hero, ticker, image swaps on hover. All disabled under `prefers-reduced-motion`.

## Stack

| Concern | Choice | Why |
| --- | --- | --- |
| App | Next.js (App Router), React, TypeScript | Server rendering for SEO, one codebase for shop and admin |
| Styling | Tailwind CSS 4 | Small CSS output |
| Database | libSQL with Drizzle ORM | A local file in development, free Turso in production, same code |
| Uploads | Stored in the database, served by `/api/uploads/[id]` | No third-party storage account; works on serverless hosting with no permanent disk |
| Admin auth | bcrypt password, signed httpOnly cookie, login rate limit | No paid auth service |
| Hosting | Netlify free plan + Turso free plan | ৳0 to start; Netlify's free plan allows commercial use |

## Sitemap

**Shop:** `/` · `/shop` (filter, sort, search) · `/product/[slug]` · `/studio` · `/cart` · `/wishlist` · `/checkout` ·
`/order/[number]` (confirmation) · `/track` · `/about` · `/contact` · `/size-guide` · `/policies`

**Admin:** `/admin/login` · `/admin` (overview + launch checklist) · `/admin/orders` and `/admin/orders/[id]` ·
`/admin/products` and editor · `/admin/categories` · `/admin/options` (styles, colours, sizes, fits, fabrics, print fees) ·
`/admin/graphics` · `/admin/customers` · `/admin/content` (banners, reviews, social tiles) · `/admin/settings`

## Key decisions

1. **Prices are always recalculated on the server** at checkout from the database. The browser's total is only a preview.
2. **The studio is a custom SVG stage** with no canvas library: drag, resize and rotate by pointer and touch. Orders store the
   design as data, plus preview images and transparent print files for production.
3. **Payments:** Cash on Delivery, plus bKash and Nagad as Send Money with a transaction ID that the admin verifies. This
   works today without a merchant account. Automated gateway APIs need merchant credentials and can be added later.
4. **Product images:** products render a generated T-shirt image until real photos are uploaded in the admin.
5. **Sample reviews never reach production by accident.** They are flagged and hidden unless `SHOW_SAMPLE_CONTENT=true`.

## Build order

1. Foundation: schema, seed, pricing rules
2. Design system: brand tokens, logo, T-shirt renderer
3. Storefront: home, catalog, product, cart, wishlist, checkout, confirmation, tracking
4. Studio
5. Admin
6. Testing, then SEO and performance
