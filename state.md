# MGR Couture — Engineering & Audit State Tracker

Last Updated: 2026-12-19
Current Phase: Verification & Quality Assurance

---

> **2026-12-19 audit:** the code was substantially reworked. Sections 2 to 4 below describe the version before it; see `README.md` for how things work now.

## 1. Project Overview & Architecture
- **Framework:** Next.js 16.2.11 (Turbopack, App Router)
- **Language / Runtime:** TypeScript 5, React 19.2.4, Node.js
- **Styling:** Tailwind CSS v4 (`@tailwindcss/postcss`)
- **Backend / DB / Auth:** Supabase (`@supabase/ssr` v0.12.4, `@supabase/supabase-js` v2.110.8)
- **Data Caching & State:** TanStack Query v5 (`@tanstack/react-query` v5.104.5)
- **Media Asset Storage:** Cloudinary (`next-cloudinary` v6.17.5 + REST API)
- **Routing & Gatekeeping:** Next.js 16 Proxy convention (`proxy.ts` superseding deprecated `middleware.ts`)

---

## 2. Issues & Enhancements Backlog

| ID | Category | Item Description | Priority | Status |
|:---|:---|:---|:---:|:---:|
| **ISSUE-01** | Bug / Performance | **Cloudinary Double Upload in Admin Catalog**: Files in `imageFiles` upload twice during `handleSaveItem`. | High | Completed |
| **ISSUE-02** | Bug / State | **Image Deletion Array Desynchronization**: Editing pieces with mixed existing URLs and new files deletes wrong indices when removing previews. | High | Completed |
| **ISSUE-03** | Auth / Reliability | **Admin Sign-Out Cookie Inconsistency**: `AdminPortalLayout` uses `@supabase/supabase-js` (localStorage) instead of `@supabase/ssr` (cookies), breaking clean logout. | High | Completed |
| **ISSUE-04** | Robustness / Crash | **Null-Safety on Inquiries Page**: `inquiry.phone.replace` throws unhandled TypeError if phone is null/undefined, crashing Server Component. | Medium | Completed |
| **ISSUE-05** | Accuracy / UX | **Dynamic Catalog Count in Admin Dashboard**: "Archive Pieces" stat card hardcoded to `5` instead of real `catalog_items` count. | Medium | Completed |
| **ISSUE-06** | Database / Safety | **Event Date Empty String Handling in ContactForm**: Passing empty `""` to PostgreSQL date column can trigger format error; sanitized to `null`. | Low | Completed |
| **ISSUE-07** | UX / Feature | **Showcase Deep-Linking Auto-Drawer**: When landing on `/collections?sku=...`, automatically find and open the corresponding piece in the details drawer. | Medium | Completed |
| **ISSUE-08** | Security Hygiene | **Sensitive Auth Session Console Logging**: Cleaned up `console.log(data)` in `app/admin/login/page.tsx` that outputs JWT tokens and unused router. | Low | Completed |
| **ISSUE-09** | UX / Navigation | **Placeholder Pages for Orders & Settings**: Prevented 404s for sidebar navigation items `/admin/orders` and `/admin/settings`. | Low | Completed |
| **ISSUE-10** | Security / Defense | **HTTP Security Headers**: Added Clickjacking (DENY), MIME-sniffing (nosniff), Referrer-Policy, and Permissions-Policy in `next.config.ts`. | Medium | Completed |
| **ISSUE-11** | UI / Aesthetics | **Catalogue Cards Rounded Borders & Darkened SKU Tag**: Added rounded borders (`rounded-2xl`) to catalogue cards and darkened high-contrast glass badge (`bg-black/80`) with gold accent to make SKU tags legible on any photo background. | Low | Completed |
| **ISSUE-12** | Database / Infra | **Automated Supabase Heartbeat & Anti-Pause Pinger**: Created `/api/cron/keep-alive` route handler, configured daily Vercel Cron (`vercel.json`), created GitHub Actions backup workflow, and integrated manual test pinger in Admin Settings. | High | Completed |
| **ISSUE-13** | Performance / Caching | **TanStack Query Caching & Standard TTL Invalidation**: Installed `@tanstack/react-query` with production-standard TTL (5m fresh `staleTime`, 15m `gcTime`, auto background refetch on window focus/reconnect), query key factory, single Supabase browser client, and automatic cache invalidation upon admin edits/deletions/creations so users never get stale data. | High | Completed |
| **ISSUE-14** | Feature / Operations | **Dynamic Admin Contact Settings (WhatsApp Concierge)**: Created `/api/settings/contact` route handler, TanStack Query `useContactSettings()` hook, `supabase/contact_settings.sql` schema, and an editable settings form in `/admin/settings` with live wa.me preview & test button. Replaced hardcoded WhatsApp number across `/collections` and `ContactForm`. | High | Completed |
| **ISSUE-15** | UX / Interactivity | **Clickable & Openable Navigation System Across Admin & Public**: Made all metric cards on Command Center clickable (`/admin/inquiries`, `/admin/orders`, `/admin/catalog`), implemented an interactive slide-over dossier drawer for each inquiry row in `/admin/inquiries`, wired Header shopping bag to `/collections` and account to `/admin/dashboard`, replaced footer `#` anchors with an interactive Bespoke Policy modal, and linked settings endpoints. | High | Completed |
| **ISSUE-16** | UX / Design System | **Custom Inline Validation & Warning System**: Replaced all native browser form validation tooltips ("Please fill out this field", etc.) and browser `alert(...)` popups with bespoke, luxury-styled inline error messages, `border-rose-400` field borders, instant clearing on input, and inline error alert banners across public and admin forms. | High | Completed |
| **ISSUE-17** | UX / Navigation / Luxury UI | **Navbar Redesign, Bespoke Shortlist Drawer & VIP Concierge**: Replaced unclickable/redundant icons with a functional **Bespoke Shortlist / Bag Drawer** (with live item counter and 1-click WhatsApp lookbook inquiry) and a **Client Services & VIP Concierge Drawer** (with direct stylist chat, booking shortcuts, and discreet staff login). Added a primary gold "Book Consultation" header CTA, dynamic scroll elevation (translucent at top, elevated frosted glass on scroll), fixed anchor offsets (`scroll-mt-24`), tablet spacing polish, and a luxury mobile drawer. | High | Completed |

