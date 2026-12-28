# Poeage Nexus website

Corporate website, lead forms and admin area for Poeage Nexus, a brand of Poeage Technology Private Limited.

- `frontend/`: React 19, Vite, Tailwind CSS, Framer Motion, GSAP, Three.js (React Three Fiber). Every public page is rendered to static HTML at build time.
- `backend/`: Express REST API, PostgreSQL through Prisma, private résumé storage, email notifications.
- `e2e/`: browser tests of the finished build.

JavaScript only, no TypeScript.

## Run it on your computer

You need Node.js 22.12 or newer. You do not need to install PostgreSQL: a local copy is downloaded with the packages.

```bash
npm run setup     # installs packages, creates .env files, database, tables and launch articles
npm run dev       # database + API + website; Ctrl+C stops all three
```

| | Address |
|---|---|
| Website | http://localhost:5173 |
| Admin area | http://localhost:5173/admin |
| API health check | http://localhost:4000/api/health |

### Create an administrator

`npm run dev` must be running, because the account is stored in the database.

```powershell
# Windows PowerShell
cd backend
$env:ADMIN_EMAIL="you@example.com"; $env:ADMIN_NAME="Your Name"; npm run admin:create
```

```bash
# macOS, Linux, Git Bash
cd backend && ADMIN_EMAIL=you@example.com ADMIN_NAME="Your Name" npm run admin:create
```

A strong password is generated and shown once. Running the command again for the same email resets the password. Further users are added in the admin area under Users.

| Role | Can use |
|---|---|
| Super admin | Everything, including users and deletion |
| Recruiter | Employer enquiries, candidates, résumés, vacancies, messages |
| HR manager | HR consultations, messages |
| Editor | Articles, newsletter subscribers |

## Settings

All settings are environment variables, described in [backend/.env.example](backend/.env.example) and [frontend/.env.example](frontend/.env.example). Never commit `.env`. Anything starting with `VITE_` becomes public.

Contact details, WhatsApp, social profiles and analytics appear on the site **only after you set them**. Until then they are hidden, so the site never shows an unverified detail. Rebuild the website after changing a `VITE_` value.

### Email

Enquiries are sent to `NOTIFY_EMAILS` (poeagenexus@gmail.com), and people who fill in a form get a confirmation. Sending needs a Gmail app password; until it is set, enquiries are only saved in the admin area.

1. Sign in to poeagenexus@gmail.com and turn on 2-Step Verification.
2. Create an app password at https://myaccount.google.com/apppasswords.
3. Put it in `backend/.env` as `SMTP_PASS=`, and in the host's settings for production.
4. Run `npm run mail:test` in `backend/`, then restart the API.

## Edit the content

| What | Where |
|---|---|
| Articles, vacancies | Admin area |
| Founder, company facts | `frontend/src/data/company.js` |
| Social media links | `VITE_FACEBOOK_URL`, `VITE_INSTAGRAM_URL`, `VITE_X_URL`, `VITE_LINKEDIN_URL`, `VITE_YOUTUBE_URL` in `frontend/.env` |
| Service pages | `frontend/src/data/services/` |
| Company text, FAQs, industries, process, legal pages | `frontend/src/data/` |
| Colours, type, spacing | `frontend/src/styles.css` |
| Logo | `frontend/public/brand/` (`logo-light.svg` is for dark backgrounds), and the icons in `frontend/public/` |

New articles and vacancies appear on the site immediately. They enter the static HTML and the sitemap at the next website build; see "Rebuild after publishing" below.

## Database

The schema is in [backend/prisma/schema.prisma](backend/prisma/schema.prisma). Run these in `backend/`:

```bash
npm run db:migrate -- --name what_changed   # after editing the schema: creates and applies a migration
npm run db:deploy                           # applies existing migrations (production)
npm run db:seed                             # adds the launch articles if they are missing
```

Prisma is pinned to 6.19.3. Upgrade it on purpose, not automatically: version 7 changes how the client connects.

## Test

```bash
npm run lint
npm run test:api     # API: validation, security, uploads, roles
npm run build
npm run test:e2e     # needs Google Chrome or Microsoft Edge
```

