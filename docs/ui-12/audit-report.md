# Grind UI-12 audit

## Executive summary

Checked the production build in Chrome 159.0.8154.113 on Windows. The final matrix covered 10 pages at 390, 768, 1024 and 1440 CSS px. The audit found keyboard focus loss, misleading accessibility metadata, inconsistent Persian copy and excess spacing on larger product cards. Targeted changes fixed these issues. All 15 Node tests passed. TypeScript and the production build exited 0 with two tooling warnings described below.

The site remains a fictional, local-only Nuxt 4 catalog. Product identifiers, slugs, categories, prices, specifications, images, conversion semantics and the default indexing policy are unchanged. No dependencies were added or upgraded.

## Findings and corrections

| Severity | Area | Evidence and root cause | Change and verification |
| --- | --- | --- | --- |
| Medium | Homepage navigation | After header search or a hero link, Nuxt scrolled to the catalog while keyboard focus stayed on the original control. Tab scrolled the page back up. | Focus the destination heading without overriding router scrolling. Clean up the router callback on unmount. Tab now reaches the first category filter or guide link. |
| Medium | Query changes following client navigation | After searching from a category or detail page, the next catalog query edit could remount the homepage and drop focus. The page key used the outer, deferred route path. | Derive the key from the page route supplied by Nuxt. Repeated the cross-page flow and confirmed that URL updates retain input focus. |
| Medium | Current links and result feedback | Multiple homepage fragment links were marked as the current page because path matching ignores hashes. Chrome exposed the updated count twice, once as ordinary text and once as a status. | Suppressed the misleading current-page attribute on shortcut links. The primary nav still identifies the current location. Hide the visual count from the accessibility tree only when the debounced status supplies it. Regression checks verify one count. |
| Low | Header search | The field's light divider color against white offered little boundary contrast. | Reused the gray control border, about 4.25 to 1 against white. Preserved the shared focus treatment. |
| Low | Product grid | The square image was correctly framed. Cumulative padding and two 16px margins left extra space around the price. | Reduced vertical padding and margins above the mobile breakpoint. Kept the square image, two-line summary reservation, native images and 44px navigation area. Compared all six skeletons to loaded cards. |
| Low | Persian copy and styles | Informal singular instructions appeared beside formal plural instructions. Several descriptions were repetitive. Two subtitle overrides duplicated a shared style. Unreferenced title tokens, section-heading span rules and an old narrow-screen column override remained. | Standardized instructions, corrected phrasing and Persian spacing, consolidated the wordmark subtitle and removed confirmed unused rules. The grid now controls its own narrow-screen fallback. |

Reviewed both SCSS files, component styles, templates, route lookups, type declarations, data, composables and lifecycle cleanup. The Bootstrap RTL grid, logical properties and native mixed-language isolation remain. No custom `!important` rules or obsolete low-resolution product cropping were found. The hero still positions the transparent source intentionally. The drawer listener, catalog and inquiry timers, and delayed count all have cleanup paths. Removed a redundant product array assertion so the compiler checks the imported data.

## Page and viewport coverage

Reviewed actual full-page captures at all four widths for each of the following paths. The [40-row measurement file](layout.csv) records the final dimensions and checks. Screenshots delivered below cover the requested representative routes and states.

- `/`
- `/category/grinders`, `/category/brewing`, `/category/accessories`
- `/product/manual-grinder`, `/product/electric-grinder`, `/product/v60`, `/product/aeropress`, `/product/scale`, `/product/kettle`

| Viewport | Container inset | Columns | Original card height | Final card and skeleton |
| --- | --- | --- | --- | --- |
| 390 | 16 | 2 | 332.5 | 173 × 332.5 |
| 768 | 16 | 2 | 627.4 | 358 × 603.3 |
| 1024 | 16 | 3 | 584 | 314.7 × 560 |
| 1440 | 80 | 3 | 680 | 410.7 × 656 |

Dimensions are CSS pixels rounded to one decimal place. Header, inner containers, grids and footer aligned at the tested sizes. No document overflow, clipped inspected text, overlapping visible controls or changed image rectangles after decoding were detected. The checks omit collapsed demonstration controls. Those controls can retain layout rectangles in Chrome even while hidden. RTL breadcrumbs, V60 text, price grouping, image framing, guide and footer were reviewed visually. Each product has one related item, so the remaining grid positions are intentionally empty.

## Verification record

