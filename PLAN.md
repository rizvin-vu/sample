# Master Execution Plan: Multi-Tenant WaaS & E-Commerce SaaS

> **How to use this file in Cursor:**

> 1. Save this file as `PLAN.md` and the accompanying rules file as `.cursorrules` in your project root.

> 1. Open Cursor Composer `Cmd+I` / `Ctrl+I` in **Agent** mode).

> 1. Execute **one Phase/Task at a time** by referencing `@PLAN.md` (e.g., *"Implement Phase 1, Task 1.1 from @[PLAN.md](http://PLAN.md)"*).

> 1. Verify each milestone passes `npm run build` and `npx tsc --noEmit` before moving to the next task.

---

## 0. Non-Negotiable Architecture & Stack Constraints

- **Framework:** Next.js 16+ (App Router), React 19+, TypeScript `strict: true`).
- **Styling:** Tailwind CSS v4+ using CSS Custom Properties `--primary`, `--secondary`, `--background`, `--surface`, `--text`, `--font-heading`, `--font-body`).
- **Animations:** `motion` `import { motion, AnimatePresence } from "motion/react"`). **NEVER** import `framer-motion`.
- **Database & ORM:** PostgreSQL + Drizzle ORM `drizzle-orm`, `drizzle-kit`). All monetary values are stored as integers `price_paise` / cents).
- **Caching & Rate Limiting:** Upstash Redis `@upstash/redis`).
- **Logging:** `pino` structured JSON logger with `request_id`, `site_id`, and `user_id`.
- **Multi-Tenancy:** Single codebase serving `app.<domain>` (Dashboard), `<domain>` (Marketing), and `*.<domain>` / custom domains (Storefronts via `src/middleware.ts`).
- **Strict Tenant Isolation:** Every DB read/write for `sites`, `site_versions`, `products`, `orders`, and `domains` MUST filter by `site_id` and verify ownership.

---



## Phase 1: Foundation, Multi-Tenancy, Database & Versioning



### Task 1.1: Project Scaffold & Core Dependencies

- Initialize Next.js 16 App Router with TypeScript and Tailwind CSS v4.
- Install core dependencies:
  - `drizzle-orm postgres dotenv` & `-D drizzle-kit`
  - `motion lucide-react clsx tailwind-merge zod`
  - `@upstash/redis pino pino-pretty`
- Create folder structure:
  ```text

  src/

    app/

      (marketing)/page.tsx

      (dashboard)/dashboard/...

      _sites/[siteId]/[[...slug]]/page.tsx

      api/...

    components/

      blocks/          # Modular animated template sections

      studio/          # Split-screen live editor UI

      storefront/      # Cart drawer, WhatsApp checkout modal

    db/

      index.ts

      schema.ts

      seed.ts

    lib/

      logger.ts        # Pino logger instance

      redis.ts         # Upstash Redis client & tenant resolver

      palettes.ts      # 12 curated color palettes

      tier-guard.ts    # Subscription plan limit enforcer

      audit.ts         # Immutable audit_logs writer

    middleware.ts

  ```



### Task 1.2: Drizzle Database Schema & Migrations `src/db/schema.ts`)

- Implement PostgreSQL enums:
  - `plan_tier`: `'STATIC' | 'ECOM_BASIC' | 'ECOM_PLUS' | 'ECOM_PRO'`
  - `sub_status`: `'ACTIVE' | 'PAST_DUE' | 'CANCELED'`
  - `site_type`: `'STATIC' | 'ECOMMERCE'`
  - `animation_preset`: `'SUBTLE' | 'BOUNCY' | 'CINEMATIC' | 'NONE'`
  - `domain_type`: `'SUBDOMAIN' | 'CUSTOM'`
  - `ssl_status`: `'PENDING' | 'ACTIVE' | 'FAILED'`
  - `checkout_mode`: `'WHATSAPP' | 'GATEWAY'`
  - `payment_status`: `'WA_INITIATED' | 'PENDING' | 'PAID' | 'FAILED' | 'REFUNDED'`
  - `fulfillment_status`: `'NEW' | 'PROCESSING' | 'SHIPPED' | 'DELIVERED' | 'CANCELED'`
