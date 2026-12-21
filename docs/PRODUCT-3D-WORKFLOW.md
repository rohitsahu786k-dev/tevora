# Product page, 3D viewer and WordPress workflow

The product route and design preview share the components in `src/components/products/single`. The storefront reads published WordPress product records, SEO metadata, media and relationships. The preview uses HUDDLE. The existing huddle-table route uses the same WordPress record and canonical URL as huddle.

## December 2026 catalogue import

The active WordPress plugin `onespace-product-media-20261219` associates 18 products with the provided models and studio previews. The import also preserves 10 original PNG renders. The attachment list and checksums are recorded in the plugin directory. Keep the plugin active to expose the attachment IDs to REST. It leaves existing model fields in place when an editor supplies a replacement.

The product route looks up the model by product slug. Missing models use a matching local fallback when available. Products without a matching model have a still image and no 3D Studio controls. The shared header and navigation use the glass treatment on product routes.

The following notes describe the separate optional product experience plugin and earlier showcase implementation. The media import does not install that plugin or change indexing permissions.

## 1. How the data actually flows

The brief assumed WPGraphQL. The product catalogue in this repository does **not** use GraphQL. It reads the `onespace_product` custom post type through the WordPress **REST API** (`/wp-json/wp/v2/onespace_product`), with SCF/ACF values exposed in the `acf` property. GraphQL is only used for posts and legal pages. The redesign reuses the existing REST path and its cache, rather than adding a second API:

```
WordPress admin (SCF fields, Media Library)
   └─ REST: /wp-json/wp/v2/onespace_product   (+ /wp/v2/media for files)
       └─ src/lib/cms/wordpress-products.ts   (fetch, zod, 60 s cache, tag "onespace-products")
           └─ src/lib/products/experience.ts  (pure normalisation + validation)
               └─ src/app/product/[slug]/page.tsx → detail components
```

**Published products** use WordPress names, descriptions, media, options and relationships. Placeholder records retain their status and stay out of the search index. Technical specification values require verification on both the product and the row. Local content provides a fallback for missing records or an unavailable backend.

**Public pricing** comes from the WordPress Catalogue pricing group via `catalogue_pricing`. The Publish this price switch controls public visibility independently of editorial verification. Missing or invalid prices display ?Price on request?. The configurator totals only fully priced baskets in a single currency. Taxes, freight and installation are confirmed with the quote.

## 2. Page structure and field mapping (existing content, all preserved)

The page follows the pattern of premium product launch pages (phone, EV and car product pages): a calm white hero with the product as the hero shot, a sticky section nav, large-type storytelling sections, a dedicated interactive 3D studio and a dark specifications block. The page background and the site header are white on this page only (scoped `<style>` in the page; `globals.css` is untouched; dark mode is unchanged).

| Section (top to bottom)                      | Source                                                                                                                                  | Component                 |
| -------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------- | ------------------------- |
| Breadcrumb                                   | `getContentBreadcrumbs`                                                                                                                 | `Breadcrumbs` (unchanged) |
| Hero: family, **H1 name**, descriptor, CTAs  | `product_family`, title, `descriptor`; Request a quote (`/contact?product=slug`), Configure                                             | `ShowcaseHero`            |
| Hero shot + model switcher                   | studio render of the 3D model (local or WordPress poster), else `hero_media` / concept render                                           | `ShowcaseHero`            |
| Hero figures                                 | counts of supported spaces, sectors, accessory groups, 3D models / product views (derived from real data, no invented specs)            | `ShowcaseHero`            |
| Sticky section nav                           | Overview · 3D/Design · Features · Specs · Accessories · Downloads + Request a quote                                                     | `ProductSubnav`           |
| Overview statement + 3 pillars + "Made for"  | `introduction`, `intended_users`, `technology_context`, `problem_addressed`, `supported_spaces`, `supported_sectors` (no repeats)       | `OverviewSection`         |
| 3D studio (viewer, angles, design details)   | WordPress `product_3d_model` (+ hotspots), else local representative models; without any model: bento grid of `gallery` / concept views | `DesignStudio`            |
| Features                                     | `feature_stories` (title, description, topic, technical_note, media)                                                                    | `FeatureStories`          |
| Specifications (dark)                        | `technical_specifications` (verified rows), `model`, `variants`, `finishes`, `configurable`, `customisable`; datasheet download         | `SpecsSection`            |
| Accessories rail                             | `compatible_accessories` ("Commonly paired" first), accessory content                                                                   | `AccessoryRail`           |
| Downloads                                    | real files from `downloads`; the 10 login-required resource types are kept                                                              | `DownloadsSection`        |
| Explore the range                            | `related_products`, else same family                                                                                                    | `RelatedRange`            |
| Final call to action (dark)                  | product name, CTA image                                                                                                                 | `FinalCta`                |
| Mobile action bar, JSON-LD, metadata, params | unchanged (action bar hidden on desktop, where the hero and sticky nav carry the CTAs)                                                  | `ProductActionBar`        |