---

## 3. Changelog Details

1. **`app/admin/(portal)/catalog/page.tsx`**:
   - Replaced disjointed `imagePreviews` and `imageFiles` arrays with a unified `ImageItem` structure (`id`, `url`, optional `file`).
   - Fixed `handleSaveItem` to upload each new file to Cloudinary exactly once, saving bandwidth and upload time.
   - Fixed preview deletions so deleting image previews directly matches the target image item without index desynchronization.
   - Cleaned up ESLint hook dependency warning.

2. **`app/admin/(portal)/layout.tsx`**:
   - Switched from `@supabase/supabase-js` to `@supabase/ssr` (`createBrowserClient`).
   - Cleaned up sign-out handler to clear SSR cookies and execute a hard redirect to `/admin/login`, ensuring clean logout.

3. **`app/admin/login/page.tsx`**:
   - Removed sensitive auth session object logging from the console.
   - Removed unused `router` variable to resolve ESLint warning.

4. **`app/admin/(portal)/inquiries/page.tsx` & `components/admin/InquiriesView.tsx`**:
   - Added null-guards for `inquiry.phone` and `inquiry.email`.
   - Created interactive `InquiriesView` client component featuring clickable rows and an instant **Client Dossier Slide-Over Drawer**.
   - Displays complete inquiry details, target event date, custom measurement notes, direct WhatsApp and Email contact hubs, and a deep link to inspect referenced garments in the archive.
   - Made SKU reference tags in table directly clickable leading to `/collections?sku=...`.

5. **`app/admin/(portal)/dashboard/page.tsx`**:
   - Replaced static metric stat cards with interactive, luxury-styled `<Link>` cards with hover micro-interactions leading directly to `/admin/inquiries`, `/admin/orders`, and `/admin/catalog`.
   - Connected recent inquiry feed items with direct links to manage inquiries, inspect SKUs in the collection archive, and quick-contact via WhatsApp and email.

6. **`components/ContactForm.tsx`**:
   - Added sanitization to pass `null` instead of empty string `""` for optional `event_date` to prevent PostgreSQL date format errors.
   - Integrated `useCatalog()` and singleton Supabase browser client for real-time SKU lookup and verification.
   - Replaced hardcoded WhatsApp number with dynamic concierge number from `useContactSettings()`.

7. **`app/collections/page.tsx`**:
   - Wrapped page in `<Suspense>` boundary and used `useSearchParams()`.
   - Replaced manual `useState` / `useEffect` data fetching with cached `useCatalog()` hook.
   - Derived selection state from `preselectedSku` during render to eliminate cascading re-renders and conform to React 19 rules.
   - Replaced hardcoded WhatsApp number with dynamic concierge number from `useContactSettings()`.
   - Maintained carousel controls, slide-over drawer, and WhatsApp inquiry submission.

8. **`app/admin/(portal)/orders/page.tsx` & `settings/page.tsx`**:
   - Created branded pages to eliminate 404 errors when navigating via sidebar.
   - Linked `/api/cron/keep-alive` endpoint and Vercel Cron documentation directly from settings cards.

9. **`next.config.ts`**:
   - Added standard security headers (`X-Frame-Options`, `X-Content-Type-Options`, `Referrer-Policy`, `Permissions-Policy`).

10. **`components/Showcase.tsx` & `app/collections/page.tsx` & `app/admin/(portal)/catalog/page.tsx`**:
    - Added `rounded-2xl` borders, subtle luxury gold borders (`border-mgr-primary/15`), and soft drop shadows to catalogue and showcase cards.
    - Darkened SKU tags to a high-contrast dark frosted glass (`bg-black/80 backdrop-blur-md text-mgr-primary border border-mgr-primary/40 rounded-full shadow-lg`), ensuring crystal-clear visibility over white dresses, bright lighting, or any background.
    - Kept images `unoptimized` as requested since Cloudinary handles optimization upstream.