| Command or check | Actual outcome |
| --- | --- |
| `npm run typecheck` | Exit 0. [TypeScript output](types.log) |
| `npm run build` | Exit 0. 166 client and 99 SSR modules transformed. [Build output](build.log) |
| `npm test` | 15 passed, 0 failed, 0 skipped. [Node output](tests.log) |
| Browser regression test | Passed at 390 and 1440. Covers focus after fragment navigation, section link semantics, count duplication and typing after header searches from all three page types. |
| Production browser audit | Chrome, local Nitro server on 127.0.0.1 port 3161, reduced motion enabled. No uncaught page errors, hydration warnings or external requests were observed on the tested flows. |

The logs preserve PowerShell's stderr formatting, including its NativeCommandError wrapper for tool warnings. Exit codes were recorded separately. The standalone browser regression uses Chrome and an existing external Playwright Core installation. Set `PLAYWRIGHT_CORE_PATH` to its module directory if it is outside normal module resolution. Against a running local build, run `node tests/section-focus.browser.mjs http://localhost:3000`. It is separate from the Node unit suite.

### Interaction checks

- Confirmed six homepage products, two per category, source ordering, every category button, both price orders, combined filtering and sorting, Arabic keyboard variants, mixed-language search, header synchronization, clearing and resetting. Tested query replacement, retention of unrelated parameters, Back, Forward, direct loads and refreshes.
- Used `/?demo=loading#catalog`, `/?demo=error#catalog`, `/category/accessories?demo=error-repeat#catalog` and `/?q=ناموجود#catalog`. Verified busy and count transitions, successful retry, two repeated failures, manual recovery, zero results, route-specific reset and navigation during a pending error.
- Checked all primary navigation destinations, mobile focus wrapping in both directions, Escape, close button, backdrop dismissal, scroll lock, focus restoration, footer routes and fragments, back-to-top focus, and the six related-product destinations.
- Tested successful inquiries for every product at each width. On the manual grinder, repeated `?demo=inquiry-error` and navigated away during pending inquiries to both another product and the homepage. Checked feedback, disabled state and event counts after the timer elapsed.

## Accessibility

Inspected Chrome accessibility snapshots on all ten pages at 390 and 1440 px. Checked banner, main and footer landmarks, named searchboxes, native select, action labels, heading levels, active links and drawer semantics. Keyboard tests included the skip link, header, mobile dialog, section jumps, filters, retry, reset, inquiry and footer. Retry moves focus to the results group. Reset focuses search. The inquiry button remains focusable while locked. Visible interactive controls measured at least 44px in the page matrix, with the initially offscreen skip link tested separately.

Card and tile images have empty alternatives because the enclosing links supply the names. Main editorial, category and product images have descriptive alternatives. The loading skeletons are hidden from assistive technology. Checked the busy flag, polite status content, single error alert, empty count and inquiry pending, success and failure messages. Reduced motion disabled skeleton animation and smooth scrolling.

The computed-color check sampled 1,348 text occurrences, including repeated page elements. Only 36 decorative, aria-hidden breadcrumb slashes fell below 4.5 to 1, at 4.25 to 1. The minimum for other sampled text was 6.55 to 1 on the warm error panel. These are computed foreground and surface pairs, not an exhaustive assessment of every interaction state.

Manual screen-reader testing remains incomplete. No active screen-reader session was available. Spoken feedback, other browser engines and physical devices remain unverified. These results do not establish full WCAG compliance.

## Technical SEO

The [parsed initial HTML evidence](ssr.json) contains titles, descriptions, canonicals, robots, headings and product links for all ten routes. All returned HTTP 200, declared `fa-IR` and RTL, had one meaningful H1, and followed a logical heading sequence. All ten titles and descriptions were unique. The internal anchors in the default HTML resolved to valid routes and fragment targets. Invalid category and product slugs returned HTTP 404. Client navigation across the ten routes retained the expected metadata. No JSON-LD was added.

Default canonicals use `http://localhost:3000` plus the clean page path, independently of the preview port. The query variants with `q` and `demo` retained the same metadata. A second local server with `NUXT_PUBLIC_SITE_URL=https://catalog.example.invalid` returned `https://catalog.example.invalid/product/v60` for the inquiry-error URL. No request was sent to that domain.

The clean canonical identifies the preferred URL. The separate `noindex, follow` meta directive applies to both clean and filtered pages by default. Leave `NUXT_PUBLIC_ALLOW_INDEX` disabled for the fictional catalog. There is no static `robots.txt`. The request returned 404 and produced a server-side unmatched-route warning. No crawl restriction blocks access to the page directives. A future robots file should continue to allow crawlers to read them.

