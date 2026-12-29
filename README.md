# verseVIO website

Next.js product, account, billing and support website for verseVIO Windows and its mobile remote. Documentation reviewed 27 November 2026. Repository folder names retain the legacy VerseCue name for compatibility.

## Run and validate

```powershell
npm ci
npm run dev
# Before publishing:
npm run build
```

Use `.env.example` as the configuration catalogue; copy it to ignored `.env.local` for local development. Never commit secrets. `npm run config:check` checks configuration without printing secret values. Public pages work without the account database; sign-in, billing and protected downloads require the configured backend.

## Website routes

- `/`: product overview, current desktop screenshot gallery and mobile remote introduction.
- `/features`: free presentation tools and optional AI assistance.
- `/download`: Windows availability and link to mobile downloads; macOS/Linux coming soon.
- `/remote`: Android APK availability, free/paid feature distinction, installation, QR pairing and troubleshooting. iPhone/iPad installation is coming soon.
- `/docs` and `/docs/[slug]`: operator guides; `/support`: assistant, troubleshooting and ticket entry points.
- `/pricing`, `/account`: plans, verified payment, account and desktop access management.
- `/releases`, `/about`: release information and product background.
- `/admin`: protected administration, analytics, users/organisations, subscriptions, support and email delivery.

The navigation, home page, Downloads and footer all link to Remote. No public installer asset URL is embedded in page markup.

## Downloads and release configuration

Sign in with a free account and complete the organisation profile to download. Both free and paid accounts can use mobile presentation control. AI transcription, detection, note generation and phone microphone input require paid or administrator-granted AI access on the desktop.

Configure on **Vercel**:

| Variable | Purpose |
| --- | --- |
| `WINDOWS_DOWNLOAD_URL` | Actual HTTPS Windows installer origin, also used for availability checks. |
| `MOBILE_ANDROID_DOWNLOAD_URL` | Actual HTTPS APK origin, also used for Android availability/metadata. |
| `DOWNLOAD_GATEWAY_URL` | Deployed HTTPS download Worker origin with trailing `/`. |
| `DOWNLOAD_GATEWAY_SECRET` | Same random secret (at least 32 characters) stored on the Worker. |
| `NEXT_PUBLIC_SITE_URL` | Public website origin for metadata and links. |

On the **download Worker**, configure `WEBSITE_URL`, both installer origin URLs and the matching secret. Deploy using `tools/download-gateway/wrangler.toml`. Read [protected download deployment and analytics](DOWNLOAD-GATEWAY-AND-ANALYTICS.md) for exact setup, private-origin limitations and authenticated updates. Redeploy after configuration changes. Missing installer URLs produce honest unavailable states rather than broken download links.

Windows uses `/api/download/windows`; Android uses `/api/download/mobile`. The account-checked route begins a short-lived, browser-bound gateway flow. Keep origin URLs server-side. A public GitHub release is still publicly accessible at its origin; an installer can also be copied after download.

Publish a new APK at an immutable origin and update `MOBILE_ANDROID_DOWNLOAD_URL` in Vercel and the Worker. `MOBILE_RELEASE_ID` can identify the release explicitly. Desktop download QR metadata refreshes periodically; it opens the account download page, not the pairing connection or origin asset. Do not confuse the download QR with the short-lived desktop pairing QR.

## Desktop account and AI access

One account covers the free workspace and all AI models. Desktop sign-in opens the website in the browser and synchronizes the account's paid or administrator-granted entitlement back to the desktop. Signing in alone does not purchase AI access. Computer limits and signed offline leases still apply. Revocation reaches an offline computer on reconnect or signed lease expiry, not instantly.

Keep existing production signing/model keys compatible with installed builds. Do not generate new keys merely to resolve a configuration error. See [desktop licensing and release setup](../VerseCue/docs/licensing-and-release.md) and [rollout](../VERSEVIO-ROLLOUT.md). Admin complimentary grants can cover approved users/organisations; use the admin controls and audit trail.

## Database and billing

```powershell
npm run db:migrate:check
npm run db:migrate
```