Specification groups without verified data are listed together as "Specified for your project / Confirmed during project review"; nothing is invented.

## 2a. Local 3D models and generated renders

The five delivered models are control-room consoles and a touchscreen table. **None of their names (XLAT SE/XE/ZE, DYNAMIC XE, CENTER HUB) exists as a product** in the site or in WordPress, so they are shown as **representative models of a range**, labelled with their own names and "Representative model":

| Family (all products in it) | Models shown (switchable)             | Default per product                                                                 |
| --------------------------- | ------------------------------------- | ----------------------------------------------------------------------------------- |
| Technical Workstations      | XLAT SE, XLAT XE, XLAT ZE, DYNAMIC XE | ANALYST → XLAT SE, STUDIO → DYNAMIC XE, MONITOR → XLAT XE, TECHDESK / Pro → XLAT ZE |
| Collaboration Tables        | CENTER HUB                            | —                                                                                   |

Change the mapping in one place: `productModelSets` in `src/content/product-3d.ts`. A model uploaded in WordPress (`product_3d_model`) always wins over the local set.

**Files**

- `public/models/*.glb`: your originals, untouched (55 MB in total; not referenced by the site — consider moving them out of `public/` so they are not deployed).
- `public/models/web/*.glb`: web copies made with glTF Transform (`optimize --compress quantize --texture-compress webp --texture-size 2048 --simplify false`): 17 MB in total (CENTER HUB 15.7 → 1.9 MB, XLAT ZE 19.0 → 2.9 MB, DYNAMIC XE 12.5 → 7.1 MB). Rendered side by side with the originals; no visible difference. No decoder is required.
- `public/media/products/3d/<model>/`: renders generated from the web copies in headless Chrome with model-viewer (transparent WebP): `studio.webp` (hero shot), `poster.webp` (viewer poster), and `hero`, `front`, `side`, `left`, `rear`, `top` (angle buttons, specs, CTA, related cards).

**Hotspots.** Each model has 5–6 hotspots whose positions were picked on the model surface (`positionAndNormalFromPoint`). Their copy describes only what is visible in the model (display arm, rail, worktop, ventilated bay, side frame, task light, touch display, lifting columns); sizes, ratings and equipment are explicitly left to project review.

## 3. New SCF fields (added by the plugin; all optional)

Field group: **Product 3D Experience & Page Extras** on `onespace_product`. Existing groups and keys are not modified. File and image fields store attachment IDs (same convention as `hero_media`), resolved through `/wp/v2/media`.

| Label                     | Field name             | Type         | Notes                                                                     |
| ------------------------- | ---------------------- | ------------ | ------------------------------------------------------------------------- |
| Enable 3D Viewer          | `enable_3d_viewer`     | True/False   | Optional; a valid GLB enables 3D unless this is explicitly off            |
| Product 3D Model (GLB)    | `product_3d_model`     | File (id)    | `.glb` only                                                               |
| 3D Poster Image           | `product_3d_poster`    | Image (id)   | Loading and no-WebGL fallback                                             |
| 3D Model Description      | `product_3d_alt_text`  | Text         | Screen-reader label                                                       |
| Default Gallery View      | `default_gallery_view` | Select       | `images` or `3d`                                                          |
| Auto Rotate               | `model_auto_rotate`    | True/False   | Never runs with reduced motion                                            |
| Enable AR                 | `enable_ar`            | True/False   | Button appears only on AR-capable devices                                 |
| iOS AR Model (USDZ)       | `product_usdz_model`   | File (id)    | Shown when AR is on                                                       |
| Allow Model Download      | `allow_model_download` | True/False   | Adds the GLB to public downloads                                          |
| Initial Camera Orbit      | `model_camera_orbit`   | Text         | Validated; invalid values are ignored                                     |
| Camera Target             | `model_camera_target`  | Text         | Validated                                                                 |
| Field of View             | `model_field_of_view`  | Text         | Validated                                                                 |
| Hotspots                  | `model_hotspots`       | Repeater     | `title`, `description`, `position`, `normal`, `image`, `order`, `visible` |
| Related Products          | `related_products`     | Relationship | Optional override                                                         |
| Consultation Banner Image | `cta_background_image` | Image (id)   | Optional                                                                  |

