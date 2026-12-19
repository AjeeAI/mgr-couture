# MGR Couture

Website and staff admin for MGR Couture. Next.js 16, Supabase (data and sign-in), Cloudinary (photos).

## Run it

```bash
npm install
npm run dev
```

`.env.local` needs:

| Variable | Purpose |
|:--|:--|
| `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_ANON_KEY` | Supabase project |
| `NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME`, `NEXT_PUBLIC_CLOUDINARY_UPLOAD_PRESET` | Photo uploads |
| `CRON_SECRET` | Protects `/api/cron/keep-alive` (set it in Vercel too) |
| `NEXT_PUBLIC_SITE_URL` | Public address, e.g. `https://example.com`, for link previews and the sitemap. Falls back to the Vercel production domain |

## Database

Put your admin email at the top of `supabase/setup.sql`, then run it in the Supabase SQL Editor. It limits the admin to listed staff, lets visitors send but never read inquiries, adds inquiry status tracking, and adds optional fabric and making time details to garments.

To add another staff member: create their account in Supabase > Authentication, then run
`insert into public.admins select id from auth.users where email = 'person@example.com';`

## How it fits together

- `components/PublicPage.tsx` frames every public page and loads the catalog and contact details on the server (refreshed every 5 minutes, and immediately after an admin edit).
- `components/ContactForm.tsx` is the only inquiry form; `lib/inquiry.ts` holds its validation, saving and WhatsApp message.
- `components/ui/Drawer.tsx` is the only slide-over panel. Keep drawers outside `<header>`: its blur effect traps them.
- `lib/image-loader.ts` has Cloudinary resize and compress every photo.
- An order is an inquiry whose status is "In production" or "Completed".
