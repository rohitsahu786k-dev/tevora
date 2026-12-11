# Product page, 3D viewer and WordPress workflow

Branch: `feature/product-page-redesign` (not merged, not deployed).
Reusable single-product template at `src/app/product/[slug]/page.tsx`. Header, footer, navigation and global tokens are untouched.

> **Status of the WordPress side.** The storefront code is finished and tested against the live public REST API. The WordPress plugin in `wordpress/onespace-product-experience/` is **written but has not been installed or run**: the MCP credential for `onespace.onepws.com` is rejected (HTTP 401), so no field, upload rule or webhook has been applied to the live site. Everything marked _"after plugin install"_ below depends on that step.

## 1. How the data actually flows

The brief assumed WPGraphQL. The product catalogue in this repository does **not** use GraphQL. It reads the `onespace_product` custom post type through the WordPress **REST API** (`/wp-json/wp/v2/onespace_product`), with SCF/ACF values exposed in the `acf` property. GraphQL is only used for posts and legal pages. The redesign reuses the existing REST path and its cache, rather than adding a second API:

```
WordPress admin (SCF fields, Media Library)
   └─ REST: /wp-json/wp/v2/onespace_product   (+ /wp/v2/media for files)
       └─ src/lib/cms/wordpress-products.ts   (fetch, zod, 60 s cache, tag "onespace-products")
           └─ src/lib/products/experience.ts  (pure normalisation + validation)
               └─ src/app/product/[slug]/page.tsx → detail components
```

**Editorial gate (unchanged).** Product _copy_ (summary, features, specs…) is only taken from WordPress when `data_status = verified`; otherwise the built-in content is shown. All 56 products are currently `placeholder`. **Assets are not gated:** the 3D model, poster, documents, related products and banner image are read from every published product, because they are files an editor chose to attach rather than unapproved copy. Existing behaviour for text is preserved exactly.

## 2. Content inventory and field mapping (existing content, all preserved)

| Page section (existing content)                                                                       | Source                                                                      | Component                                                      |
| ----------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------- | -------------------------------------------------------------- |
| Breadcrumb                                                                                            | `getContentBreadcrumbs`                                                     | `Breadcrumbs` (unchanged)                                      |
| Family eyebrow, series, **H1 name**, descriptor                                                       | `product_family`, `series`, title, `descriptor`                             | `page.tsx` hero                                                |
| Model / Status                                                                                        | `model`, `product_status`                                                   | `page.tsx` hero                                                |
| CTAs: Configure, Downloads, Discuss Your Project                                                      | routes                                                                      | `page.tsx` hero (brochure button added when a brochure exists) |
| Highlights                                                                                            | `key_features`                                                              | `page.tsx` hero (shown when set)                               |
| Hero image                                                                                            | `hero_media.image` / featured media / static concept render                 | `ProductMediaGallery`                                          |
| "A clear physical position for technology." – What it is / Who uses it / Technology context / Problem | `introduction`, `intended_users`, `technology_context`, `problem_addressed` | `BenefitsSection`                                              |
| Space and sector chips                                                                                | `supported_spaces`, `supported_sectors`                                     | `BenefitsSection`                                              |
| "Technology considered through the furniture."                                                        | `feature_stories` (title, description, topic, technical_note, media)        | `FeatureShowcase`                                              |
| "Concept views for planning"                                                                          | `gallery` (title = caption)                                                 | `ProductGallery` (captions added)                              |
| "Options discussed during specification"                                                              | `model`, `variants`, `finishes`, `configurable`, `customisable`             | `OptionsSection`                                               |
| "Technical information for project review" (20 named groups + any extra groups)                       | `technical_specifications` (verified rows only, as before)                  | `SpecificationSection`                                         |
| "Accessory groups that extend this series" + required / compatibility / exclusions notes              | `compatible_accessories`, accessory content                                 | `AccessorySection`                                             |
| "Product files and documentation" (10 resource types)                                                 | static list kept; real files from `downloads`                               | `ResourceSection`                                              |
| "Discuss {PRODUCT} for your technology environment."                                                  | product name                                                                | `ConsultationBanner`                                           |
| Sticky action bar, JSON-LD, metadata, static params                                                   | unchanged                                                                   | unchanged                                                      |

