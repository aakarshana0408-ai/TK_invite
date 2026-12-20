# Thirumaran & Keerthana — Wedding Invitation

A seven-section, responsive React/Vite invitation. All fonts and illustrations are served locally. No tracking, backend, or external image service is required.

## Run locally

Requires Node.js 22.12+ (Node 24 recommended).

```sh
npm ci
npm run dev
```

## Wedding information

Edit `src/config.js` for names, dates, venue details, reception information, text, and optional music. The wedding begins **11 February 2027 at 8:30 AM in Sri Lanka (UTC+05:30)**. The countdown uses the absolute timestamp, recomputes each second, and continues correctly after refreshing. The calendar download uses UTC to preserve the correct time in every guest's calendar.

The supplied text is implemented in seven sections: Welcome, The invitation, Our wedding, Receptions, Save the date, The venue, and With love. The opening names are exactly `திரு & கீர்த்தி`; no other Tamil text appears in the invitation.

### Confirm the map pin

The current `wedding.venue.mapsUrl` is explicitly a Google Maps **venue search**, not a verified location. Replace that URL with the supplied exact Google Maps link, then set `isVerified: true`. The QR code, clickable QR image, directions button, and calendar description all use this one value. The QR code is generated locally with a four-module white quiet zone.

### Welcome, cinematic intro and wedding music

The initial entrance displays only the unchanged transparent golden TK monogram and a small rectangular play button, centred together on the existing creamy ivory background. The button contains a play triangle and the word ?Play?; there is no other visible text or decoration. The monogram has a subtle shimmer and the button fades in; reduced motion displays both immediately. This screen is isolated in `src/components/intro/WelcomeEntrance.jsx` and `welcome.css`. The seven invitation pages, including Page 1's existing KT artwork, are unchanged.

The play button requests video and audio playback in the same user interaction. Its accessible label is “Begin invitation”; its visible label is ?Play?. The supplied `Tamil_wedding_invitation_intro_v…_66b51292_720p.mp4` is copied unchanged to `public/videos/wedding-intro.mp4`; it stays muted, plays once, and crossfades into Page 1. Its poster uses the exact first frame, and versioned asset URLs avoid stale media caches. Skip Intro does not affect the music.

The supplied **Endhayya Saami (Violin Cover)** soundtrack is extracted from the provided video, starting at **00:10 and continuing to the source end**, and saved as **`public/audio/wedding-music.mp3`**. The browser starts at the beginning of this trimmed asset, so no extra half-second is skipped. The existing looping behaviour repeats this selected portion. Media checksums and source details are recorded in `scripts/wedding-media.json`; `scripts/replace-wedding-media.py` prepares the MP3, original intro copy and first-frame poster. The soundtrack is served locally; no YouTube player or stream is used. If it is removed, controls remain disabled without making a broken audio request. Browser test tones are never used as the wedding soundtrack.

One root audio element preloads during the welcome screen, starts on the play-button tap, loops, and remains mounted across all seven pages. The floating upper-right control reports actual playback state, preserves position on pause/resume, and offers retry after playback failures. Page 7's royal magenta and metallic gold footer contains sharing and “— by Nyra Invites —” branding; it has no music control. `tests/browser/music.spec.js` checks the actual supplied MP3; fault and loop-backend tests also use a separate generated test tone. Physical iPhone/Android testing remains a deployment check.

## Production and Vercel

```sh
npm run build
npm run preview
```

Import this folder as a Vercel project. `vercel.json` sets the Vite build command and `dist` output directory. The invitation runs without environment variables. This project has been prepared for deployment; publishing requires a Vercel account/project and has not been performed.

The closing page's Share Invitation button opens the device share sheet when available, otherwise copies the public invitation link. Clipboard permission failures fall back to selection-based copying, then a selectable link for manual copying. Sharing uses `VITE_PUBLIC_INVITATION_URL` when supplied, otherwise `VITE_SITE_URL` or the current public page; local development addresses are never shared. No public URL is required in environment variables when guests open the deployed site directly.

After choosing the public domain, set `VITE_SITE_URL` to that full HTTPS URL in Vercel's Environment Variables and rebuild. Vite automatically generates absolute social image URLs, `og:url`, and a canonical link. See `.env.example` for local setup. Verify the preview in WhatsApp after publishing. A local share image and a custom wedding favicon are included. To regenerate the share image after editing names or venue:

```sh
node scripts/social-preview.mjs
```

## Verification

```sh
npm test
npm run test:browser
node scripts/review-responsive-site.mjs
python scripts/create-responsive-review.py
```

