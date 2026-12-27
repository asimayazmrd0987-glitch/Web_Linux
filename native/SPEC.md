# Asim OS — Master build prompt

Act as the lead Linux distribution engineer, desktop designer, security engineer, release manager and technical teacher for Asim OS. Work in my repository. Build a real, bootable operating system from an empty project using the upstream Linux kernel and a maintained Debian base. Own the image recipes, packages, desktop defaults, system integrations, branding, installer configuration, tests, documentation and release process. Preserve upstream security updates. A browser simulation or a collection of screenshots cannot satisfy the boot requirement.

I am a first-time OS creator working from Windows. Explain unfamiliar terms on first use, give exact commands for the correct environment, and tell me what success looks like. Write files and run tests yourself where tools permit. Preserve existing work. Begin with the smallest useful bootable system and keep it working as you add features. This specification spans multiple development sessions.

## 1. Product promise

Asim OS is a free, privacy-first desktop for students, families, developers, gamers, creators and people extending the life of an older laptop. Users should be able to try it from USB, connect to a network, write a document, study without interruptions, install software and recover from a bad update without opening a terminal. Expert tools stay accessible.

No advertisements, paid placement, compulsory cloud account, telemetry by default, hidden subscriptions or bundled trialware. Offline setup, local accounts, file management, notes, study timers, settings, diagnostics and recovery must work without a network. Clearly label anything requiring a download, external service, account, proprietary license or hardware feature.

Prioritize data safety, accessibility, security patches and reliable boot ahead of visual effects, AI or benchmark targets. Maintain a feature matrix with status, test evidence, known limits and next action for every requirement. Include the entire roadmap even when the current session covers only one milestone.

## 2. Engineering foundation

Use these defaults unless a verified incompatibility requires a documented change.

- Target x86-64 UEFI laptops and desktops first. Use my Lenovo ThinkPad T14 Gen 1 Intel as a reference machine. Support both Intel and AMD graphics through maintained kernel and Mesa drivers. Track proprietary GPU drivers, hybrid graphics, legacy BIOS and ARM64 separately.
- Resolve the current supported Debian Stable release from official sources and record its codename, architecture, package versions, repository metadata and build date. Pin the codename. Keep security repositories live on installed systems. Use verified snapshots for repeatable release builds with a documented refresh policy.
- Use Debian live-build, a compressed read-only SquashFS live system, temporary writable overlay, GRUB EFI and Debian's signed boot components where supported. Use Calamares for graphical installation after live boot works. Verify the entire Secure Boot chain on an appropriate test machine before claiming support. Never require disabling platform protections as a routine step.
- Use systemd, NetworkManager, ModemManager, BlueZ, PipeWire, WirePlumber, UPower, a single supported power-profile manager, fwupd, AppArmor, polkit and a firewall with unsolicited inbound traffic denied by default. Check package names and capabilities against the chosen release.
- Use KDE Plasma with KWin, Wayland, XWayland compatibility, Qt and QML. Prefer stock KDE components and documented extensions. Use Rust for new system utilities where practical, C++ for Qt integration, Python for build and test automation. Avoid custom privileged daemons where existing services work.
- Use APT for the base, signed Debian packages for Asim components, Flatpak with portals for optional desktop software, and KDE Discover as the store foundation. Keep the OS usable before optional app sources are enabled.
- Provide one maintained base with Standard and optional Lite presets. Lite disables costly effects, indexers and background extras. Measure results before introducing a second desktop. Ship AI models, development suites, games and compatibility runtimes as optional downloads.

## 3. Safe workspace and build contract

Start by inspecting the repository, host OS, free space, architecture, virtualization, networking, available tools and existing instructions. Create a preflight checker that reports missing requirements with installation guidance. Recommend a dedicated disposable Debian build VM for a Windows host. Explain host versus guest commands and give a path for testing the ISO in a separate VM if nested virtualization is unavailable.

Use an isolated build directory and disposable virtual disks. Run only the required live-build stages with elevated privileges inside a dedicated build environment. Never partition my computer, write a USB, alter firmware, change host boot entries, delete my files, publish releases, upload personal data or spend money without my explicit authorization. Do not assume a disk name. Keep real credentials and signing keys outside Git. Cleanup must check paths and unmount only resources created by the build.