New sections: **Related products** (same family automatically, or editor-chosen via `related_products`; hidden when empty) and the **3D View** in the hero gallery.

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

| Purpose                                   | Path                                                                    |
| ----------------------------------------- | ----------------------------------------------------------------------- |
| Page template                             | `src/app/product/[slug]/page.tsx`                                       |
| Hero gallery (images ⇄ 3D, zoom, preview) | `src/components/products/detail/product-media-gallery.tsx`              |
| GLB viewer (`@google/model-viewer`)       | `src/components/products/detail/product-model-viewer.tsx`               |
| Page sections                             | `src/components/products/detail/product-sections.tsx`                   |
| Concept gallery (captions added)          | `src/components/motion/product-gallery.tsx`                             |
| Normalisation and validation              | `src/lib/products/experience.ts`                                        |
| REST loader, cache tag, related products  | `src/lib/cms/wordpress-products.ts`                                     |
| Model proxy and cache headers             | `next.config.ts`                                                        |
| Revalidation endpoint                     | `src/app/api/revalidate/route.ts`                                       |
| Enquiry pre-fill (`?product=slug`)        | `src/components/forms/contact-form.tsx`                                 |
| WordPress plugin                          | `wordpress/onespace-product-experience/onespace-product-experience.php` |
| Tests                                     | `src/tests/product-experience.test.ts`                                  |

The only added dependency is `@google/model-viewer`.

## 8. Testing report

Run with `npx vitest run --pool=forks` (the default pool fails to start in this environment).

**Verified**

- Typecheck and ESLint clean on all changed files. Unit tests: 93 passed, 2 failed. The two failures are `media.test.ts` (image aspect ratio) and `partner-application.test.ts` (an error message); **both also fail on `main`** and are unrelated.
- New tests cover attachment references, model path safety, camera and hotspot validation, model settings, documents (access level, origin, model gating), related products.
- Browser run (headless Chrome, software WebGL) with a generated test GLB on a temporary page (removed): image zoom, full-screen preview with arrow/Escape keys and focus return; 3D load with progress; zoom in/out; camera reset returns to the initial radius; auto-rotate toggle; hotspot open/close; fullscreen overlay and Escape; switching tabs keeps the model loaded; broken model shows an error with working Retry and a fallback image; WebGL disabled shows the image fallback; AR button hidden when unsupported; product without a model shows no tabs and no viewer.
- Real MEDIAWALL and LAB product pages render, with no horizontal overflow at 1920, 1440, 1280, 1024, 768, 390 and 320 px. Mobile shows the gallery above the product information. The title no longer breaks mid-word.
- Screenshots: `docs/screenshots/product-page/` (before: `main`; after: this branch).
- The `/model-assets` proxy forwards `.glb` requests to WordPress and rejects other extensions.

**Not verified (needs access or a device)**

- Plugin installation, field registration, REST exposure of the new fields, GLB upload through the Media Library, and the webhook: no WordPress access. PHP syntax was parsed, not executed.
- A real model served through the proxy, and AR on a physical phone (headless Chrome cannot do AR).
- Hotspot coordinate authoring with real models. Pixel-level comparison to the reference mock-up (the layout follows it; content is the real content, not the mock-up's sample specs).
- The existing React hydration warnings from the motion `ViewportReveal` wrapper also appear on other pages; they were not introduced here.

**Honest content notes.** Specification groups without verified data still show "Confirmed during project review." The mock-up's sample specifications (for example "Up to 110"") are intentionally **not** reproduced. Product images in the feature stories are currently the same placeholder render for several products; upload real feature images to replace them.

## 9. Deploy and roll back

1. Review and merge `feature/product-page-redesign` (nothing has been deployed).
2. Install the plugin: copy `wordpress/onespace-product-experience/` into `wp-content/plugins/`, activate it (requires Secure Custom Fields), then confirm a product edit screen shows the new tabs and that `/wp-json/wp/v2/onespace_product?slug=…` includes the new keys in `acf`.
3. Optionally set `REVALIDATE_SECRET` and the two `wp-config.php` constants.
4. Deploy the Next.js app. Products without the new fields keep working (image gallery, no 3D).

**Rollback:** redeploy the previous Next.js build (or revert the merge). Deactivating the plugin hides the new fields and upload types but deletes no data; stored values remain in the database. No existing field, key or media file is modified by this work.