Existing fields reused instead of recreated: `gallery`, `feature_stories`, `technical_specifications`, `compatible_accessories`, `downloads`, `hero_media`, `key_features`, `variants`, `finishes`.

**Assumption to verify.** `downloads` is an existing repeater with no data yet, and its sub-field names could not be read. The loader accepts `title`/`name`/`label`, `file`/`document`/`attachment`/`url`, `file_type`/`type`/`category`, `file_format`/`format` and `access_level`. If your sub-field names differ, adjust `normalizeDocuments` in `src/lib/products/experience.ts` (covered by tests).

## 4. Managing a 3D product (WordPress admin)

1. **Products → edit the product** (or add one).
2. Fill the existing tabs as usual. Upload renders to the existing **Gallery**, feature images, and documents to **Downloads**.
3. Open the **3D Experience** tab: upload the `.glb` into **Product 3D Model**, choose a **3D Poster Image**, write the **3D Model Description**. Optionally turn on **Auto Rotate**, **Enable AR** (+ USDZ), **Allow Model Download**, and set **Default Gallery View**.
4. Optional: add **Hotspots** (title, position `x y z` in metres, optional surface normal).
5. Optional: **Related Products** and **Consultation Banner Image** in the **Page Extras** tab.
6. **Update**. The storefront is notified and refreshes the page (see §6). Without the webhook it refreshes within 60 seconds.

Products without a GLB show the normal image gallery with no 3D or AR controls and no empty placeholders.

## 5. Model files: upload, hosting and performance

- Only `.glb` and `.usdz` are added to the allowed uploads, only for users who can edit others' posts. The plugin checks the file signature (`glTF` header / zip header) as well as the extension, and rejects files over **50 MB** (override with `define( 'ONESPACE_MODEL_MAX_MB', 30 );`).
- Hosting checks (not verifiable from here): `upload_max_filesize` and `post_max_size` above your largest model; the web server must not block `.glb`; HTTPS everywhere; CDN must pass through `Content-Length`.
- **Same-origin delivery.** The browser requests `/model-assets/<path>.glb`, which `next.config.ts` proxies to `…/wp-content/uploads/<path>`. Only `.glb` and `.usdz` paths match, so no CORS setup is needed on WordPress and AR apps get a stable HTTPS URL. If you later serve models from a CDN, replace the rewrite destination.
- Target 5–15 MB per model. Recommended (does not alter the originals you keep):
  `npx @gltf-transform/cli optimize in.glb out.glb --compress meshopt --texture-compress webp`
  (use `draco` instead of `meshopt` if preferred). Check the result visually before uploading.
- Loading: the viewer code (~1 MB) loads only when a visitor opens 3D View; the model loads then, with progress, a retry button and an image fallback when WebGL is unavailable.

## 6. Cache refresh and revalidation

- Product requests use `revalidate: 60` and the tag `onespace-products`.
- **Instant refresh (optional, recommended):** set `REVALIDATE_SECRET` on the Next.js host (server only; see `.env.example`) and add to WordPress `wp-config.php`:
  ```php
  define( 'ONESPACE_REVALIDATE_URL',    'https://YOUR-SITE/api/revalidate' );
  define( 'ONESPACE_REVALIDATE_SECRET', 'the-same-long-random-string' );
  ```
  The plugin POSTs `{ "slug": "…" }` with a Bearer token when a product is saved, trashed or deleted. `src/app/api/revalidate/route.ts` compares the secret in constant time, is disabled (503) when no secret is configured, and never exposes it to the browser.

## 7. Where things live

| Purpose                                  | Path                                                                    |
| ---------------------------------------- | ----------------------------------------------------------------------- |
| Page template                            | `src/app/product/[slug]/page.tsx`                                       |
| Hero                                     | `src/components/products/showcase/showcase-hero.tsx`                    |
| Sticky section nav                       | `src/components/products/showcase/product-subnav.tsx`                   |
| 3D studio (viewer, angles, details)      | `src/components/products/showcase/design-studio.tsx`                    |
| Other sections                           | `src/components/products/showcase/showcase-sections.tsx`                |
| Shared model selection (hero ⇄ studio)   | `src/components/products/showcase/variant-store.ts`                     |
| GLB viewer (`@google/model-viewer`)      | `src/components/products/detail/product-model-viewer.tsx`               |
| Local models, renders, hotspots, mapping | `src/content/product-3d.ts`                                             |
| Normalisation and validation             | `src/lib/products/experience.ts`                                        |
| REST loader, cache tag, related products | `src/lib/cms/wordpress-products.ts`                                     |
| Model proxy and cache headers            | `next.config.ts`                                                        |
| Revalidation endpoint                    | `src/app/api/revalidate/route.ts`                                       |
| Enquiry pre-fill (`?product=slug`)       | `src/components/forms/contact-form.tsx`                                 |
| WordPress plugin                         | `wordpress/onespace-product-experience/onespace-product-experience.php` |
| Tests                                    | `src/tests/product-experience.test.ts`, `src/tests/product-3d.test.ts`  |