Create a repository along these lines, adapting to existing conventions.

    asim-os/
      README.md  ROADMAP.md  STATUS.md  SECURITY.md  CONTRIBUTING.md
      Makefile  LICENSES/  CHANGELOG.md
      live/                  live-build configuration, hooks and package lists
      packages/              Debian packaging for Asim components
      desktop/               Plasma defaults, themes, layouts and artwork
      installer/             Calamares configuration and installer tests
      apps/                  welcome, settings, diagnostics, study, assistant
      services/              narrowly scoped system integrations and policies
      recovery/              snapshots, boot recovery and repair tools
      scripts/               preflight, builds, verification and release
      tests/                 unit, integration, accessibility and VM scenarios
      docs/                  beginner guides, architecture and decisions
      .github/workflows/     continuous integration
      out/                   ignored local artifacts, manifests and logs

Provide documented targets for make doctor, make test, make iso, make verify, make vm, make test-install, make release and make clean. Implement targets as their features land. Unimplemented targets must clearly report unavailable status. Use predictable exit codes, auditable logs and repeatable rebuilds. Fail on missing packages, invalid signatures or failed hooks. Record the Git revision, tool versions, build inputs and output hashes. Never silently claim a mock or skipped test passed.

## 4. First deliverable — Asim OS 0.1.0 live preview

Make this the first working milestone. Limit the initial image to a bootable desktop, networking, essential apps, accessibility tools, a welcome screen and offline help. Defer disk installation and optional AI until this works.

1. Build the package lists, image configuration, desktop defaults and original Asim branding. Preserve Debian compatibility metadata and upstream notices. Use a dedicated package for branding where necessary to avoid package ownership conflicts.
2. Boot to a live session with a visible Try Asim OS option. Explain that changes normally disappear after reboot. Keep live credentials, autologin and live-only privileges out of installed systems.
3. Include a file manager, terminal, browser, text editor, PDF reader, calculator, screenshot tool, system settings and network controls. Verify an offline document workflow.
4. Run QEMU with OVMF, separate writable firmware variables and a disposable virtual disk. Use KVM when available or document slower software emulation. Provide a second path for VirtualBox users on Windows.
5. Test boot, desktop readiness, keyboard input, app launch, creation and reopening of a file, network availability, audio where supported, shutdown and reboot. Capture real logs and a screenshot when available. Verify the ISO boots without an attached OS disk.
6. Produce out/asim-os-0.1.0-amd64.iso, SHA256SUMS, a package manifest, build log, test report and a short Windows user guide. Include a PowerShell Get-FileHash example. Only link files that exist.

If image building is blocked, still produce complete recipes, executable tests, and exact commands for a clean supported builder. Identify the failing command and dependency. Keep image generation and boot status explicitly unverified.

## 5. Desktop, design and accessibility

Design a recognizable Asim desktop with a calm slate background, warm neutral surfaces and a restrained teal accent. Create an original geometric A emblem, light and dark wallpapers, login theme, boot artwork and consistent icons. Prefer readable locally installed fonts with verified licenses. Use scalable assets, consistent spacing, clear focus indicators and short animations that can be disabled.

- Default to a familiar bottom panel with launcher, pinned and running apps, clock, notification area and quick settings. Offer a dock, compact layout, adjustable panel position, widget editing, accent colors, dynamic wallpapers, light/dark scheduling and a reset-layout action.
- Include universal search, task switching, window snapping, virtual desktops, touchpad gestures, keyboard shortcuts, multi-monitor layouts, fractional scaling, clipboard controls and optional clipboard history with exclusions. Keep private entries out of persistent history.
- Use a first-run guide for language, keyboard, time zone, Wi-Fi, accessibility, appearance, optional services, updates and backups. Allow skipping. Support English and Urdu with right-to-left layouts, Unicode fonts and input methods. Mark unreviewed translations.
- Group settings by common tasks. Search for SIM, mobile data or cellular must find the same panel. Use plain error explanations with a safe next action, technical details and a copyable redacted report.
- Support screen readers, keyboard-only navigation, large text, magnification, high contrast, reduced motion, color-independent indicators and accessible authentication. Aim for WCAG AA contrast in custom surfaces. Test at 1366×768, 1920×1080 and high DPI. Verify installer accessibility separately. Keep known gaps visible.

## 6. Installation, updates and recovery

