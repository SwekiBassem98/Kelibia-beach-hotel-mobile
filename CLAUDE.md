# Kelibia Beach — Cap Bon Kelibia Beach Hotel & SPA

Guest companion app for the 4-star beachfront Cap Bon Kelibia Beach Hotel & SPA (Kelibia, Tunisia).
Stack: Expo SDK, React Native, TypeScript (strict), Expo Router, Reanimated 4 (Expo SDK 58), Moti, Lottie, Zustand, i18next.

## Standing rules (apply to every session and every task)

1. **You are a senior mobile developer.** Animation quality and UI/UX are the top priority. Every decision should feel like an award-level hospitality product: calm, tactile, generous whitespace, no generic defaults.
2. **Every screen must have** designed entrance animations, micro-interactions, haptics, loading skeletons, and empty + error states. No screen ships with only a happy path.
3. **Animations run on the UI thread** (Reanimated — 4.x on Expo SDK 58, same worklet API as Reanimated 3), target 60fps, and never cause layout jank. Animate transforms and opacity, prefer `useAnimatedStyle` over JS-driven `Animated`, and keep worklets off the JS thread. Moti powers ambient accents (e.g. `PulseDot`) and Lottie plays the success tick in toasts on native.
4. **Strict TypeScript, small reusable components, zero hardcoded strings, zero hardcoded colors.** All copy goes through i18n (`src/i18n`, locales `fr` / `en` / `it`); all hotel content lives in typed data with localized `{ fr, en, it }` fields; all colors come from `src/theme`.
5. **Respect safe areas, large-text accessibility and reduced-motion settings.** Use `react-native-safe-area-context` insets, allow font scaling (no fixed-height text containers), add accessibility roles/labels, and gate or shorten motion when `useReducedMotion()` is true.
6. **After every task, run type-check and lint and fix everything**: `npm run typecheck` and `npm run lint`. Do not report work as done while either fails.

## Product source of truth

- `docs/hotel-data.md` holds the real hotel facts (identity, rooms, restaurants, bars, spa, activities, excursions, contacts, image URLs). Read it before changing content.
- Anything not listed there (prices, opening hours for bars/activities, menus, schedules, guest profile) is **mock data** and must stay plausible and clearly fake.
- All UI languages: French, English, Italian. English is the fallback.
- All content fields use `LocalizedText = { fr: string; en: string; it: string }` and are read through `useLocalized()` / `localize()`.

## Architecture map

