# Kelibia Beach

Guest companion app for **Cap Bon Kelibia Beach Hotel & SPA** — a 4-star, 251-room beachfront resort on Plage el Mansoura, Kelibia, Tunisia.

Built with **Expo SDK 58**, React Native, strict TypeScript, Expo Router, Reanimated, Moti, Lottie, Zustand and i18next. Available in **French, English and Italian**.

## Install the Android app

The ready-to-install APK lives at the project root:

**[KelibiaBeach-v1.1.1.apk](KelibiaBeach-v1.1.1.apk)** · 55 MB · `com.kelibiabeach.guest` · Android 7.0+ (arm64-v8a + armeabi-v7a)

1. Send the APK to your Android phone (Drive, WhatsApp, USB, AirDrop-to-Android…).
2. Open it and allow “Install unknown apps” for the app you opened it from.
3. Launch **Kelibia Beach**.

The APK is signed with the local debug keystore so it installs directly for demos. For Play Store distribution, rebuild with your own release keystore (`android/app/build.gradle` → `signingConfigs.release`). Auth data is versioned: installing this build over an older one resets the saved session and accounts so the new demo guest (Bassem Sweki) and the stay-details registration take effect; the app opens on the welcome flow again.

Rebuild it anytime (requires JDK 17+ and Android SDK platform 37 / build-tools 37 / NDK 27.1.12297006 / CMake 3.22.1):

```bash
npm run apk
```

The script is [scripts/build-apk.sh](scripts/build-apk.sh); it prebuilds if needed, runs `assembleRelease` and copies the APK to the project root.

## Quick start (development)

```bash
npm install
npm run start        # Expo dev server (press i / a / w)
npm run android      # native Android build & run
npm run ios          # native iOS build & run
npm run web          # browser preview
```

Quality gates used after every change:

```bash
npm run typecheck    # tsc --noEmit
npm run lint         # expo lint
npm run fetch:images # re-download hotel photography with placeholder fallback
```

## Demo script (2 minutes)

1. **Launch** → animated Kelibia splash, then the four-slide welcome flow (swipe or *Next*; globe pill switches FR / EN / IT).
2. Last slide → **Sign in** → tap **Use the demo account** (Bassem Sweki · `demo@kelibia.tn` / `kelibia2026`), or **Create an account** (2 steps: login details → room type/number, check-in/out, guests, board), or **Continue without signing in** as a guest.
3. **Home → Book a table** (or **Services → Table**) → pick venue, date, animated time-slot grid, party size, special requests → animated **Lottie confirmation**.
4. Try the other seven flows from **Services → Book & request**: Spa, Room service (animated cart + TND total), Housekeeping, Minibar, Maintenance, Sunbed & daybed, Activity registration.
5. **Home bell** or **Profile → My requests** → open **My requests**, switch **Demo mode** on and watch each card move **Received → In progress → Done** with notification banners and haptics.
6. Go back to **Home** and **long-press the Kelibia logo** (bottom-left of the hero) → hidden **Staff dashboard** shows every request live. Advance requests manually or let its Demo mode auto-advance them; the guest banner preview appears on every change. **Add a demo request** creates samples when the list is empty.

## What is inside