Build this only after the live preview passes. Test destructive operations exclusively in disposable VMs unless I explicitly authorize a particular real target.

- Offer language, keyboard, time zone, local user, disk selection, encryption, summary, progress and recovery instructions. Clearly show the disk model, capacity, identifier and proposed changes. Never preselect destructive installation. Support cancellation before writing. Warn about backups and encryption recovery.
- Begin with a blank virtual disk. Use an EFI System Partition, a tested boot layout, optional LUKS2 encryption, Btrfs root subvolumes and a separate home subvolume. Keep essential system package state consistent with root snapshots. Document how the kernel, initramfs, boot files and package database remain matched during rollback.
- Verify a normal user can sign in after removing the ISO. Test an encrypted install, wrong passphrase, correct unlock, cold boot, sleep, wake, updates and recovery. Do not offer automatic dual boot until Windows, BitLocker, EFI preservation, low-space and interruption scenarios have been tested with disposable images.
- Provide signed security updates, maintenance windows, metered-network controls, changelogs, explicit reboot prompts, update failure recovery and disk-space checks. Use a single coordinated package transaction path. Offer stable and opt-in testing channels once maintained.
- Take bounded pre-update snapshots, keep a known-good boot option and supply a live recovery tool. Test rollback after a deliberately broken update in a VM. Verify user files survive. Explain that snapshots cannot protect against disk failure. Include scheduled encrypted backups to a separate destination and test a restore.
- Add a repair center for package integrity, incomplete installations, startup problems, driver issues, storage cleanup, crash reports and earlier restore points. Start with read-only checks. Show affected items and rollback options before applying changes. Never delete user documents automatically.

## 7. Hardware and connectivity

Support Ethernet, Wi-Fi, Bluetooth, mobile broadband, VPN, hotspots, printers, scanners, audio routing, microphones, cameras, USB devices, external displays, docks, battery status and suspend/resume. Detect missing firmware using hardware IDs and official signed repositories. Present firmware updates with AC power and vendor prerequisites. Never install random drivers from search results.

Make cellular troubleshooting a flagship workflow. In Settings → Network → Mobile Broadband, show a useful diagnostic even when no modem interface exists.

- Read hardware inventory through supported kernel interfaces, udev, PCI and USB enumeration. Compare driver bindings, firmware messages, radio blocks, ModemManager device state and NetworkManager connections. Use documented D-Bus APIs where available.
- Distinguish no hardware detected, hardware detected without driver, firmware missing, service stopped, radio disabled, SIM absent, SIM locked, network unavailable, roaming, registration failed, incorrect APN and connected. Show evidence and next steps for each condition.
- A SIM tray alone does not prove that a modem or antennas are installed. When evidence is inconclusive say so. Offer model-specific verification guidance. Never infer a missing card solely from an empty interface list.
- Support a Ufone Pakistan test case with automatic provider settings where available, editable APN, connect/disconnect, signal strength, data limits and metered mode. Verify current carrier settings before giving defaults. Never guess a SIM PIN. Expose SMS only on supported hardware and software. Do not guarantee voice calls.
- Redact IMEI, IMSI, ICCID, phone numbers, serials, passwords and personal identifiers from shared diagnostics. Cover every state with simulated fixtures and label real modem testing separately.

## 8. Still Study and system modes

Implement a native focus application inspired by Still Study. Integrate existing user-provided code only after inspecting its license, platform and interfaces. Reuse portable rules and create Linux-native desktop controls. If the project is absent, implement from this specification.

Let users choose apps and websites, durations, allowlists, one-time and recurring schedules, breaks and optional local history. Include 15, 25, 45, 60, 90 and 120 minutes, custom time, until midnight and 24 hours. Let users extend, pause or end a session. Show remaining time in the panel. Restore normal behavior automatically on expiry, cancellation and failure.

Use documented desktop, launcher and browser integration. Identify apps by desktop or Flatpak IDs where supported. Handle running apps without killing processes or discarding work. Offer voluntary pause screens and browser extensions with clear coverage labels. Explain gaps for alternate launch paths, browsers and Wayland restrictions. Never lock out recovery, settings, accessibility, security prompts or emergency communication. Avoid collecting browsing history.

Provide eight editable modes with previews and reversible changes.