Use Node.js 20.12+ and the intended PostgreSQL `DATABASE_URL`; no local `psql` installation is required. Run **all current numbered migrations**, not only the first licensing migrations. The dry run validates statements locally; the real command changes the configured database. Configure hosting secrets separately.

- [Paystack, Resend, jobs and analytics](docs/billing-email-analytics.md)
- [Admin pricing](docs/admin-pricing.md)
- [Subscription lifecycle](docs/subscription-lifecycle.md)
- [Email templates](docs/email-templates.md) and [delivery troubleshooting](docs/email-troubleshooting.md)

Paystack access is granted only after server verification; webhook processing and subscription checks remain authoritative. Use test credentials for payment rehearsals. Email needs Resend credentials and a verified sending domain; queued messages are not proof of delivery.

## Support, reports and PWAs

[Support workflow](docs/support-workflow.md) covers account-owned complaints, assistant chat, ticket tracking, replies and admin notifications. Anonymous conversation is available, while account actions require sign-in. [Admin/Support PWAs](docs/admin-support-pwa.md) use existing authentication; private data remains network-only. No PWA-specific secret is required.

Tester audio/transcripts are saved locally for review and intentional sharing. Public screenshots and usage metrics must not contain private church recordings or account secrets. Downloads count authorised requests, not completed installations; random installation IDs estimate devices, not unique people. Client-reported tier is analytics, never an entitlement grant.

## Screenshots and product content

`app/components/DesktopWorkspace.tsx` presents real Avalonia captures from the 26 November local validation: Studio dashboard, preview highlighting and text/banner controls. `public/screenshots/studio-dashboard.png`, `preview-highlighting.png` and `text-banners.png` contain isolated demonstration data. Captures are clearly labelled development UI and may be newer than the published installer; they do not claim measured speech accuracy. The small test Bible library does not represent the bundled full library.

`lib/product.ts` and `lib/guides.ts` supply feature/guide copy. The home page includes `MobileRemote`; `/remote` and the Windows page reuse account-aware download controls. Current artwork is served by the shared Logo component (`public/versevio-*`); keep internal identifiers stable for existing installations.

## Checks

```powershell
npx tsc --noEmit
npm run test:downloads
npm run test:pwa
```

The focused browser check `node tools/check-product-pages.cjs` verifies the current gallery, Remote/download navigation, protected Android download handling and responsive widths. Set `VERSECUE_TEST_URL`, `PLAYWRIGHT_MODULE` and `PLAYWRIGHT_CHROMIUM_EXECUTABLE` when needed. The older `tools/verify-web.cjs` includes historical campaign/branding assertions and is not the current release acceptance suite.

Other `test:*` scripts in package.json cover licensing, billing, organisations, webhooks, email, support, installation analytics and updates. Browser capture is not physical Android/iPhone testing. This documentation update does not publish an APK, rebuild the Windows installer, migrate production or deploy the website.

## Dashboard downloads

Windows and Android downloads live at `/account/downloads`, linked from the account sidebar and overview. Public Download/Remote pages direct users there. The stable `/account/mobile-download` QR destination redirects inside the dashboard. Free account sign-in and organisation completion are still required.

Downloads open a separate secure transfer tab so gateway redirects or failures never replace the dashboard. This top-level context preserves the existing browser-bound, SameSite-cookie handshake without proxying large files through Vercel or weakening gateway checks. A blocked popup offers an explicit Continue secure download link. Download preparation errors stay on the dashboard. No Worker deployment change is required.

Download origin URLs must survive release rotation. Set `WINDOWS_DOWNLOAD_URL` in Vercel and Cloudflare to `https://github.com/Oluwatadel/VerseCue_web/releases/latest/download/verseVIO-Setup-win-x64.exe` and `MOBILE_ANDROID_DOWNLOAD_URL` to `https://github.com/Oluwatadel/VerseCue_web/releases/latest/download/verseVIO-Remote.apk`. The protected gateway still requires account authorisation; these are server-side origins. Wrangler declares these stable aliases so deployment cannot retain a deleted release tag. Customer downloads also migrate old origins from this repository to the current stable asset names. Native update verification continues to check the signed installer hash.