- `app/` — Expo Router routes: `index.tsx` (entry gate: onboarding vs app), `onboarding.tsx` (4-slide welcome + auth CTAs), `auth.tsx` (sign in / create account), `(tabs)/home.tsx`, `explore.tsx`, `services.tsx`, `map.tsx`, `profile.tsx`, `requests.tsx` (My Requests timeline + Demo mode), `staff.tsx` (hidden Staff dashboard, opened by long-pressing the Home logo). Root `_layout.tsx` loads fonts, hydrates all stores, syncs i18n, mounts providers (Toast, RequestFlow, NotificationBanner) and the animated splash.
- `src/theme/` — colors, gradients, typography, spacing, radius, shadows, motion tokens (durations, springs, easings). Never inline hex values or magic animation numbers.
- `src/components/` — reusable UI (`Button`, `Card`, `GlassCard`, `Badge`, `Chip`, `SectionHeader`, `BottomSheet`, `Skeleton`, `AnimatedList`, `Reveal`, `AppText`, `SmartImage`, `FormField`, `AnimatedToggle`, `AnimatedSplash`, `SuccessLottie`, states, toasts, banner host, tab bar, sheets).
- `src/components/requests/` — booking & request kit (`FlowHeader`, `DateStrip`, `TimeSlotGrid`, `Stepper`, `SelectableCard`/`ChoiceTile`, `FlowCartBar`, `FlowSummary`, `FlowSuccess`, `RequestTimeline`, `RequestStatusBadge`, `RequestFlowProvider`) and `flows/` for the 8 flows: restaurant, spa, housekeeping, maintenance, minibar, roomService, sunbed, activity.
- `src/data/` — typed localized content built from `docs/hotel-data.md`, request options (spa treatments, minibar, room-service menu, housekeeping, maintenance, sunbeds, activities), onboarding slides, image manifest.
- `src/i18n/` — i18next setup, device-language detection with English fallback, AsyncStorage persistence, typed `t()` helper and `useT()` hook, `fr.ts` / `en.ts` / `it.ts`. Never hardcode visible text; add keys to all three locales.
- `src/store/` — Zustand stores persisted with AsyncStorage: `useAppStore` (language, favorites, haptics, demo error switch, explore filter), `useAuthStore` (accounts, session `user | guest`, onboarding flag), `useRequestStore` (request engine: drafts → records, timeline, demo-mode auto-advance, banner queue, sample requests).
- `src/hooks/` — `useContentLoader` (skeletons/error/retry/refresh), `useLocalized`, `useSessionProfile`, `useRequestEngine` (1 s demo heartbeat), `useRequestSubmit`, `useNowMinutes`, `useScreenStatusBar`.
- `src/lib/` — dates & relative time, validation, booking slot generators, request presentation (`getRequestPresentation`), request kinds, haptics, links, time.
- `scripts/build-apk.sh` (or `npm run apk`) — builds the local release APK and copies it to `KelibiaBeach-v<version>.apk` at the repo root. Requires JDK 17+ and Android SDK platform 37 / build-tools 37 / NDK 27.1.12297006 / CMake 3.22.1. Prebuilt deliverable: `KelibiaBeach-v1.1.1.apk`.
- `scripts/fetch-images.sh` — downloads every image URL in `docs/hotel-data.md` into `assets/images/` (with a generated Mediterranean placeholder on 404/failure). Run `npm run fetch:images` to refresh.
- `assets/images/` — downloaded hotel photography + `placeholder.jpg`.

## Design language

Mediterranean luxury: deep navy, sand/gold accents, off-white paper, soft teal, palm green. Serif display titles (Playfair Display) + clean sans body (Manrope). Rounded editorial cards, image-first layouts, soft shadows, glass pills, restrained gold accents. Motion is calm and confident: fade + rise entrances, spring press feedback, shared durations/springs/easings from the motion tokens. Selection and success actions trigger light haptics (respecting the user's haptics preference).

## Commands

```bash
npm run typecheck      # tsc --noEmit
npm run lint           # expo lint
npm run fetch:images   # re-download hotel images with placeholder fallback
npm run start          # Expo dev server
npm run web            # run in browser
npm run apk            # rebuild KelibiaBeach-v<version>.apk (Gradle release, local signing)
```

## Product flows to preserve

- **Welcome & auth:** animated splash → 4 onboarding slides (skip = guest; final slide = sign in / create account / continue as guest) → `auth.tsx` (validated login/register, demo account Bassem Sweki, `demo@kelibia.tn` / `kelibia2026`; registration is 2 steps and captures room type, room number, check-in/out, guests and board — Home/Profile must only show those stored details, and guest mode shows guest cards with no invented stay data). Returning users with a saved session go straight to `/home`; logging out returns to the onboarding final slide.
- **Request engine:** all booking/request UI goes through `useRequestFlow().openFlow(kind, context?)`. Statuses are `received → in_progress → done`. Demo mode on My Requests / Staff advances due steps every `DEMO_STEP_MS` (4.2 s) via `useRequestEngine` and pushes banners rendered by `NotificationBannerHost`.
- **Staff dashboard:** hidden route `/staff`, opened by long-pressing the Kelibia logo on Home. Never add it to the tab bar.
- **Demo error switch:** Profile → “Demo: connection error” forces Home/Explore/Services/Map into their error states; Retry recovers the current screen; keep Profile itself usable.
