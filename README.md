**English** | [한국어](README.ko.md)

# Claude Usage Widget

A desktop widget for **Claude Code** that shows your **Anthropic API usage** — current session, weekly limits, daily cost trends, and per-model cost — at a glance, without opening a browser or terminal. Rebuilt from scratch with **Tauri 2 + SolidJS + Rust** for **Windows** and **macOS**.

![Tauri 2](https://img.shields.io/badge/Tauri-2-blue.svg)
![SolidJS](https://img.shields.io/badge/SolidJS-1.9-2C4F7C.svg)
![Rust](https://img.shields.io/badge/Rust-1.77+-orange.svg)
![Platform](https://img.shields.io/badge/Platform-Windows%20%7C%20macOS-lightgrey.svg)
![License](https://img.shields.io/badge/License-MIT-orange.svg)

> This project is a personal project based on [INNO-HI/ClaudeUsageWidget](https://github.com/INNO-HI/ClaudeUsageWidget), published with the original author [@khwee2000](https://velog.io/@khwee2000)'s permission. Original copyright belongs to [INNO-HI](https://github.com/INNO-HI). See [LICENSE](LICENSE) for terms and the [Releases](../../releases) page for the full change log.

A lightweight desktop tool that sits in a corner of your screen and tracks your Claude Code usage in real time. Aimed at developers who use Claude Code daily and want a passive, always-visible usage monitor instead of polling a dashboard.

---

## ✨ Features

### Three-mode widget
- **Mini** (240×112, or 240×88 without a 5-hour limit) — Donut + 2-row capsule. Minimum footprint
- **Normal** (320×334, or 320×300 without a 5-hour limit) — Donut hero + weekly capsules: All models plus any per-model cap your plan tracks, rendered with the server's own label (e.g. **Fable** on Max — the row re-scopes automatically when Anthropic changes it). Default
- **Detail** (520×644, minSize 520×520) — dashboard: Active session (current 5h block — spend · time left · spend/hour; time left is hidden on plans without a 5-hour limit), a daily cost trend chart (colored by model, 7 / 14 / 30-day ranges, click a bar to pick a date, per-device toggle), a per-model cost breakdown (Opus · Fable · Sonnet · Haiku with token counts), and a totals card (this week / month · per-device & combined lifetime · cache-hit rate)

Switch via footer SegmentedControl or tray menu. Each mode has its own default size + minSize, and any size you drag-adjust is remembered per mode.

### Plans without a 5-hour limit (Ultra)
Verified **Ultra** accounts (formerly Max 20×) have only a weekly limit, so the donut / hero switches to weekly usage and its projection, the duplicate All models row drops out, and Mini / Normal shrink to the compact sizes above (a size you set yourself is kept). The Settings plan chip reads **Ultra** or **Max** (formerly Max 5×). The widget remembers the plan between launches so it boots at the right size.

### Limit projection
A translucent **ghost arc/dot** overlays the donut and weekly bars to show where usage is expected to land at reset if your current pace holds, and the reset captions add the projected figure. The session estimate blends in a faster recent pace so warnings surface sooner; weekly uses the week-to-date average only, since a work-hours burst shouldn't extrapolate to the rest of the week. Projection pauses for a short while after each reset until there's enough data to extrapolate.

When you're on pace to hit a limit, Mini shows a **⚠ risk badge** (click it for a per-limit breakdown) and a **tray alert** fires in the background. Mini has no header status dot or error banner, so this same badge also surfaces sync failures — token expired, no credentials, network down — as a **red ●** (blue for the calmer "rate limited, retrying" case) instead of the triangle; click it for the error explanation.

### Right-click quick menu
Right-click anywhere on the widget — including the drag areas, where Windows would normally show the window system menu — for quick actions: **copy a one-line usage summary** (session / weekly / scoped % + today's cost), sync now, switch modes, hide, open the log folder, and **click-through mode**, which makes the widget ignore the mouse so you can work through it (restore via tray right-click → "Disable click-through").

### Liquid Glass + OS-native vibrancy
System backdrop composited with OS-level vibrancy — **Win11 Mica/Acrylic** on Windows, **NSVisualEffectView (HudWindow material)** on macOS. The background-opacity slider fades only the background — text, donuts, and gauges stay fully opaque.

### Tray status indicator
- Anthropic mark with a status dot — **green** when the last sync succeeded, **red** when it failed (token expired, network down, rate limited, …)
- The dot flips immediately on every sync, so you can tell at a glance whether the widget is healthy without expanding it

### Auto-update
Silent check 3 seconds after boot + manual button in Settings. When an update is available, you get a dot badge on the gear icon and a "Restart now" button after the background download finishes. Signed manifests via `tauri-plugin-updater`.

### OAuth token auto-recovery
Reads Claude Code's OAuth token from the platform-native store — `~/.claude/.credentials.json` on Windows, the **macOS Keychain** (`Claude Code-credentials` service) on macOS. On expiry the widget heals itself: it quietly runs a minimal Claude Code call so the CLI refreshes the token, then re-syncs (at most one CLI run per expiry episode). If you're signed out entirely, the banner's **Open login** button launches the `claude auth login` browser flow in a terminal.

### Usage notifications
- An alert fires when you cross **85%** or **95%** of the 5-hour session *or* 7-day weekly limit (weekly only on plans without a 5-hour limit)
- **In-app Liquid Glass toast** while the widget is on screen — matches the widget's look, needs no OS permission; falls back to an **OS notification** when the widget is hidden to the tray
- One alert per threshold per block — no repeats on every sync; OS permission requested lazily on the first tray-hidden crossing

### Lifetime cost & cross-device combining
- **Lifetime · this device** — a non-decreasing running total that survives Claude Code log cleanup (the *on-disk* figure can drop as old JSONL sessions are pruned; lifetime keeps every cost it has counted)
- **Lifetime · all devices** — point each PC's *Combined across devices* setting at the same cloud-synced folder (OneDrive / iCloud / Dropbox / Google Drive) and the widget sums every device's lifetime into one figure. No server — each device writes only its own file and the cloud handles propagation

### Real-time countdowns
The session reset and the active 5-hour block tick down live, second by second, between syncs. (All cost figures are local estimates: `~/.claude/projects` JSONL × the official pricing table.)

### Interactive widget guide
**Settings → Guide** opens a separate window that renders the real widget at each mode's true size, with a usage slider you can drag to scrub from safe to risk states and watch the UI respond. Measured callouts annotate every element across the Mini / Normal / Detail / Settings tabs, including an inline explanation of how projected usage is estimated.

<p align="center">
  <img src="docs/screenshots/guide.png" alt="Interactive widget guide" width="640" />
</p>

### Bilingual (English / Korean)
Every string switches instantly, including time labels and AM/PM.

---

## 🚀 Installation & Usage

### Windows
1. **Download** — Grab the latest `Claude Widget_X.Y.Z_x64-setup.exe` from the [Releases](../../releases) tab.
2. **Install** — Double-click the installer. WebView2 Runtime installs automatically on Windows 10 (Windows 11 ships with it).
3. **First launch — SmartScreen bypass** — This is an unsigned-installer personal open-source build, so Windows SmartScreen may warn you on first launch. It is not malware — click `More info → Run anyway` to proceed.
4. **Run** — The widget needs an existing [Claude Code](https://docs.anthropic.com/en/docs/agents-and-tools/claude-code/overview) login on the same PC (`~/.claude/.credentials.json`).

### macOS
1. **Download** — Grab the latest `Claude Widget_X.Y.Z_aarch64.dmg` from the [Releases](../../releases) tab (Apple Silicon).
2. **Install** — Open the .dmg, drag `Claude Widget.app` into `/Applications`.
3. **First launch — Gatekeeper bypass** — The build ships without a paid Apple Developer signature, so macOS blocks the first launch with *"Apple could not verify that 'Claude Widget' is free of malware…"* (that dialog only has a Done button — no bypass option right there). One of these, **once**, clears it for good:
   - **Terminal, one line** (most reliable): `xattr -d com.apple.quarantine "/Applications/Claude Widget.app"`
   - **Or System Settings**: after seeing the warning once, go to System Settings → Privacy & Security → scroll down → click **"Open Anyway"** next to the Claude Widget block notice → authenticate → relaunch.
4. **Run** — The widget reads your OAuth token from the macOS Keychain — wherever the `claude` CLI stored it. No extra setup if you've used Claude Code at least once on this Mac.

### Controls (Windows & macOS)
- **Mode** — Footer SegmentedControl (Mini / Normal / Detail) or tray right-click menu
- **Move** — Drag the header bar (or any non-interactive surface in Mini)
- **Resize** — Drag window corners/edges; each mode remembers your size
- **Hide** — `×` in the footer sends the widget to the tray; left-click the tray icon to bring it back
- **Quit** — Right-click the tray icon → `Quit`
- **Settings** — `⚙` button in the header
- **Right-click** — quick menu anywhere on the widget: copy usage summary, sync now, switch modes, click-through, hide, open log folder
- **Appearance** — Settings → theme (dark / light), an *always on top* pin, and a *Start with PC* toggle to launch the widget at sign-in
- **Auto-sync** — Settings → Auto sync (`Off / 5m / 10m / 30m / 1h`, default `5m`).

<p align="center">
  <img src="docs/screenshots/normal.png" alt="Normal mode" width="280" />
  &nbsp;
  <img src="docs/screenshots/detail.png" alt="Detail mode" width="420" />
</p>
<p align="center">
  <img src="docs/screenshots/mini.png" alt="Mini mode" width="240" />
</p>

> ⚠️ The widget reuses the OAuth token that Claude Code stores locally (`~/.claude/.credentials.json` on Windows/Linux, the login Keychain on macOS) to call Anthropic's OAuth usage endpoint. Anthropic's Consumer Terms (updated 2026-02-19) state that OAuth tokens from Claude Free/Pro/Max accounts are not authorized for use outside Claude Code and claude.ai — so this read-only reuse is an unofficial, best-effort approach that carries some account/ToS risk and may stop working if Anthropic changes the endpoint or enforces the policy. Use at your own discretion.

---

## 🛠️ Build from Source

> v2.0+ uses **Tauri 2 + Rust + SolidJS + Vite + UnoCSS + Motion One**. The legacy PyQt6 source is preserved on the `v1.5.1` tag; the instructions below build the current `main` branch.

Requires Node ≥ 20 and the Rust toolchain (`rustup`). Platform extras:
- **Windows** — Microsoft C++ Build Tools ("Desktop development with C++" workload). WebView2 Runtime ships with Windows 11; on Windows 10 the installer bootstrapper fetches it automatically.
- **macOS** — Xcode Command Line Tools (`xcode-select --install`). First-time DMG bundling needs Terminal to have Finder Automation permission (System Settings → Privacy & Security → Automation → Terminal → Finder). See [`docs/macos-setup.md`](docs/macos-setup.md) for the full setup walk-through.

```bash
# 1. Clone
git clone https://github.com/gnoeynij/Claude-Usage-Widget.git
cd Claude-Usage-Widget

# 2. Install dependencies
npm install

# 3. Run in dev mode
npm run tauri dev

# 4. Production build
npm run tauri build

# 5. Output (Windows)
#   src-tauri/target/release/bundle/nsis/Claude Widget_<ver>_x64-setup.exe  (recommended)
#   src-tauri/target/release/claude-widget.exe                              (portable)
#
# 5. Output (macOS)
#   src-tauri/target/release/bundle/dmg/Claude Widget_<ver>_aarch64.dmg     (recommended)
#   src-tauri/target/release/bundle/macos/Claude Widget.app                 (raw bundle)
```

> Tauri's bundler picks the right output per host OS — running `npm run tauri build` on Windows produces the NSIS installer, and on macOS produces the .app + .dmg.

---

## 📝 Change Log

### v2.0.x (Tauri 2 + SolidJS line)

- [**v2.5.7**](docs/release-notes/v2.5.7.md) — Claude Fable 5.2 / Mythos 5.2, Opus 5.6 and Sonnet 5.6 were priced as the previous generation (no entries of their own), overstating their cost — official standard and fast-mode prices added, stored totals recalculated once. That recalculation no longer erases history for days whose logs were partly cleaned up.
- [**v2.5.6**](docs/release-notes/v2.5.6.md) — Ultra plan support: verified Ultra accounts (no 5-hour limit) failed every sync because the API sends the 5-hour block as `null` — fixed; the hero shows weekly usage and Mini / Normal shrink on weekly-only plans; plan chip reads Ultra / Max. Claude Haiku 5.5 priced (was $0), Sonnet 5.5 cache reads corrected ($0.10).
- [**v2.5.5**](docs/release-notes/v2.5.5.md) — Costs were counted once per log line instead of once per API call (Claude Code repeats a call's full usage on every content-block line and copies messages into new files on resume) — every dollar figure ran around 4x high and yesterday's cost kept climbing after resuming its session. Calls are now collapsed by message id + request id and stored totals are recalculated once on first run; cost tracking also keeps running while the usage API is failing.
- [**v2.5.4**](docs/release-notes/v2.5.4.md) — Claude Opus 5.5 was priced at Opus 5's rates (Opus 5.5 is cheaper in every category — $4/$20 input/output, cache reads at 0.05x the base input price — but `claude-opus-5-5` prefix-matched the existing Opus 5 entry, the same silent path v2.5.3 fixed for Fable 5.1), overstating its cost 1.25x–2.5x depending on the cache-read share + Opus 5.5 fast mode now uses its own $8/$40 tier instead of Opus 5's.
- [**v2.5.3**](docs/release-notes/v2.5.3.md) — Claude Fable 5.1 and Claude Mythos 5.1 cache reads were priced 4x too high (both launched September 1 billing cache reads at 0.025x the base input price instead of the 0.1x every other model uses, and `claude-fable-5-1` prefix-matches the existing Fable 5 entry so the lookup *succeeded* with the wrong rate — no $0 gap, no warning, just a total that ran high) + Opus 4.6 requests marked `speed: "fast"` no longer use the 6x tier (the API runs them at standard speed and bills standard rates) + every log line was being written to two files, doubling the retained log history.
- [**v2.5.2**](docs/release-notes/v2.5.2.md) — macOS `.dmg` still showed "is damaged" after v2.5.1: running `hdiutil imageinfo` on the downloaded file proved the image itself was byte-perfect, so the real cause was the `.app` shipping with no bundle-level code signature at all — Apple Silicon refuses unsigned downloads and Gatekeeper reports that as the same generic "damaged" dialog, which had sent two releases chasing the wrong cause. The app is now ad-hoc self-signed at build time.
- [**v2.5.1**](docs/release-notes/v2.5.1.md) — macOS `.dmg` could come out of the release pipeline corrupted ("is damaged", extraction also fails): Tauri's dmg bundler drives Finder via AppleScript to style the installer window, which isn't reliable in headless CI and can report a successful build while quietly writing a broken disk image — the release workflow now forces that step to be skipped. Windows unaffected.
- [**v2.5.0**](docs/release-notes/v2.5.0.md) — Names the instrument-theme generation that shipped across v2.4.9–v2.4.10 + limit toasts fire once per window again (the API now recomputes `resets_at` per request, so its per-poll jitter made the exact-match dedup re-fire the 85%/95% and projection alerts on every sync — window identity now uses a 10-minute tolerance with unit tests pinned to the observed jitter) + Mini instrument alignment pass (weekly column on the session zone's grid, tight label+gauge units, floor breathing room, badge balance).
- [**v2.4.10**](docs/release-notes/v2.4.10.md) — Claude Opus 5 usage was silently counted as $0 (no pricing entry — now the official $5/$25 per MTok with fast mode at $10/$50) + the $25k milestone toast could not be dismissed (its window label was missing from the IPC allowlist, leaving an always-on-top window with no way out) + the milestone toast dropped its stray white Mica frame and is now a pure floating glass card.
- [**v2.4.9**](docs/release-notes/v2.4.9.md) — Settings panel rebuilt as Apple-style inset groups (Appearance / General / Combined across devices / About) with a single accent action and a folder-name-only sync row + the guide now renders your active theme, with instrument callouts rewritten for seven-segment digits and block gauges + clicking the session hero replays the gauge from 0 as visible manual-sync feedback + every mode now remembers your resized size, and Detail opens scrollbar-free by default (a stable scrollbar gutter removes the layout hysteresis) + Korean text wraps at word boundaries across the widget, settings, and guide.
- [**v2.4.8**](docs/release-notes/v2.4.8.md) — The weekly section now mirrors the official apps via the new `limits` array: your plan's scoped cap (currently Fable on Max) renders as its own server-labeled row that follows re-scoping automatically, and the retired "Sonnet only" row no longer shows a meaningless 0% + a full right-click menu (copy usage summary, sync, modes, click-through with tray restore, hide, open logs) that also replaces the Windows system menu on drag areas + the Settings scrollbar no longer runs through the card's rounded corners.
- [**v2.4.7**](docs/release-notes/v2.4.7.md) — "Start with PC" toggle in Settings: registers an OS-level login entry (HKCU Run key on Windows, LaunchAgent on macOS) so the widget launches at sign-in; off by default, and the OS entry is the source of truth so the switch always reflects reality.
- [**v2.4.6**](docs/release-notes/v2.4.6.md) — The widget now recovers from an expired Claude Code token on its own: it quietly runs a minimal Claude Code call in the background to trigger the CLI's token refresh, then re-syncs (measured: expired to recovered in under a minute, capped at one CLI run per expiry episode, ~$0.015) + when credentials are missing entirely, the error banner gains an "Open login" button that launches the `claude auth login` browser flow in a terminal (failures surface as a toast instead of silently doing nothing) + clearer token-expired / no-credentials hints in both languages.
- [**v2.4.5**](docs/release-notes/v2.4.5.md) — Claude Sonnet 5 (released June 30, 2026) usage now shows a real cost instead of silently pricing at $0, using Anthropic's launch rate ($2/$10 per MTok — made the permanent standard price on August 10, 2026; the $3/$15 increase once scheduled for September 1 was cancelled) + removed a redundant max-value label that overlapped the peak bar's own label in the Detail-view daily cost chart.
- [**v2.4.4**](docs/release-notes/v2.4.4.md) — Weekly limit projection now uses week-to-date average only, instead of extrapolating a work-hours activity burst forward into nights and weekends (which made "on pace to exceed" fire too early) + Mini mode now surfaces token-expiry/auth/network errors it previously hid entirely (a badge and info overlay distinguish at-risk in yellow from hard errors in red, and no longer get stuck open once the warning clears) + daily cost chart bars are now proportional to actual cost (the $ label was eating into bar height, so a labeled peak day could render shorter than a smaller unlabeled one) + the usage panel no longer goes blank when the API returns `null` for `seven_day_sonnet` (post-6/23 model-gating change) — it now parses correctly and shows a warning banner instead of a silent red status dot + auto-sync intervals under 60 seconds no longer get silently truncated to 0 (off) during settings migration + the token-expiry notice now includes a `/login` reauth hint.
- [**v2.4.3**](docs/release-notes/v2.4.3.md) — UI-polish release: the rate-limit/error banner now floats over the content like a toast instead of pushing the donut and metrics down (header stays visible), and the normal view is tidied up and a touch more compact (session/weekly section spacing tightened, both "resets in …" captions now match top/bottom padding). Also, the in-app guide now mirrors the real widget size from a single source so it can't drift from the actual layout.
- [**v2.4.2**](docs/release-notes/v2.4.2.md) — Limit-projection warnings get calmer and smarter (a burst's "on pace to exceed" estimate relaxes on its own between syncs, weekly bursts are capped at 2× the week-to-date average so a brief spike no longer reads as "limit in 7h" at 38% usage, countdowns switch from hours to days past 24h, and the estimate is sleep-safe so it won't show a stale-high projection right after your laptop wakes) + always-on-top now actually applies after a restart (previously the pin survived the toggle but silently failed on boot) + faster cost aggregation for heavy users (each record's cost is cached instead of recomputed ~6× per sync).
- [**v2.4.1**](docs/release-notes/v2.4.1.md) — Maintenance: Mini double-click no longer maximizes the window (expand via the bottom handle; tooltip and guide clarified), the "on pace to exceed" warning is no longer hidden when the projection rounds to 99.x%, always-on-top no longer drops on every resize, plus guide-layout fixes (fixed-size guide window, centered grid header/footer, weekly-caption clipping, Mini badge click).
- [**v2.4.0**](docs/release-notes/v2.4.0.md) — Limit projection (ghost arc/dot shows expected usage at reset; ⚠ badge + tray alert when on pace to hit the limit) + Detail mode redesign (daily cost bar chart as hero, device-toggle history, totals card, unused models shown as $0) + interactive widget guide (real widget render + usage slider, 4-tab callout annotations).
- [**v2.3.1**](docs/release-notes/v2.3.1.md) — Daily cost history that survives JSONL cleanup (per-day model-mix breakdown in Detail) + lifetime cost now accrues in every mode, not just Detail + fast-mode (`speed: fast`) pricing and Claude Mythos 5. Fixes: notification toasts no longer push widget content down (Portal overlay), no more duplicate 85%/95% toast on a 100% sync, and "always on top" now sticks across restarts.
- [**v2.3.0**](docs/release-notes/v2.3.0.md) — Single-instance lock (re-launching focuses the existing window instead of spawning a duplicate) + Claude Fable 5 pricing ($10/$50, released 2026-06-09) + a notification fix (a 100%-on-sync crossing no longer fires both the 85% and 95% toast at once — only the highest level alerts).
- [**v2.2.0**](docs/release-notes/v2.2.0.md) — Lifetime cost that doesn't reset (per-device + combined across all your devices via a shared cloud folder) + live second-by-second session/block countdowns + in-app Liquid Glass notification toasts + Detail insights (month-end cost projection, model mix %). Also fixes a sync-breaking bug on the new `extra_usage` API field, plus internal cleanup (dead code, unused HTTP plugin / CSS tokens) and a `resolve()` pricing cache.
- [**v2.1.7**](docs/release-notes/v2.1.7.md) — Opus 4.8 cost fix (it was billed at the legacy $15/$75 tier — a 3× overcount — now the correct $5/$25) + subscription plan chip (e.g. "Max 20×") in the Settings panel header.
- [**v2.1.6**](docs/release-notes/v2.1.6.md) — macOS background opacity now applies immediately on slider change / launch (previously a mode switch was needed for it to take effect).
- [**v2.1.5**](docs/release-notes/v2.1.5.md) — cost-accuracy pass: Opus pricing corrected to the official table (~3× → actual), separate 5m/1h cache pricing, web-search surcharge, deprecated-model fallback, version shown in the update check.
- [**v2.1.4**](docs/release-notes/v2.1.4.md) — Tray icon shows immediate sync status (green dot = OK, red dot = failure), tray glyph rendered at the right system size, macOS widget corners rounded to 24px. Internal: halo-gauge design retired (-430 net lines).
- [**v2.1.3**](docs/release-notes/v2.1.3.md) — macOS background opacity matches Windows; boot + hover frosted-opaque regression fixed.
- [**v2.1.2**](docs/release-notes/v2.1.2.md) — Background opacity slider now works on macOS (`macos-private-api` opt-in unlocks the wry `transparent` feature path).
- [**v2.1.1**](docs/release-notes/v2.1.1.md) — opacity slider visual consistency hotfix: `.glass-panel::before/::after` + `.glass-card::before` now fade with `--bg-alpha-mult` (previously the outline + inner glow stayed painted at 100% opacity); `--scrim-bg` light/dark token split fixes the dark-gray Settings wash on light mode.
- [**v2.1.0**](docs/release-notes/v2.1.0.md) — OS usage notifications (5h session 85% / 95% thresholds, lazy permission request) + Detail-mode mtime-based caching (heavy users no longer re-walk the full ~/.claude/projects on every sync) + log rotation cap (~5 MB) + `scripts/bump-version.mjs` for one-shot 6-file version bumps.
- [**v2.0.3**](docs/release-notes/v2.0.3.md) — settings persist gap fix (lang / dark / opacity / sync / always-on-top / mode now survive restarts) + PyQt6 migration realignment + tray menu i18n (ko/en) + error banner expanded to 4 states (TOKEN_EXPIRED / NO_CREDENTIALS / RATE_LIMITED / NETWORK).
- [**v2.0.2**](docs/release-notes/v2.0.2.md) — first macOS release (vibrancy, Keychain credentials, drag region, DMG) + black-corner fix + unified Windows/macOS auto-updater + Detail-mode UX (hourly cost, per-model tokens, drag overlay).
- [**v2.0.1**](docs/release-notes/v2.0.1.md) — first public v2.0.x release (v2.0.0 was an internal cut); signing key rotation.
- [**v2.0.0**](docs/release-notes/v2.0.0.md) — *internal cut.* Full PyQt6 → Tauri 2 + SolidJS rewrite. Liquid Glass + Win11 Mica/Acrylic, 3-mode widget (Mini/Normal/Detail), auto-updater, tray, OAuth recovery, en/ko i18n.

Full notes also on the [Releases](../../releases) page.

### v1.5.1 (PyQt6 line, legacy)
- Token expiry handling — pre-check `expiresAt` to skip doomed GETs, and on a 401 retry once with freshly-read credentials (catches the race where Claude Code rotates the token mid-sync)

For earlier history (v1.0.0 – v1.5.0), see the [v1.5.1 tag README](https://github.com/gnoeynij/Claude-Usage-Widget/blob/v1.5.1/README.md).

---

## 📄 License

Released under the [MIT License](LICENSE).

- Original work © 2026 [INNO-HI](https://github.com/INNO-HI/ClaudeUsageWidget)
- Modifications and additional features © 2026 choi jinyeong

Published with the original author's prior permission. The MIT license preserves attribution while allowing free use, modification, and redistribution.

Fonts: [SUIT](https://sun.fo/suit/) by Sun (SIL Open Font License). Pixel mark `src/assets/claude-header.png` is an Anthropic asset used for brand identity.
