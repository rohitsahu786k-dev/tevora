# ONESPACE website

Production-oriented website for ONESPACE Technology Furniture. The repository includes the full route architecture, custom interface system, product and market taxonomies, configuration and compatibility frameworks, WordPress integration, search, forms, SEO, media and quality tooling. Public launch still requires approved product content, brand assets, media, legal documents and production integrations; see `docs/LAUNCH-CHECKLIST.md`.

## Stack

Next.js App Router, React, strict TypeScript, Tailwind CSS, shadcn/ui conventions, Motion for React, Lucide React, Zod, React Hook Form, `next/font`, and `next/image`-ready media utilities. ESLint, Prettier, and Vitest provide quality tooling.

## Architecture

```text
src/
  app/                  App Router pages, boundaries and metadata
  components/
    layout/ ui/         shared shell and shadcn-style primitives
    navigation/ forms/ configuration/ search/
    products/ product-families/ accessories/
    spaces/ sectors/ projects/ resources/
  config/brand.ts       global brand and endorsement settings
  content/index.ts      typed local content source
  lib/
    analytics/ cms/ media/ seo/ validation/ constants/
    data.ts             reusable content access
    routes.ts           type-safe route construction
  types/content.ts      domain contracts
  tests/                unit tests
public/brand/           replaceable brand assets
```

Server Components are the default. Client Components are limited to interactive UI, such as the contact form and configuration transition. Dynamic content routes statically enumerate known slugs and use the shared not-found boundary for missing content.

## Install and develop

Requires a maintained Node.js LTS release and npm.

```bash
npm install
cp .env.example .env.local
npm run dev
```

Useful commands:

```bash
npm run lint
npm run typecheck
npm test
npm run format:check
npm run build
npm run start
```

## Environment variables

| Variable                               | Required   | Purpose                                                |
| -------------------------------------- | ---------- | ------------------------------------------------------ |
| `NEXT_PUBLIC_SITE_URL`                 | Production | Canonical metadata base URL                            |
| `NEXT_PUBLIC_ANALYTICS_ID`             | No         | Future analytics provider ID                           |
| `PROJECT_ENQUIRY_DELIVERY_ENABLED`     | Forms      | Enables MongoDB, Cloudinary, and SMTP enquiry delivery |
| `PARTNER_APPLICATION_DELIVERY_ENABLED` | Forms      | Enables persisted partner application delivery         |
| `DATABASE_URL`                         | Forms      | Server-only MongoDB connection string                  |
| `MONGODB_DATABASE`                     | No         | MongoDB database name; defaults to `onespace`          |
| `CLOUDINARY_URL`                       | Forms      | Server-only Cloudinary API connection URL              |
| `NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME`    | Media      | Public Cloudinary cloud name                           |
| `SMTP_USER` / `SMTP_PASSWORD`          | Forms      | Server-only SMTP credentials                           |
| `EMAIL_FROM`                           | No         | Verified sender; defaults to `SMTP_USER`               |
| `INTERNAL_NOTIFICATION_EMAIL`          | Forms      | Recipient for enquiry and application alerts           |

Keep database, Cloudinary API, and SMTP credentials server-only and out of Git.

## Cookie consent

A bottom banner (`src/components/consent/cookie-consent.tsx`) asks visitors to accept all, reject non-essential, or choose categories (strictly necessary, analytics, marketing). The choice is stored in the first-party cookie `onespace_consent` (180 days, `SameSite=Lax`, `Secure` on HTTPS) and can be changed from **Cookie settings** in the footer. Global Privacy Control keeps marketing off. Bump `CONSENT_VERSION` in `src/lib/consent/consent.ts` to ask everyone again.

Load nothing optional before consent. Gate analytics or marketing scripts with the helpers in `src/lib/consent/store.ts`: `hasConsent("analytics")`, or `onConsent("analytics", () => loadScript())`, which also runs when the visitor later opts in. `trackEvent` already drops events without analytics consent. List the `onespace_consent` cookie on the WordPress Cookie Policy page.

## Brand settings

Edit `src/config/brand.ts` for the name, descriptor, brand line, description, logos, symbol, favicon, colours, contact details, social links, legal name, region, language, and SEO defaults. Components consume this configuration instead of repeating brand values.

Replace the provisional assets in `public/brand` with approved masters before launch. The CSS colour, type, spacing, radius and motion tokens live in `src/app/globals.css`.

## Design system