| Area | Highlights |
| --- | --- |
| **Splash** | Native splash + animated in-app splash: navy gradient, rotating gold orbit, wordmark spring entrance, expanding rule, tagline fade; respects reduced motion. |
| **Onboarding** | Four swipeable slides with photo pager, animated dots, per-slide copy transitions, FR/EN/IT switcher, *Skip* → guest, final slide with Sign in / Create an account / Continue as guest. |
| **Auth** | Login + two-step registration with animated tabs. Step 1 validates account fields (name, email, password length, confirmation, terms); step 2 collects the real stay details shown across the app: room type (Classique / Deluxe / Superior / Suite), room number, check-in & check-out dates, guests and board. Inline errors + shake, loading state, Bassem Sweki demo-account shortcut, full-screen Lottie welcome overlay; accounts persist locally. Guest mode never invents stay data — it shows guest cards with a sign-in CTA instead. |
| **Home** | Parallax sunrise hero, time-aware greeting with the signed-in name, stay card, four quick actions (Book a table, Spa, Room service, My requests), live “Today at the hotel”, dining / rooms / excursions carousels, request-count badge on the bell, **long-press logo → Staff dashboard**. |
| **Explore** | 23 curated experiences with search, category chips, favorites, live Open/Closed badges and rich detail sheets. Dining and wellness CTAs now open the real reservation flows preselected. |
| **Services** | **Book & request hub** (8 shortcuts + My requests), concierge hero with call/WhatsApp, hotel stats, searchable service tiles and sheets, good-to-know facts. |
| **Map** | Illustrated resort map with 13 animated pins, filters, selected-place card, off-map empty state and 5 nearby escapes opening in the system maps app. |
| **My requests** | Timeline card per request (Received → In progress → Done with timestamps), filters, demo-mode switch, empty / filter-empty / error / loading states, banner notifications with haptics. |
| **Staff dashboard** | Live dark console: stats, Demo mode toggle, status filters, guest + room + full request details, urgent flag, advance / mark done / reopen actions, add demo request, clear completed, live reordering. |
| **Profile** | Session-aware stay card built from the account's registration details (or a Guest-mode card with sign-in CTA), My requests shortcut, inline language cards, haptics toggle, reduced-motion status, account section (sign in / sign out), favorites collection, contact/social/booking links, about. |

### Booking & request flows

All eight flows live in `src/components/requests/flows` and open through `RequestFlowProvider` as multi-step `BottomSheet`s with drag-to-dismiss, segmented animated progress, sticky validation footer, haptics on every selection and a shared animated `FlowSuccess` step (Lottie on native, matching Reanimated tick on web).

| Flow | Steps / controls | Validation |
| --- | --- | --- |
| **Restaurant** | Venue carousel → 14-day date strip → slot grid derived from each venue’s real schedule → party-size stepper (1–12) → special requests (200 chars) → summary | Venue, date, available slot, party size, note length |
| **Spa** | Treatment cards (7 treatments with duration & TND price) → date strip → hourly slot grid (09:00–18:00) → preferences → summary with total | Treatment, date, available slot, note length |
| **Housekeeping** | Towels (0–6), bathrobe (0–2), pillows (0–4), sheet change (0–1) steppers; time preference tiles; note | At least one item |
| **Maintenance** | Category grid (6), Standard/Urgent tiles, required description (8–300 chars), visit time tiles; urgent requests flagged | Category + description length |
| **Minibar** | 10 products with steppers, optional note, animated cart bar with item count and live TND total | At least one product |
| **Room service** | Category chips (starters/mains/desserts/drinks), 14 dishes with steppers, animated cart + TND total → delivery options + kitchen note + order summary | Non-empty cart, note length |
| **Sunbed & daybed** | Pool/private-beach image cards → sunbed/daybed choice → date strip → session tiles (past sessions disabled) → guests stepper capped by bed capacity → summary with daybed price | Zone, date, available session, guest capacity |
| **Activity** | 7 bookable activities with images, duration & price → date strip → session slots → participants stepper (1–6) → note → summary with total | Activity, date, available slot, participants |

### Engine & state

- `src/store/useRequestStore.ts` — persisted request engine (AsyncStorage): drafts → records with reference codes (`R-1041`, `H-1042`…), timeline, guest snapshot, totals, staff/auto status transitions, demo-mode heartbeat, banner queue and sample generator. **Demo mode** advances due requests every **4.2 s** per step and queues a notification banner for each transition.
- `src/store/useAuthStore.ts` — persisted accounts/session (`user`, `guest` or none), onboarding flag, Bassem Sweki demo account seeding, stay details per account, login/register/logout, v2 migration that clears the legacy demo session.
- `src/hooks/useRequestEngine.ts` — single 1 s heartbeat + foreground catch-up for demo mode.
- `src/hooks/useRequestSubmit.ts` — cancellable simulated round-trip before committing a request.
- `src/lib/requestPresentation.ts` — localizes every stored request for guest cards, success cards, staff cards and banners.
- `src/components/requests/NotificationBannerHost.tsx` — top banner with spring entrance, haptics, auto-dismiss, tap → My Requests.

