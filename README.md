# Chutxani

Chutxani is a mobile-first anime discovery and episode app built from the provided AniTeams source. The interface uses a soft white-and-pink liquid-glass visual system; the Android app is a Capacitor wrapper around the deployed Next.js application so the existing server-side episode and player APIs remain available.

## What works in this repository

- Live anime discovery, title search, genre filters, trending/popular/top-rated lists, and airing schedule data from AniList.
- Existing anime detail, episode-guide, watch, player, AniList connection, bookmarks, and resume-watching routes from the supplied source.
- A responsive progressive web app with Chutxani branding and generated launcher art.
- An Android project and a GitHub Actions workflow that creates a downloadable debug APK on pushes to `main` or `master`, and on manual workflow runs.

Episode listings and playback still depend on the source project's Next.js API routes and the external data/provider services configured below. A static APK cannot run those Node server routes on the device, so deploy this repository as a Next.js app and connect the Android wrapper to that HTTPS deployment.

## Run the web app

Use Node.js 20 or newer:

```bash
npm ci
cp .env.example .env.local
npm run dev
```

Open `http://localhost:3000`. The discovery screen and AniList-backed search use the built-in `/api/discover` route. For source-backed episode lists and streams, set up a compatible Consumet API and HiAnime mapper service:

```dotenv
NEXT_PUBLIC_CONSUMET_BASE_URL=https://your-consumet-service.example
NEXT_PUBLIC_HIANIME_MAPPER_URL=https://your-hianime-mapper.example
NEXT_PUBLIC_DEPLOYMENT_URL=https://your-chutxani-deployment.example
NEXT_PUBLIC_ANILIST_CLIENT_ID=your-anilist-client-id
ANILIST_CLIENT_SECRET=your-anilist-client-secret
FIREBASE_WEB_API_KEY=your-firebase-web-api-key
FIREBASE_SERVICE_ACCOUNT_KEY={"type":"service_account", ...}
```

Enable Firebase Authentication's Email/Password provider first. Keep the Firebase service account and Web API key in server-side environment settings; never commit the service-account JSON. Firebase email/password sign-in is verified through Identity Toolkit, then exchanged for a seven-day signed, HttpOnly session cookie. Personal-data APIs derive the Firebase UID from that verified cookie and ignore caller-supplied UID values. Without both Firebase variables, catalog discovery remains available, but sign-up, sign-in, and Firebase-backed endpoints are unavailable. Add rate limiting/abuse protection before enabling public account registration.

## Build the Android APK with GitHub Actions

1. Deploy the Next.js project to an HTTPS-capable host (for example, Vercel) and configure the server-side environment variables above on that host.
2. In the GitHub repository, open **Settings → Secrets and variables → Actions → Variables** and add `CHUTXANI_WEB_URL` with the complete deployed origin, such as `https://chutxani.example.com` (no trailing path is needed).
3. Push a commit to `main`/`master`, or use **Actions → Build Android APK → Run workflow**.
4. Download `chutxani-android-apk` from the completed run's **Artifacts** section. The APK is a debug-signed build suitable for installing/testing; Play Store distribution needs a separate release-signing setup.

If `CHUTXANI_WEB_URL` is unset, CI still builds a valid Chutxani APK but it opens a setup screen explaining that a deployment URL is required. The workflow never invents or hard-codes an unconfigured server. Locally, run `npm run android:debug`; set `CHUTXANI_WEB_URL` before syncing when you want the APK connected to a deployment.

## Notes on upstream services

Episode metadata and media streams are supplied by third-party APIs/providers referenced by the upstream source. Their availability, terms, catalog coverage, and rights vary by provider and region; configure and use only services and content you are authorized to access. AniList provides catalog metadata and schedules and is not the video host.

The readable `uid` cookie is only a client-side display hint for the inherited interface; it is not accepted as account authorization. The protected APIs require the separate `__session` cookie verified by Firebase Admin.