Both test suites start their own temporary database, so your data is not touched. The browser suite opens every page at three widths and checks for errors, overflow, accessibility (WCAG 2.2 AA rules in axe), metadata, structured data and broken links. It also submits every public form, follows a vacancy from publication to résumé download, and tests the phone interface (bottom bar, services sheet, tap-to-add skills), and checks that phones never download the 3D library and reduced-motion users get no animation canvas.

`npm --prefix frontend run preview` serves the finished build at http://localhost:4173 with the production security headers.

## Deploy

The website goes to Vercel. The API and database go to a Node host; [render.yaml](render.yaml) is ready for Render. Visitors only ever talk to the website address: Vercel forwards `/api/*` to the API, so admin cookies stay on one domain.

1. **Résumé bucket.** Create a private S3-compatible bucket (Cloudflare R2, AWS S3 or similar) with public access off, and an access key limited to it. Do not use local storage on hosts that clear their disk at every deployment.
2. **API and database.** Push the repository to GitHub. In Render choose New > Blueprint and select it. Fill in the requested values; `SITE_ORIGINS` is the final website address, for example `https://www.example.com`. Migrations run before each deployment.
3. **First data.** From your computer, with `DATABASE_URL` set to the external database address, run `npm run db:seed` and `npm run admin:create` in `backend/`. Allow your IP address in the database settings for this, then remove it.
4. **Website.** In Vercel import the repository with **Root Directory** `frontend`. Add the API address as the first entry of `rewrites` in [vercel.json](frontend/vercel.json): `{ "source": "/api/:path*", "destination": "https://<your API>/api/:path*" }`. A production build stops with an error until this is done, because the forms would not work. Set `VITE_SITE_URL` (final address), `PRERENDER_API_URL` (the API address) and the contact values from [.env.example](frontend/.env.example). Deploy, then add the domain.
5. **Check.** Send one test enquiry and one test résumé, find both in the admin area, download the résumé, then delete them. Check that the notification email arrived.

On another host, run `npm ci --include=dev && npx prisma generate`, then `npx prisma migrate deploy`, then `node server.js`.

**Rebuild after publishing.** Create a Deploy Hook in the Vercel project settings and open its address after publishing, or on a daily schedule. This adds new articles and vacancies to the static HTML and the sitemap.

**Proxies.** `TRUST_PROXY` is the number of proxies between the visitor and the API. If it is too low, all visitors share one rate limit. If it is too high, visitors can fake their address. The value 2 is meant for Vercel in front of Render; confirm it after deploying. Run `curl -si -H "X-Forwarded-For: 1.2.3.4" https://your-site/api/health` a few times with different made-up addresses. The remaining count (`r=`) in the `RateLimit` header must keep falling. Then open the same address from another network: it must have its own count.

**More than one API server.** Rate limits are counted in memory, per server. Add a shared store to `express-rate-limit` before running several.

### Search and analytics

- **Search Console:** add the property, put the HTML-tag token in `GOOGLE_SITE_VERIFICATION`, rebuild, verify, then submit `/sitemap.xml`.
- **Analytics:** set `VITE_GA_MEASUREMENT_ID`. Google Analytics loads only after the visitor accepts it. Turn off "page changes based on browser history events" in GA4's enhanced measurement, because the site reports page views itself. Successful forms are sent as `generate_lead`.

## Security in short

- Admin sessions are random tokens in HttpOnly cookies, stored hashed, with a CSRF token on every change. Passwords use scrypt; five wrong attempts lock an account for 15 minutes.
- Every input is validated on the server. Public forms are rate limited and record consent.
- Résumés must be real PDF or DOCX files up to 4 MB. They get a random name in private storage and are sent only to signed-in users with permission. Each download is logged. Files are not scanned for viruses, so open them with care.
- The API and the website send strict security headers, including a content security policy.

## 3D and performance

The scenes are built in code, so there are no GLB models or large textures to download. The globe uses a 3D scene on capable desktops. Phones and small tablets get a light 2D globe that can be spun with a finger ([TouchSphere.jsx](frontend/src/three/TouchSphere.jsx)), without the 3D library. Slow desktops, data-saver, reduced motion and browsers without WebGL get a still image. To rebuild the globe's land points run `npm --prefix frontend run globe:data`.