The only added dependency is `@google/model-viewer`.

## 8. Testing report

Run with `npm test`. (On this machine the test runner occasionally fails to start with "Cannot read properties of undefined (reading 'config')" in one pool or the other; switching between the default pool and `--pool=forks` works around it.)

**Verified**

- Typecheck clean; ESLint 0 errors (4 old warnings in untouched files). Unit tests: 98 passed, 2 failed. The two failures are `media.test.ts` (image aspect ratio) and `partner-application.test.ts` (an error message); **both also fail on `main`** and are unrelated.
- `product-3d.test.ts`: every model, poster, studio and angle render file exists; hotspot vectors and copy are valid; the mapping only names existing families, products and models; defaults resolve; the viewer adapter.
- Browser run on `/product/analyst` (4 models) and `/product/arc` (no model): hero shot and model switcher, switcher kept in sync between hero and 3D studio, viewer swaps models, angle buttons move the camera (Front = 0°/88°), hotspots open their detail card, sticky nav highlights the section in view, no console errors from the page, no horizontal overflow at 1440 and 390 px. Hero content stays visible with Reduced Motion on (a server/client mismatch that hid it was found and fixed).
- New tests cover attachment references, model path safety, camera and hotspot validation, model settings, documents (access level, origin, model gating), related products.
- Browser run (headless Chrome, software WebGL) with a generated test GLB on a temporary page (removed): image zoom, full-screen preview with arrow/Escape keys and focus return; 3D load with progress; zoom in/out; camera reset returns to the initial radius; auto-rotate toggle; hotspot open/close; fullscreen overlay and Escape; switching tabs keeps the model loaded; broken model shows an error with working Retry and a fallback image; WebGL disabled shows the image fallback; AR button hidden when unsupported; product without a model shows no tabs and no viewer.
- Real MEDIAWALL and LAB product pages render, with no horizontal overflow at 1920, 1440, 1280, 1024, 768, 390 and 320 px. Mobile shows the gallery above the product information. The title no longer breaks mid-word.
- Screenshots: `docs/screenshots/product-page/` (before: `main`; after: this branch).
- The `/model-assets` proxy forwards `.glb` requests to WordPress and rejects other extensions.

**Not verified (needs access or a device)**

- Plugin installation, field registration, REST exposure of the new fields, GLB upload through the Media Library, and the webhook: no WordPress access. PHP syntax was parsed, not executed.
- A real model served through the proxy, and AR on a physical phone (headless Chrome cannot do AR).
- Hotspot coordinate authoring with real models. Pixel-level comparison to the reference mock-up (the layout follows it; content is the real content, not the mock-up's sample specs).
- The existing React hydration warning from the shared `ViewportReveal` wrapper (footer, other pages; only with Reduced Motion on) is not introduced here. The product page's own sections use a new `Reveal` that does not have this issue.

**Honest content notes.** Specification groups without verified data still show "Confirmed during project review." The mock-up's sample specifications (for example "Up to 110"") are intentionally **not** reproduced. Product images in the feature stories are currently the same placeholder render for several products; upload real feature images to replace them.

## 9. Deploy and roll back

1. Review and merge `feature/product-page-redesign` (nothing has been deployed).
2. Install the plugin: copy `wordpress/onespace-product-experience/` into `wp-content/plugins/`, activate it (requires Secure Custom Fields), then confirm a product edit screen shows the new tabs and that `/wp-json/wp/v2/onespace_product?slug=…` includes the new keys in `acf`.
3. Optionally set `REVALIDATE_SECRET` and the two `wp-config.php` constants.
4. Deploy the Next.js app. Products without the new fields keep working (image gallery, no 3D).

**Rollback:** redeploy the previous Next.js build (or revert the merge). Deactivating the plugin hides the new fields and upload types but deletes no data; stored values remain in the database. No existing field, key or media file is modified by this work.