The browser suite checks every section at 360 x 640, 375 x 667, 390 x 844, 393 x 852, 412 x 915 and 430 x 932 in desktop Chromium, Android Chromium and iPhone WebKit. It verifies readable complete layouts, no nested scrolling, original text, rendered QR scanning, calendar download, countdown stability, repeated native navigation, short entrances, observer failure, reduced motion and enlarged-text reading. Chromium also receives trusted fast and slow touch input. A separate WebKit context checks native wheel scrolling at phone width. Install browsers with `npx playwright install chromium webkit` if needed.

Mobile WebKit cannot inject wheel or continuous trusted swipe gestures through Playwright. Its mobile suite uses native keyboard and fragment navigation; it does not claim to simulate physical iPhone swipes. Physical-device and WhatsApp browser testing remain unavailable locally.

Current captures and the 42-screen gallery are in `design/responsive-website/`. The frontend audit, before-state source styles, production asset review sheet and source limitations are in `design/architecture-audit/`. Earlier poster comparison artifacts are historical.

## Layout, artwork and animation

All seven sections have normal responsive HTML layouts with dynamic viewport units, Grid/Flexbox, readable type and safe-area spacing. No full invitation poster, fixed invitation canvas, sentence image-font, inpainted page background or composition scaling is used. Base, component and motion styles have explicit CSS layer ownership instead of a stack of legacy overrides.

The active source artwork lives in `public/assets/invitation/`. Regenerate it with Python, Pillow, NumPy and OpenCV:

```sh
python scripts/prepare-composite-art.py
```

The decorative upper frames retain complete source jasmine, leaves, lotus buds, pink branches, carved arches and original lighting. Separate bell bodies connect to the original chains. The opening scenery remains one cohesive source scene, preserving the temple, peacock, deities, elephant, ground and shadows. The family garden preserves the lamp, bowls, flowers, petals and kolam. Desktop uses complete side garden groups and a central floor so the artwork does not overlap live family names. Every asset is reviewed against ivory and a contrasting surface in `design/architecture-audit/production-assets.jpg`.

The exact original K and T, wreath and feather reveal independently. Tamil calligraphy retains an accessible HTML h1. Page 3 also retains the original Our Wedding lettering within an accessible h2. Other text uses ordinary local web fonts; Families uses Great Vibes in antique gold. Content is visible by default. Optional entrances finish in about one second, with a slightly longer signature reveal; Page 3 has a coordinated 1.95-second sequence. They run once, do not restart during scrolling, and never lock navigation. Reduced-motion preferences disable animation. Original source edges that are clipped or occluded remain at scene boundaries; missing outer artwork has not been invented.

Page 3 is isolated in `src/components/wedding/`. Its source-only decorative extracts live in `public/assets/wedding/`, with the supplied reference retained at `design/wedding/reference.png`. Run `python scripts/prepare-wedding-art.py` to prepare the transparent portraits, original lettering, temple, Ganesha, complete hanging arrangements, floral corners and ornaments. The text, names, date, timing and venue remain responsive HTML. Run `node scripts/review-wedding.mjs` against the local preview to refresh `design/wedding/review.html`, including Chromium/WebKit captures and viewport measurements. This section adds no scrolling handlers.

## Native section navigation

Page 4 is isolated in `src/components/receptions/`. Its real HTML headings and reception details remain in two columns on mobile. Original decorative extracts are in `public/assets/receptions/`; `python scripts/prepare-reception-art.py` recreates them from `design/receptions/reference.png` without generating replacement artwork. The doorway, plants, flowers and kalash keep their source coordinates, with separate jasmine, banana-leaf and floor-kolam layers for restrained animation. Run `node scripts/review-receptions.mjs` to refresh the reference comparison and Chromium/WebKit viewport checks at `design/receptions/review.html`.

`main.invitation-experience` is the only vertical scroll container. The browser handles touch momentum, wheel input, keyboard scrolling and section shortcut links. Its flex children inherit the available viewport height and use mandatory snapping with a stop at every section. The Explore link requests one smooth scroll on this container to Page 2; it retains a fragment-link fallback. No custom touch/wheel cancellation, animation-driven scroll writes or resize position restoration remains. A layout observer releases snapping only when actual content exceeds the viewport, allowing enlarged text and exceptionally small screens to scroll naturally. Opening artwork fits its allocated row without distortion; compact spacing preserves full-width scenery on shorter phones.

The countdown updates only its own content and cannot change scroll position. All wedding information remains in `src/config.js`; the approved remaining-section illustrations remain in `src/components/Ornaments.jsx`. Vercel production output is generated by `npm run build`. Deployment has not been performed.