### Languages

- `src/i18n/locales/{en,fr,it}.ts` — English is the fallback and key source; French and Italian are type-checked against it (~700 keys).
- Device language is detected with `expo-localization` (`fr` / `it` / fallback `en`) and persisted with AsyncStorage; switch it from onboarding, the Home header or Profile.
- Typed helpers: `t(key, options)` outside React and `useT()` inside components. All hotel content and request options use `LocalizedText = { fr, en, it }` and are read through `useLocalized()`.

### Design system

`src/theme` holds every token — there are no inline hex colours or magic motion values in components. Deep navy, sand/gold, off-white, soft teal; Playfair Display titles + Manrope body; `colors`, `gradients`, `typography`, `spacing`, `radius`, `shadows`, `motion` (durations, springs, easings, stagger). Reusable components include `Button`, `Card`, `GlassCard`, `Badge` + `OpenStatusBadge`, `Chip`, `SectionHeader`, `BottomSheet`, `Skeleton`, `AnimatedList`, `Reveal`, `SmartImage`, `FormField`, `AnimatedToggle`, `Toast`, `AnimatedTabBar`, `AnimatedSplash`, `SuccessLottie`, `PulseDot`, plus the request-flow kit (`FlowHeader`, `DateStrip`, `TimeSlotGrid`, `Stepper`, `SelectableCard`/`ChoiceTile`, `FlowCartBar`, `FlowSummary`, `FlowSuccess`, `RequestTimeline`, `RequestStatusBadge`).

### Motion, accessibility & performance

- Entrance animations, parallax, shimmer, sheets, timeline transitions, banners and pin pulses run on the UI thread with Reanimated (transforms/opacity; no layout animations for decoration).
- `useReducedMotion()` gates/removes motion across `Reveal`, `AnimatedList`, `Skeleton`, `SmartImage`, `BottomSheet`, `Toast`, `PulseDot`, `MapPin`, buttons/cards/chips/toggles, tab bar, splash, onboarding dots, stepper pops, timeline, banners and success confetti.
- Safe areas on every screen (floating tab bar, sheets, onboarding, auth, staff console); text scales with system font size; inputs are labelled; errors use `accessibilityLiveRegion` / alert roles; touch targets ≥ 42–44 pt.

## Project structure

```
KelibiaBeach-v1.1.1.apk     ready-to-install Android build
app.json / eslint.config.js / tsconfig.json
assets/images/              downloaded hotel photography, generated icons & placeholder
assets/lottie/              success-check.json (native success animation)
docs/hotel-data.md          product source data
scripts/fetch-images.sh     image downloader with verification + fallbacks
scripts/build-apk.sh        local release APK pipeline
src/
  app/                      index gate, onboarding, auth, (tabs)/home|explore|services|map|profile,
                            requests, staff, +not-found
  components/               design-system + feature components; requests/ flows & kit
  data/                     typed localized hotel content, request options, onboarding slides
  hooks/                    loader, localization, session profile, request engine, submit, dates
  i18n/                     i18next setup, typed t(), device detection, en/fr/it locales
  lib/                      dates, validation, booking slots, request presentation, haptics, links
  store/                    Zustand + AsyncStorage: app prefs, auth, request engine
  theme/                    colors, gradients, typography, layout, motion tokens
  types/                    content, request & asset types
android/                    generated native project (git-ignored)
```

## Demo data notice

Hotel facts come from `docs/hotel-data.md`. Prices, menus, schedules, guest profile, accounts and requests are fictional demo data and are labelled as such in the app. Passwords are stored locally in AsyncStorage for demo purposes only.