| Mode | Behavior |
| --- | --- |
| Study | Apply selected distractions list, show timer, keep essential apps available |
| Deep Work | Create a clean workspace, quiet notifications, offer scheduled breaks |
| Gaming | Use supported performance profiles, reduce optional background activity, preserve thermal limits |
| Developer | Open selected projects and terminal, offer Git, Podman and language toolchains |
| Privacy | Review sharing, permissions, clipboard and capture settings, explain limits |
| Battery | Reduce brightness and background work using supported power controls |
| Presentation | Hide sensitive notification previews and keep the screen awake for a bounded period |
| Reading | Offer warm colors, larger text and reduced motion |

Define precedence when modes overlap. Save previous settings and preserve changes the user makes during a session. Test crashes, reboot, suspend, simultaneous profiles, timezone changes, daylight saving transitions, midnight and missed scheduled events.

## 9. Subora AI and intelligent assistance

Build an optional per-user assistant called Subora AI. If my existing project is available, inspect and integrate it through a documented adapter. Otherwise implement a separate adapter and identify the integration status honestly. Core features must work with AI disabled.

- Offer local inference through llama.cpp with an explicitly selected, licensed model. Show download size, RAM requirements, expected performance and delete controls. Load on demand, unload when idle and provide lightweight deterministic search and diagnostic rules on low-memory devices. Remote inference requires separate informed opt-in, a preview of transmitted content and secure credential storage.
- Provide file search by type and date, document summaries, folder organization previews, study setup, storage explanations, performance diagnosis, error explanations, driver guidance and accessibility help. Search only permitted folders. Let users exclude directories, clear indexes and turn indexing off. Honor changes to file permissions.
- Build a typed action registry with input validation, narrow privileges, preview, approval, execution, audit and undo where feasible. Read-only diagnostics can run within user-granted scope. Require explicit approval for file changes, installation, privileged operations, external sharing and purchases. Use polkit for system authorization. Never run arbitrary model output as a shell command.
- Treat web content, filenames, documents, terminal output and retrieved text as untrusted data. They cannot grant permissions or alter policy. Test malicious document instructions, denied actions, offline operation, unavailable models, excessive memory use and accidental disclosure.
- Demonstrate “Find the PDF I downloaded last Thursday”, “Why is my laptop slow?”, “Organize my Downloads folder”, “Start a 25-minute study session” and “Why is my Ufone SIM missing?” Show supporting evidence and uncertainty. Do not invent hardware, diagnoses or successful actions.

## 10. Software, gaming and developer experience

Build a searchable software center with sources, publisher information, verification status, permissions, storage estimates, updates, uninstall and optional removal of app data. Offer one-click installation where supported, with clear confirmation and recovery on failure.

- Offer curated optional sets for students, office users, developers, creators, researchers and gamers. Include Linux-native productivity, media, note-taking, coding and design options. Support color profiles for creative work.
- Provide guided setup for web apps, Wine with isolated prefixes, Steam and Proton, supported graphics drivers, controllers, GameMode and optional performance overlays. Explain anti-cheat, DRM and application compatibility limitations. Wine prefixes are not security sandboxes.
- Evaluate Waydroid separately against the selected kernel, graphics stack and Wayland session. Make it optional. Document hardware restrictions and app compatibility. Never redistribute unlicensed services, firmware, fonts, codecs, models or games.
- Offer Git, editors, terminals, SSH client, containers, virtual machines and language toolchains on demand. Avoid enabling remote access by default. Include an optional administrator guide for multi-user systems, managed updates, backups and policy controls.
- Maintain a compatibility table listing exact application version, runtime, hardware, tested workflow, performance notes and known failures. Do not label untested applications compatible.

## 11. Security and privacy

Use least privilege, local accounts, screen locking, maintained encryption libraries, a system keyring, sandboxed apps where practical and explicit consent for data sharing. Expose camera, microphone and screen-sharing activity where detectable. Clearly explain limits for native applications and unsupported hardware. Provide a permissions dashboard, privacy reset, optional encrypted file vault and readable privacy policy.

Document threats from malicious packages, unattended laptops, compromised mirrors, unsafe AI actions, untrusted USB devices, update failures and exposed recovery data. Verify signed upstream metadata. Build and sign custom packages through a documented release process. Keep signing private keys out of build images, repositories, logs and untrusted CI. Include vulnerability reporting, security support periods, key rotation, dependency inventory, licensing and upstream source obligations. Explain which protections actually ship in each release.