## Seasonal appearance
Admin → Appearance is the only seasonal editor. Its protected API saves a revisioned policy in PostgreSQL; public pages and desktop apps read the cosmetic policy from GET /api/site/appearance. Public visitors and desktop operators have no seasonal selector. The former public seasonal banner is removed entirely. Christmas adds a cap to verseVIO logos. Automatic Christmas runs December 1–January 6 and returns to default on January 7. Manual seasons stay until the administrator changes them. Base desktop themes and audience content are preserved.

Before deploying, run `npm run db:migrate` against the configured website database to add `020-site-appearance.sql`. No new environment variables are needed. Website clients refresh every five minutes and on focus; desktop clients every two minutes and on focus. A last-successful cosmetic policy is cached locally for offline use. This is separate from account/subscription entitlements. Run `npm run test:appearance` and `npm run test:migrations` for validation.


## Browser sign-in options
`/login` offers separate User and Admin login entry points. These roles use independent cookies and can coexist. Two different user accounts can be used concurrently through separate browser profiles or a normal and private window. Ordinary tabs in one profile share the user session; this update does not add per-tab user sessions or store authentication tokens in local storage.

## Seasonal branding and online year

Admin → Appearance manages Default, automatic Christian seasons, Christmas, New Year, Advent, Lent, Easter and Pentecost. Each season includes a distinct static logo ornament and complementary accents; Default restores normal branding. Automatic New Year takes priority December 31–January 3 inside the existing Christmas window (December 1–January 6). The connected website supplies `serverTime`; older servers can supply the HTTP Date header. New Year shows the coming year during December and the current year afterward. Offline clients retain their last verified calendar value. This cosmetic clock never changes licensing or subscription expiry.

Website migration `021-newyear-appearance.sql` expands only the appearance-mode constraint. It is registered in the normal migration runner; it was applied separately to the configured database without changing the published season. No new environment variable or calendar API key is required. Website deployment and updated desktop/mobile builds are needed to deliver the new visuals to installed clients.

### Paystack webhook signing secret
Set `PAYSTACK_WEBHOOK_SIGNING_SECRET` in hosting to the complete `whsec_` value for the matching Test/Live mode, then redeploy. Keep `PAYSTACK_SECRET_KEY` for server API calls. The webhook verifies the raw body using `Paystack-Signature`, including its timestamp with a 300-second tolerance. A supplied invalid modern signature is rejected without fallback. Older events without that header retain legacy `x-paystack-signature` verification while migrating. During rotation, optionally set `PAYSTACK_WEBHOOK_SIGNING_SECRET_PREVIOUS` until Paystack's overlap period expires, then remove it. Never expose these values to the browser or commit them.

### Payment operations and support messaging
Admin → Payments lists all stored checkout orders and renewal receipts with server-side status, mode, date and customer filters and pagination. History preserves observed checkout/verification outcomes; old activity has no retroactive detail. Check status verifies a known transaction with Paystack. Sync unresolved checks three older unresolved orders per action; the authenticated daily job checks two per run. A failed/abandoned outcome is recorded only when verified with Paystack. Unknown or timed-out outcomes remain unconfirmed, and a later verified success can still activate once. Historical attempts not recorded by verseVIO cannot be reconstructed automatically. The Paystack connection panel and external dashboard link are removed.

The saved server pricing sets every checkout amount. The customer must submit the displayed integer quote, which is checked against current server pricing; verified amount, currency and account must match the stored order. Existing orders retain the agreed price.

Admin → Support can start an email conversation with a registered customer or reply to a chatbot/dashboard complaint. Public replies appear in the customer ticket and Assistant conversation; the agent may also queue email. Delivery reports distinguish queued mail from provider acceptance. Customers may optionally provide an international WhatsApp number with their complaint. Support prepares a ticket-linked draft and opens WhatsApp to review/send; the app does not claim WhatsApp delivery or import its incoming messages. No WhatsApp API credentials are required for this manual option.

Run `npm run db:migrate` before deploying this change (migration 022 adds the observation history and optional ticket contact number). Existing licences, receipts and agreed prices are retained.
