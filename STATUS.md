# Asim OS development status

Web and native releases are independent. The React desktop still runs the original Alpine guest with its HyperLinux hostname, local storage keys, command training and home backup format. No migration is required.

| Area | Web preview | Native release gate |
| --- | --- | --- |
| Desktop | Original vector landscape, A mark, launcher keywords, scrollable dock, modes and panel themes | 0.1 live image, KDE boot and offline document checks pending |
| Installation | Static Vite deployment | 0.2 installer and encrypted VM tests pending |
| Recovery | Existing guest home export and restore | 0.3 snapshot, signed updates and backup restore pending |
| Accessibility | Focus rings, motion preference, contrast panels | 0.4 full keyboard, screen reader, Urdu and RTL tests pending |
| Hardware | Live guest metrics, host WWAN guidance | 0.5 native driver, NetworkManager and modem validation pending |
| Focus | Timed overlays, pause, extend, expiry and one local schedule | 0.6 system integration, website coverage and history pending |
| Assistant | Local keyword routing with user-initiated actions | 0.7 model integration and approved action registry pending |
| Applications | Existing guest and launcher apps | 0.8 Flatpak, Wine, Steam, Waydroid and Lite benchmarks pending |
| Release | Browser preview | 0.9 device and security testing, 1.0 signing and release pending |

## Reproduce browser checks

Use Node 22.12+ in Web_Based_Ubuntu_Linux/app. Run npm ci, npm run build and npm run dev. With the dev server running on port 4177, run these individually in another terminal. CPU contention can slow v86 considerably. Set CHROME to your browser executable if needed.

- `node scripts/asim.mjs` checks focus, modes, Subora, narrow layout and guest metrics.
- `node scripts/study.mjs` uses a controlled clock and simulated worker to check schedule rollover, persistence, expiry and cancellation.
- `npm test` checks the shell, file editor, launcher, missions and second console.
- `node scripts/apps.mjs` smoke-tests opening apps.
- `npm run labs` runs guest exercises and backup, restore and reset checks. This uses development module imports.

Native work starts at [the live builder](native/README.md). Package names were cross-checked against Debian trixie main amd64. Bash syntax and file checks passed. This workspace lacks live-build, debootstrap, xorriso, mksquashfs and QEMU. Build and verify the image in the dedicated VM before advancing the native milestones. Do not use these recipes on a production host.

## Verification notes

The new Chromium test against the running guest passed focus controls, app covers, mode changes, help routing, narrow hardware panel layout and read-only diagnostics. The clock fixture passed weekly rollover, persistence across reload, expiry and cancellation. The temporary test server used a symlinked dependency directory and blocked font requests, so these checks used fallback fonts. The full repository lint run reported 151 errors and 8 warnings in existing sources. The repository lint configuration targets TypeScript and does not check the added JSX.

Native configuration generation succeeded with a locally extracted Debian live-build 20250505+deb13u1 package and a relocated VERSION path. The generated configuration selected trixie, amd64, syslinux and grub-efi. No chroot or ISO was created.

## Completed local checks

- The final production build passed TypeScript compilation and Vite bundling.
- The launcher smoke sweep opened 45 non-terminal apps on the preview during development. This checks loading, not every interaction.
- The Chromium UI suite passed terminal, files, editor save, mission, settings, monitor, workspaces and second console checks.
- The Linux guest suite passed all 12 exercises, Unicode file restoration, non-destructive restart and explicit reset.

Earlier concurrent runs timed out during guest startup and operations. Reruns used longer timeouts and a fresh development server for integration tests. Font requests on the isolated test copy returned HTTP 403 as noted above. These results cover local browser checks only, not deployed hosting or physical hardware.