- Implement tables with proper foreign keys and indexes:
  - `users` `id`, `email`, `passwordHash`, `fullName`, `whatsappNumber`, `createdAt`)
  - `subscriptions` `id`, `userId`, `planTier`, `status`, `providerSubId`, `currentPeriodEnd`)
  - `templates` `id`, `slug`, `name`, `category`, `animationPreset`, `defaultSchema` JSONB, `version`)
  - `sites` `id`, `ownerId`, `name`, `siteType`, `publishedVersionId`, `merchantPaymentConfig` JSONB, `createdAt`)
  - `siteVersions` `id`, `siteId`, `templateId`, `versionNumber`, `paletteConfig` JSONB, `sectionsSchema` JSONB, `isPublished`, `createdBy`, `createdAt`) — add unique index on `(siteId, versionNumber)`.
  - `domains` `id`, `siteId`, `hostname`, `domainType`, `sslStatus`, `cfCustomHostnameId`)
  - `products` `id`, `siteId`, `title`, `slug`, `description`, `pricePaise`, `compareAtPricePaise`, `images` JSONB, `variants` JSONB, `stockCount`, `isActive`, `sortOrder`, `deletedAt`)
  - `orders` & `orderItems`
  - `auditLogs` `id` bigserial, `siteId`, `actorId`, `action`, `entityType`, `entityId`, `previousState` JSONB, `newState` JSONB, `createdAt`)



### Task 1.3: Multi-Tenant Edge Middleware `src/middleware.ts`)

- Extract `hostname` from `req.headers.get('host')` (strip port in dev, e.g., `demo.localhost:3000` -> `demo`).
- Route `app.*` to `(dashboard)` and root domain to `(marketing)`.
- For all other hostnames:
  - Resolve `hostname -> { siteId, publishedVersionId, planTier }` via Redis cache `tenant:host:${hostname}`), falling back to PostgreSQL `domains` table and caching for 3600s.
  - Rewrite request internally to `/_sites/${siteId}${pathname}`.



### Task 1.4: Audit Logger & Immutable Site Versioning Service

- Build `src/lib/audit.ts`: helper `recordAuditLog({ siteId, actorId, action, entityType, entityId, previousState, newState })`.
- Build `src/lib/versioning.ts`:
  - `saveDraftVersion(siteId, payload)`: updates the current unpublished draft row.
  - `publishVersion(siteId, actorId)`: marks current draft `isPublished = true`, updates `sites.publishedVersionId`, creates next draft `versionNumber + 1`, invalidates Next.js cache tag `site-${siteId}`, and logs `SITE.PUBLISHED` in `auditLogs`.
  - `rollbackToVersion(siteId, targetVersionId, actorId)`: clones target version's `paletteConfig` and `sectionsSchema` into a new published version and logs `SITE.ROLLBACK`.

---



## Phase 2: JSON Template Engine, Animations & Live Visual Studio



### Task 2.1: Palette System & Motion Wrapper `src/lib/palettes.ts` & `src/components/blocks/MotionWrapper.tsx`)

- Define 12 curated color & typography palettes (e.g., *Nordic Minimal*, *Midnight Neon*, *Warm Terracotta*, *Matcha Organic*, *Royal Editorial*).
- Build `ThemeStyleInjector`: injects `:root` CSS variables from `paletteConfig` cleanly on server render so switching palettes causes zero layout shift.
- Build `MotionSection`: wraps section blocks using `motion/react` `whileInView`, spring transitions) driven by `animationPreset` `SUBTLE`, `BOUNCY`, `CINEMATIC`, `NONE`).



### Task 2.2: Modular Section Blocks & 10 Templates Seed `src/db/seed.ts`)

- Build 12 reusable, responsive, animated section blocks:
  1. `NAVBAR_CLEAN`
  2. `HERO_SPLIT_SHOWCASE`
  3. `HERO_CENTER_ANIMATED`
  4. `BENTO_FEATURE_GRID`
  5. `SERVICES_CARDS`
  6. `GALLERY_MASONRY`
  7. `TESTIMONIAL_MARQUEE`
  8. `FAQ_ACCORDION`
  9. `CONTACT_INQUIRY_FORM`
  10. `PRODUCT_GRID_INTERACTIVE`
  11. `PRODUCT_FEATURED_DROP`
  12. `FOOTER_MODERN`
- Seed 10 complete templates in `src/db/seed.ts`:
  - **5 Static:** `bento-creator`, `agency-bold`, `local-clinic`, `editorial-minimal`, `link-in-bio-pro`.
  - **5 E-Commerce:** `d2c-drop`, `artisan-bakery`, `boutique-fashion`, `digital-store`, `organic-wellness`.