The custom ONESPACE system is documented live at `/design-system`. Its semantic tokens and typography roles live in `src/app/globals.css`; reusable primitives are exported from `src/components/ui/index.ts`.

The system uses Geist and Geist Mono through `next/font`. Prefer semantic surface utilities such as `bg-canvas`, `bg-surface`, `text-graphite`, `text-ink-muted`, `border-line`, and `text-accent` over raw colour values. Product and layout composition should use `Container`, `Section`, `SectionHeader`, and `ResponsiveGrid` to preserve alignment.

Interactive controls provide visible focus states and minimum touch targets. Modal and drawer components manage initial focus, trap keyboard focus, restore focus to their trigger, lock background scrolling, and close with Escape. All new animation must remain restrained and respect `prefers-reduced-motion`.

## Content structure

Local seed content lives in `src/content/index.ts` and implements contracts from `src/types/content.ts`. The shared access layer in `src/lib/data.ts` isolates routes from the storage mechanism.

The domain layer includes complete models for brand settings, product families, products, accessories, spaces, sectors, projects and resources, plus shared media, download, specification, finish, feature, CTA, quote, metric, compatibility, navigation, filter and contact models. Matching Zod schemas live in `src/lib/validation/content.ts`.

All initial records use `dataStatus: "placeholder"` internally. Draft entity SEO is marked `noIndex`, and validation rejects product certifications, standards, sustainability claims, dimensions, capacities and compatibility claims on draft products. It also rejects accessory specifications or compatibility rules and project client names, testimonials or outcomes until records enter a verified publishing workflow. Unapproved projects and resources are excluded from public browsers, search and relationships.

Space and sector relationships live in `src/content/relationships.ts`. Query and recommendation helpers in `src/lib/content/relationships.ts` provide related products, accessories, spaces and sectors, scored recommendations and filter generation. Navigation helpers generate entity breadcrumbs and canonical URLs. `npm run validate` checks both model content and every relationship reference.

To add content:

1. Add a unique, URL-safe entry to the corresponding typed array.
2. For a product, set `family` to an existing product-family slug and provide feature labels.
3. Add relevant media beneath `public` when visual design begins.
4. Run type checking and the production build; static parameters are generated from these collections.

This applies to product families, products, accessories, spaces, sectors, and projects. Resources use the same pattern and also require a supported `kind`.

## WordPress publishing

Edit and publish editorial copy under **Pages** and articles under **Posts** in WordPress. The frontend reads published content through WPGraphQL and reads SEO metadata from Yoast. WordPress Page slugs match the frontend path with slashes replaced by hyphens (`home` for `/`, or `partners-apply` for `/partners/apply`).

Keep product records and product SEO in the separate **Products** post type. Assign a valid product-family slug, complete the SCF fields, set **Data status** to **Verified**, and publish the product after review. The storefront reads published, verified products through the WordPress REST API and refreshes the catalog approximately once per minute. Existing local catalog entries provide fallback content while their WordPress records are drafts. Migrated assets are mapped to the WordPress Media Library in `src/content/wordpress-assets.json`.

Use **Projects** for case studies. Set the summary, challenge, approach, and any public relationships using their storefront slugs. Set a featured image for the listing and select gallery images from the Media Library. Once you have approval to release the case study and its client details, set **Approved for public release**, fill in Yoast SEO, and publish. The storefront refreshes approved public projects approximately once per minute.

## Adding shadcn/ui components

`components.json` is configured for the `@/components/ui` alias and Tailwind CSS variables. Add vetted primitives through the shadcn CLI, then keep brand-specific composition outside the primitive file.

## Deployment

Set production environment variables, run `npm run build`, and deploy the resulting Next.js application to a supported Node or serverless host. Configure the canonical domain through `NEXT_PUBLIC_SITE_URL`, use image-host allowlists when a CMS is introduced, and connect analytics through the isolated analytics module. CI should run lint, type checking, tests, formatting checks, and build.

For Vercel, `vercel.json` pins the framework preset to Next.js and clears any inherited custom output directory. Keep the Vercel Build Command and Output Directory overrides disabled; Vercel will use `npm run build` and Next.js managed output.

## Future OnePWS endorsement

The parent relationship is intentionally hidden initially. `brandSettings` contains `parentBrandName`, `parentBrandVisibility`, and `parentBrandRelationshipText`; the footer demonstrates conditional consumption. Do not encode the parent name directly in presentation components.
