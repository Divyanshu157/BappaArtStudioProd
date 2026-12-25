# Bappa Art Studio gallery

Use Node 22.12+ and npm. Run `npm ci`, then `npm run dev`. The original 24 products work without cloud settings. Their text and stable links live in src/data.ts. `npm run images` generates WebP files under public/media-v1 from originals and runs automatically before development and builds. Keep originals as backups. Never serve the repository root as the site. Deploy dist only.

## Connected studio project

The Free project bbdxfiokppkdbhzskqgn already has the gallery schema, policies, and 48 verified public WebP files. Do not rerun setup.sql or migrate these files again. Finish Google configuration in steps 2 and 3 below. Use https://bbdxfiokppkdbhzskqgn.supabase.co/auth/v1/callback as the Google redirect URI. Use http://localhost:3000/admin for local sign-in and set the same three public environment variables from .env.local on Vercel before deployment.

## Setup for a fresh project

1. Create a dedicated [Supabase Free project](https://supabase.com/dashboard). Run [supabase/setup.sql](supabase/setup.sql) once in SQL Editor. It creates the public artwork bucket and product table. Only the two approved Google identities can publish. Keep this project separate from other apps with broader storage policies.
2. In Authentication, enable only Google, disable email/password, anonymous sign-in and manual linking. Allow new Google sign-ins so the two admins can sign in for the first time. Other users can authenticate but cannot publish. Follow [Google OAuth setup](https://supabase.com/docs/guides/auth/social-sign-in/auth-google). Create a Web OAuth client with the site's origin and http://localhost:3000 for development. Add the exact Supabase callback URL from the Google provider panel to Google authorized redirect URIs. Put the client ID and secret in Supabase only. In Google testing mode include both admins as test users.
3. Set Supabase Site URL to https://www.bappaartstudio.com and add https://www.bappaartstudio.com/admin and http://localhost:3000/admin to the redirect allowlist. Add any other deployment's exact admin URL if needed.
4. Create a private .env.local with the project URL (no trailing slash), publishable key and temporary secret from Supabase. Keep VITE_CLOUD_IMAGES false until migration succeeds.

```dotenv
VITE_SUPABASE_URL=https://PROJECT_REF.supabase.co
VITE_SUPABASE_PUBLISHABLE_KEY=sb_publishable_REPLACE
VITE_CLOUD_IMAGES=false
SUPABASE_SECRET_KEY=sb_secret_REPLACE
```

5. Run `npm run images:upload` locally. It writes 48 files to artwork/collection-v1, replacing only matching paths. Check the response count and open a sample at /storage/v1/object/public/artwork/collection-v1/ganesh-g1-small.webp on the Supabase URL. Remove the secret from .env.local and revoke the temporary key. Never put it in Vercel, source control, chat or a VITE_ variable.
6. Set VITE_CLOUD_IMAGES=true locally and add only the three VITE_ variables in Vercel. Restart dev or rebuild and redeploy. The cloud build keeps branding, portraits and banners on the website and excludes all product files. Switch the flag back to false and rebuild to serve the original collection locally again. New uploads always require Supabase.
7. Visit /admin directly. Sign in with Google, select a photo, type the name, size, price in INR and an existing or new category. Publishing a product creates its category in the gallery automatically. A new upload is public immediately on the next gallery load. Verify the product link in a signed-out browser and verify another Google account cannot access the form. There is no public navigation link to the admin page.

## Checks and limits

Run `npm test` for the local PostgreSQL policy tests with simulated auth and storage tables, `npm run lint` for TypeScript and `npm run build` for production. Test OAuth and bucket writes separately in the connected project.

WebP is lossy. Existing product detail images retain their original dimensions. New uploads generate a detail image up to 2560 pixels on the long edge and a preview up to 480 pixels wide. Keep original upload files separately for printing. Use new paths for replacements because cloud files are cached for a year.

Monitor storage and bandwidth on the [Free plan](https://supabase.com/pricing). Free projects can pause after a week of inactivity. While paused, remote images, uploads and new catalog entries may be unavailable.

### Dashboard upload option

Instead of using a secret key, create collection-v1 in the artwork bucket through the Supabase dashboard and upload all 48 WebP files from .gallery-upload/flat into it. The category is included in each filename. The local staging copy is under .gallery-upload and excluded from Git and production builds.

With the public URL and publishable key set, run `npm run images:verify` before enabling cloud images. This checks anonymous catalog access and compares the downloaded WebP files byte for byte with the local copies.

## Studio inquiries

Contact and product quote requests go directly to Web3Forms. No Supabase table or function is needed for inquiries.

1. At https://app.web3forms.com/ verify sharmapriyanshi584@gmail.com and create a free form. Set the shortest available retention period in the form settings if you want to minimize third-party storage.
2. Set VITE_WEB3FORMS_ACCESS_KEY in .env.local and in the Vercel project to the public form access key. Do not use a login code or private API token.
3. Restart dev or rebuild and redeploy. Test /contact#commission-form and a product quote, verify receipt in Gmail, and check that Reply targets the customer.

The Send request button appears when the key is configured. The confirmation means the provider accepted the request. The studio should check its spam folder if a message is missing. When the key is absent or delivery fails, visitors can open a prefilled email draft. WhatsApp remains available separately. Both draft options require the visitor to send from their own app.

## Manage products

For an existing gallery, apply [product-deletion.sql](supabase/product-deletion.sql) once in the Supabase SQL Editor. For a fresh database, run setup.sql first. The additional migration grants only verified studio admins the deletion actions and does not delete any records by itself.

Sign into /admin, scroll to Manage products, search for a sculpture, and confirm Delete after checking the name, photo and dimensions.

- Original collection entries are identified by their fixed IDs 1–24. Removing a listing excludes it from the public catalog and its detail page. The source files and shared images used in the site's banners are retained. Use Removed originals to restore a listing. Keep the original IDs stable.
- New uploads are permanently deleted. Once Supabase confirms the exact listing was removed, the app removes both associated uploads through the Storage API. If storage fails, use Retry photo removal before leaving the page.
- Reload the gallery to see changes in another tab. A missing migration disables deletion without blocking publication or viewing products.

Run npm test for the database tests. They run entirely against an in-memory database with simulated authentication and storage records.
