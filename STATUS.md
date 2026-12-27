# Asim OS development status

Web and native releases are independent. The React desktop still runs the original Alpine guest with its HyperLinux hostname, local storage keys, command training and home backup format. No migration is required.

| Area | Web preview | Native release gate |
| --- | --- | --- |
| Desktop | Original vector landscape, A mark, launcher keywords, keyboard window tiling, scrollable dock, modes and panel themes | 0.1 live image, KDE boot and offline document checks pending |
| Installation | Static Vite deployment | Optional Calamares profile, VM installation and encryption tests pending |
| Recovery | Existing guest home export and restore | Timeshift and Btrfs packages selected, snapshot and rollback tests pending |
| Accessibility | Focus rings, motion preference, contrast panels, English and Urdu shortcuts | 0.4 full keyboard, screen reader, Urdu and RTL tests pending |
| Hardware | Live guest metrics, host WWAN guidance | Read-only modem diagnostics with fixture coverage. Physical testing pending |
| Focus | Timed overlays, pause, extend, expiry opt-in session history and one local schedule | 0.6 system integration, website coverage pending |
| Assistant | Offline shortcuts and optional browser LanguageModel with explicit invocation | 0.7 model integration and approved action registry pending |
| Applications | Existing guest and launcher apps | Discover and Flatpak packages selected. Wine, Steam, Waydroid and Lite benchmarks pending |
| Release | Browser preview | 0.9 device and security testing, 1.0 signing and release pending |

## Reproduce browser checks

Use Node 22.12+ in Web_Based_Ubuntu_Linux/app. Run npm ci, npm run build and npm run dev. With the dev server running on port 4177, run these individually in another terminal. CPU contention can slow v86 considerably. Set CHROME to your browser executable if needed.

- `node scripts/regression.mjs` checks calculator focus, arithmetic, invalid regex recovery and a simulated browser model with fallback.
- `node scripts/asim.mjs` checks focus, modes, Subora, narrow layout and guest metrics.
- `node scripts/study.mjs` uses a controlled clock and simulated worker to check schedule rollover, persistence, expiry and cancellation.
- `npm test` checks the shell, file editor, launcher, missions and second console.
- `node scripts/apps.mjs` smoke-tests opening apps.
- `npm run labs` runs guest exercises and backup, restore and reset checks. This uses development module imports.

Native work starts at [the live builder](native/README.md). Package names were cross-checked against Debian trixie main amd64. Bash syntax and file checks passed. This workspace lacks live-build, debootstrap, xorriso, mksquashfs and QEMU. Build and verify the image in the dedicated VM before advancing the native milestones. Do not use these recipes on a production host.

## Verification notes

- The initial TypeScript lint report had 151 errors and 8 warnings. The full `npm run lint -- --max-warnings 0` now passes with the original configuration. That configuration targets TypeScript. Browser tests and the Vite build cover the JSX desktop.
- The production build passed. The new interaction tests verify stable calculator focus, arithmetic, invalid regex recovery, browser model routing and fallback. The model test supplies a fake browser API. No model was downloaded or benchmarked.
- The controlled-clock test covers weekly rollover, reload recovery, expiry, opt-in history and clearing it. The clock is paused at a known time before navigation so host load cannot change the expected countdown.
- Run `make -C native test` from the repository root for the read-only modem decision tests and image profile checks. The default live profile excludes Calamares. The installer profile is experimental. No image has been built, booted, signed or installed.
- Debian live-build configuration generation was checked with a locally extracted 20250505+deb13u1 package and a relocated VERSION path. It selected trixie, amd64, syslinux and grub-efi. The full builder requires the isolated environment documented in native/README.md.
- The browser guest remains independent of the native build. The web interface cannot inspect host modems, enforce host-wide app limits or run arbitrary host programs.