11. **`app/api/cron/keep-alive/route.ts` & `vercel.json` & `.github/workflows/supabase-keepalive.yml`**:
    - Added automated daily heartbeat endpoint querying Supabase to prevent the free tier 7-day auto-pause.
    - Configured Vercel Cron (`0 8 * * *`) in `vercel.json`.
    - Added GitHub Actions workflow fallback running every 3 days.
    - Integrated a live heartbeat test tool in `app/admin/(portal)/settings/page.tsx`.

12. **`components/providers/QueryProvider.tsx` & `lib/queries/catalog.ts` & `lib/supabase.ts` & `lib/types.ts`**:
    - Created React Query root provider following official Next.js App Router singleton client pattern.
    - Set production-grade caching defaults: `staleTime: 5 * 60 * 1000` (5 minutes), `gcTime: 15 * 60 * 1000` (15 minutes), `refetchOnWindowFocus: true`, `refetchOnReconnect: true`.
    - Implemented `useCatalog()` hook with client-side category filtering using `select` to avoid redundant network roundtrips.
    - Integrated `useInvalidateCatalog()` in `AdminCatalogPage` to invalidate `['catalog']` queries upon item save and delete, guaranteeing instantaneous synchronization without stale data.

13. **`app/api/settings/contact/route.ts` & `lib/queries/settings.ts` & `supabase/contact_settings.sql`**:
    - Created dedicated API endpoint for fetching and updating concierge settings with international phone sanitization and validation.
    - Implemented `useContactSettings()` and `useInvalidateContactSettings()` hooks with TanStack Query caching.
    - Added dynamic WhatsApp concierge configuration card in `app/admin/(portal)/settings/page.tsx` featuring real-time `wa.me` link generator, direct test chat button, and 1-click SQL copy setup banner for first-time Supabase initialization.

14. **`components/Header.tsx` & `components/Footer.tsx`**:
    - Replaced empty Header buttons with clickable `<Link>` navigation: Shopping Bag opens `/collections`, and Account opens `/admin/dashboard`. Added mobile drawer staff portal shortcut.
    - Replaced dead `#` links in Footer with an interactive Bespoke Policy & Client Discretion modal covering Privacy Policy and Commission Terms.

15. **Custom Inline Form Validation System (`ContactForm.tsx`, `collections/page.tsx`, `login/page.tsx`, `settings/page.tsx`, `catalog/page.tsx`)**:
    - Added `noValidate` to all `<form>` tags across the entire application, eliminating all native browser tooltip bubbles ("Please fill out this field", etc.).
    - Removed native `alert(...)` popup on `app/collections/page.tsx` and replaced it with a custom inline luxury alert banner.
    - Implemented field-specific inline error messaging with subtle rose accent borders (`border-rose-400`), warning glyphs (`⚠`), and instant error clearing on keystroke.
    - Validates full names, valid email formats, international phone formats, required SKUs, titles, and image uploads inline with zero browser default interference.

16. **`components/Header.tsx`, `ShortlistContext.tsx`, `ShortlistDrawer.tsx`, `ClientConciergeModal.tsx`**:
    - **Interactive Bespoke Shortlist Drawer**: Replaced redundant bag link with a slide-over Shortlist Drawer managing client favorites with `useSyncExternalStore` (React 19 / Next.js 16 compliant with zero cascading re-renders). Displays a live gold badge count on the navbar bag icon and includes 1-click WhatsApp inquiry generation with all selected SKUs.
    - **Client Services & VIP Concierge**: Replaced staff redirect with an atelier concierge panel providing 1-click WhatsApp stylist chat (`useContactSettings()`), private fitting booking links, bespoke commission guidance, and a discreet staff terminal entry.
    - **Header Polish & Dynamic Elevation**: Implemented a scroll listener that transitions the navbar from airy translucent glass at the top of the hero into an elevated frosted glass bar (`bg-mgr-background/95 backdrop-blur-xl border-b border-mgr-primary/25 shadow-2xl`) on scroll.
    - **Primary Header CTA**: Added a dedicated gold-bordered **"Book Consultation"** button in the desktop header.
    - **Fixed Anchor Offsets**: Added `scroll-mt-24` to `#story`, `#showcase`, and `#contact` to prevent fixed header overlap upon anchor navigation.
    - **Bespoke Shortlist Integration in Collections**: Added a 1-click "Add to Bespoke Shortlist" toggle inside the garment details drawer on `/collections`.

---

## 4. Verification Check
- [x] Code edits applied
- [x] Lint check (`npm run lint` — 0 errors, 0 warnings)
- [x] Production build check (`npm run build` — 11/11 routes compiled successfully in Turbopack)
- [x] Live heartbeat ping verified
- [x] TanStack Query caching and cache invalidation verified
- [x] Dynamic WhatsApp routing verified
- [x] Clickable navigation and openable drawers verified
- [x] Custom inline validation across all 5 forms verified (zero browser default bubbles or native alerts)
- [x] Interactive Bespoke Shortlist and Client Concierge drawers verified
- [x] Navbar scroll elevation and anchor offsets verified