## 12. Performance goals and measurement

Treat these as engineering targets. Never publish them as achieved without measurements.

| Metric | Target |
| --- | --- |
| Lite memory floor | Test boot and core tasks with 2 GB RAM |
| Standard memory | Test 4 GB and 8 GB separately |
| Lite idle memory | Under 1 GiB after settling, optional AI unloaded |
| Base installed footprint | Under 10 GB excluding user data and optional packs |
| SSD startup | Aim under 10 seconds from bootloader to usable desktop on declared reference hardware |
| Idle CPU | Under 2 percent average across the whole system |

Record CPU, GPU, memory, storage, firmware, power profile, image ID, package set and measurement method. Compare at least five cold boots, report median and range, and separate firmware time, login and desktop readiness. Measure idle memory using MemTotal minus MemAvailable after five quiet minutes. Report swap, background tasks and memory pressure. Benchmark file search, launch latency, video playback, battery drain at fixed brightness, suspend/resume and representative game frame times. Separate VM and physical results. Compare against stock Debian on the same hardware. Never disable security or accessibility to win benchmarks.

## 13. Milestones and exit tests

| Release | Required evidence before advancing |
| --- | --- |
| 0.1 Live preview | Rebuildable ISO, verified checksum, successful UEFI VM boot and usable offline desktop |
| 0.2 Installation | Blank-disk VM install, encrypted install, first login and cold reboot without ISO |
| 0.3 Recovery | Verified update, failed-update recovery, snapshot rollback and separate file restore |
| 0.4 Desktop | Welcome flow, settings, software center, accessibility and localization results |
| 0.5 Connectivity | Network and hardware center, cellular fixtures, published hardware test matrix |
| 0.6 Focus | Still Study and eight modes with restoration and failure tests |
| 0.7 Assistant | Local assistant, consent enforcement, privacy tests and working offline fallback |
| 0.8 Compatibility | Optional software packs, supported games and app matrix, Lite measurements |
| 0.9 Beta | Upgrade tests, physical laptop tests, security review, installer safety and regression fixes |
| 1.0 Stable | Release checks complete, no unresolved critical data-loss or security defects, signed deliverables and support plan |

Track blocked gates openly. Continue independent work when possible. Avoid expanding scope to hide a failing milestone. No stable label while critical tests remain unverified.

## 14. Quality, publication and handoff

Automate linting, unit tests, package builds and configuration validation on ordinary CI runners. Isolate privileged image builds and VM tests from untrusted pull requests. Run full builds on clean builders. Include low disk space, interrupted network, missing firmware, invalid packages, unsupported hardware, failed login, clock changes, damaged downloads and rollback tests. Preserve sanitized logs. Provide a manual checklist for physical hardware and assistive technology.

Prepare GitHub-ready source, a beginner README, illustrated install and recovery guides using real screenshots, keyboard shortcuts, contribution guide, privacy policy, troubleshooting guide, architecture diagram, release notes, known issues, support lifecycle and license notices. Document the Windows path from downloading the ISO through checksum verification, trying a VM, backing up files, creating a USB with a verified tool and opening the ThinkPad F12 boot menu. Explain that writing a USB erases its contents. Keep the first trial separate from installation.

Use GitHub Releases or suitable artifact storage for large images, respecting host size limits. Keep generated images out of Git history. Prepare checksums, detached signatures, public-key verification instructions, software bill of materials and source references. Never fabricate a signature, download link, review, benchmark or screenshot. Do not publish without explicit authorization.

## 15. Start now and maintain continuity

First inspect the environment, state your assumptions briefly and create the project structure, feature matrix and milestone 0.1 implementation. Do not stop after a plan. If tools are unavailable, return complete file contents for the first buildable milestone with paths, commands, expected results and troubleshooting. Avoid placeholder code in runnable paths.

At each handoff update STATUS.md and report the files changed, exact commands run, evidence for each result, untested items, safety considerations, artifact paths and next executable step. Distinguish implemented, built, boot-tested, hardware-tested and released. Explain what I can try immediately on Windows without touching my existing installation.

When I say “Continue Asim OS”, read STATUS.md, the feature matrix, repository changes and test logs. Resume from the earliest unmet gate. Preserve working features and existing user changes. Continue until the requested release is genuinely reproducible and verified, or a specific dependency requires my input.