## Analytics

[Actual dataLayer capture](dataLayer.json) from the manual grinder contains one `view_item` and one `generate_lead`. The item ID is the string `1`. The displayed ۳٬۸۰۰٬۰۰۰ تومان maps to 38,000,000 IRR. Verified each product against its own ID, name and converted mock price. Payloads contained the demo flag, event, currency and fictional product fields only. No contact form, personal identifier or outbound analytics request was observed. A submitted search can appear in the local URL. It is excluded from the event payload.

Hover and focus on all six cards produced no view event. The detail page mounted before a view was recorded. Only successful simulated inquiries generated a lead. Duplicate key presses and clicks, failed attempts and canceled pending submissions produced no additional leads.

## Tooling warnings

### Vue Router and Volar

```text
[Vue] Resolve plugin path failed: vue-router/volar/sfc-route-blocks Error [ERR_PACKAGE_PATH_NOT_EXPORTED]: Package subpath './volar/sfc-route-blocks' is not defined by "exports" in <project>\node_modules\vue-router\package.json
```

Nuxt 4.4.5 registers this language plugin in its generated Vue compiler settings. The installed Nuxt dependency uses Vue Router 5.7.7, which exports the plugin. Resolution from the project reaches the direct Vue Router 4.6.5 installation, which does not export it. The plugin provides tooling for SFC `<route>` blocks. The project uses file-based pages without these blocks. The compiler still ran and reported no TypeScript diagnostics. Align the direct router dependency with Nuxt's supported major in a dedicated compatibility change and rerun navigation, SSR and type checks. No major upgrade, generated-file edit or plugin suppression was applied.

### Nuxt preload transform

```text
WARN  [plugin nuxt:module-preload-polyfill] Sourcemap is likely to be incorrect: a plugin (nuxt:module-preload-polyfill) was used to transform files, but didn't generate a sourcemap for the transformation. Consult the plugin documentation for help
```

The installed `@nuxt/vite-builder` client transform prepends the Vite preload import. Its MagicString map is conditional on `config.build.sourcemap`. This build emitted no public client map files. The warning concerns mapping transformed client entry positions during debugging. The build and runtime checks succeeded. Retain the polyfill and current map policy. Recheck the transform on a compatible Nuxt maintenance update, or validate mapping separately if client debugging maps become necessary.

## Performance observations

- One local 111,152-byte Vazirmatn WOFF2 uses swap. Computed font checks passed throughout the layout matrix. No remote font load was seen.
- The 1536 × 1024 hero is 76,724 bytes. The 800 × 800 category images span 40,090–72,112 bytes. The six 1024 × 1024 product images span 31,426–95,882 bytes. The 1200 × 900 guide image is 119,260 bytes. The alternative lifestyle hero was not requested.
- The hero and primary category/detail images use eager loading and high priority. Tiles, product cards and the guide use native lazy loading. At the final pre-scroll resource sample Chrome had completed only the hero and font on the 390px homepage, and all eleven displayed images plus the font at 1440px. Browser thresholds, cache and timing vary. These samples are not network benchmarks.
- Image dimensions and reserved ratios held through decoding. Skeleton and final card positions matched at all four widths. No Lighthouse, CLS or other controlled performance score was measured.

## Files and evidence

- Routing and focus changes in `app/app.vue` and `app/pages/index.vue`.
- Shared controls and link semantics in `app/components/CatalogGrid.vue`, `app/components/SiteHeader.vue` and `app/components/SiteFooter.vue`.
- SCSS in `app/assets/scss/_foundation.scss` and `app/assets/scss/main.scss`. Product description edits in `app/data/products.json`.
- New browser regression in `tests/section-focus.browser.mjs`. Report, logs, parsed evidence, payload and screenshots in `docs/ui-12/`.

The first three rows are full pages. State captures show the relevant catalog or inquiry area.

| Screen | Desktop | Mobile |
| --- | --- | --- |
| Homepage | [1440](home-1440.png) | [390](home-390.png) |
| Grinders | [1440](category-1440.png) | [390](category-390.png) |
| Manual grinder | [1440](product-1440.png) | [390](product-390.png) |
| Loading | [1440](loading-1440.png) | [390](loading-390.png) |
| Error | [1440](error-1440.png) | [390](error-390.png) |
| Empty | [1440](empty-1440.png) | [390](empty-390.png) |
| Successful inquiry | [1440](inquiry-success-1440.png) | [390](inquiry-success-390.png) |