### Task 2.3: Live Visual Studio `/dashboard/sites/[siteId]/studio`)

- Build a split-screen editor:
  - **Left Sidebar:** Tabs for **Templates** (1-click switch across all 10 templates preserving user business info), **Colors & Fonts** (12 palettes + animation preset selector), **Sections** (toggle visibility, reorder, edit text/images), and **History** (view versions & 1-click rollback).
  - **Top Bar:** Mobile / Desktop viewport switcher, Save status indicator, and **Publish** button.
  - **Right Canvas:** Live interactive preview rendering the exact `<SectionRenderer />` used in production.

---



## Phase 3: E-Commerce Basic (10 Products + WhatsApp Checkout)



### Task 3.1: Subscription Tier Guard `src/lib/tier-guard.ts`)

- Enforce product creation limits inside a database transaction:
  - `STATIC`: `0` products
  - `ECOM_BASIC`: max `10` active products
  - `ECOM_PLUS`: max `20` active products
  - `ECOM_PRO`: `Infinity`
- Return structured error `TIER_LIMIT_REACHED` with upgrade metadata when exceeded.



### Task 3.2: Product Management & Direct Media Uploads

- Build `/dashboard/sites/[siteId]/products` CRUD UI with live product counter badge `e.g., 7 / 10 Products Used`).
- Implement presigned upload endpoint `/api/upload`) for Cloudflare R2 (or S3-compatible local/cloud storage) with file size and MIME type validation `image/webp`, `image/jpeg`, `image/png`).



### Task 3.3: Storefront Cart Drawer & WhatsApp Order Engine

- Build client-side persistent cart store (scoped per `siteId` in `localStorage`) with animated slide-over drawer.
- When `planTier === 'ECOM_BASIC'`:
  - Checkout drawer collects Customer Name, Phone, and Delivery Address.
  - POST `/api/storefront/[siteId]/orders/whatsapp`:
    - Validates product prices from DB (never trust client prices).
    - Inserts `orders` `checkoutMode: 'WHATSAPP'`, `paymentStatus: 'WA_INITIATED'`) + `orderItems`.
    - Returns formatted `https://wa.me/${merchantWhatsapp}?text=${encodeURIComponent(receiptText)}` URL.
  - Redirects shopper to WhatsApp with itemized order receipt.

---



## Phase 4: E-Commerce Plus & Pro (Online Payments, Inventory & Custom Domains)



### Task 4.1: Plus & Pro Catalog Upgrades

- Enable Product Variants `Size`, `Color`) and stock count tracking for `ECOM_PLUS` and `ECOM_PRO`.
- Add Bulk CSV Product Import and Discount Coupon codes for `ECOM_PRO`.



### Task 4.2: Online Payment Gateway Integration (Razorpay / Stripe)

- Build merchant payout onboarding settings `/dashboard/sites/[siteId]/payments`) storing encrypted linked account IDs.
- Build `/api/storefront/[siteId]/checkout/gateway`:
  - Creates order `paymentStatus: 'PENDING'`) and payment gateway order/intent.
  - Implement idempotent webhook `/api/webhooks/payments`: verifies signature, updates `paymentStatus = 'PAID'`, decrements `products.stockCount` inside a transaction, and writes `auditLogs`.



### Task 4.3: Order Fulfillment & Custom Domain Automation

- Build `/dashboard/sites/[siteId]/orders` dashboard with status transitions `NEW -> PROCESSING -> SHIPPED -> DELIVERED`) and printable invoice view.
- Build `/dashboard/sites/[siteId]/domains` integrating Cloudflare Custom Hostnames API for `ECOM_PLUS` / `ECOM_PRO` users with DNS CNAME instructions and live SSL status polling.

---



## Phase 5: AI Website & Storefront Generator



### Task 5.1: Structured AI Generation Endpoint `/api/ai/generate-site`)

- Accept user prompt `businessName`, `businessType`, `description`, `siteType`).
- Call Gemini API with **Structured JSON Output** strictly conforming to your Zod `sectionsSchema` and `paletteConfig` types.
- Auto-select the best matching template from the 10 seeded templates, populate tailored copy, seed starter products (if e-commerce), create `v1` in `siteVersions`, and redirect the user straight into the Live Studio.

