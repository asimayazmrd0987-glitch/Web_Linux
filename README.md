<<<<<<< HEAD
# HyperLinux 2.0

HyperLinux turns the original Web Linux project into a desktop for learning the Linux command line. The desktop is React. Terminal runs BusyBox ash on a real Alpine-packaged Linux 6.12 x86 kernel inside a v86 WebAssembly worker. The guest has 192 MiB of RAM and no external network connection. All VM assets ship with the site.

## First five minutes

1. Wait for **VM online** and the shell prompt. Type `help`, then `missions`.
2. Read the first task. Use **Show hint** to see an example. Clicking that example inserts it at your cursor. Check the line and press Enter yourself.
3. After the first task, open **Home** to see location.txt. Open the file, edit it, save, then run `cat ~/location.txt` in Terminal.
4. Use **Check work** after each task. The checks look at the guest's files and modes. The exercises cover navigation, hidden files, permissions, processes, log review, pipelines, integrity checking, shell scripts, archives and reporting. Logs and reports are synthetic. The missions are guided practice and have simple checks, not an exam.
5. Use **Settings → Save now** and **Export home** for a local .tar.gz backup. File downloads are also available in Files.

Press Ctrl+K to search 42 launchers, Ctrl+Alt+T for the shell, Ctrl+C to interrupt, Tab to complete a path and Up for history. Type `guide` for examples, `neofetch` for guest information and `busybox` to list installed tools. Use + Console for a second independent shell. The two shells share files and processes. Closing the terminal hides it, preserving your session. Use Power → Restart Linux to end the running sessions.

Drag a title bar to move a window. Double-click it to maximize and drag the lower-right corner to resize. The numbered buttons select workspaces. Applications have a single instance and follow you if you reopen them on another workspace. A right-click on the desktop brings up quick actions. The sound toggle controls notification chimes.

## Run the source

Use Node 22.12+ and npm in the original nested app directory.

```sh
cd Web_Based_Ubuntu_Linux/app
npm ci
npm run dev
```

Open the local URL Vite prints, normally http://localhost:4177/. Run `npm run build` for a production build, then `npm run preview` to check it. The build type-checks TypeScript and bundles the new JS/JSX shell. The JS/JSX changes are covered by browser tests, not TypeScript checking.

## Static hosting and Vercel

For a repository-root deployment, use the supplied vercel.json. If Vercel already uses Web_Based_Ubuntu_Linux/app as Root Directory, use the Vite preset there, `npm ci`, `npm run build` and output directory `dist`. Publish only the static output. Use a trailing slash for subdirectory URLs. Serve WebAssembly as application/wasm, and vm/rootfs.gz as a binary asset without automatic decompression. Workers require HTTP or HTTPS. Opening index.html as a file will fail. Deploy to a preview first, verify boot, and keep your current production deployment until you are satisfied.

## Browser checks

With the development server running, in another shell in the app directory run the following. Set the CHROME environment variable to your local Chrome or Chromium executable if it differs from /usr/bin/chromium.

```sh
npm test
npm run labs
node scripts/apps.mjs
```

The UI test exercises both consoles, file editing, the first mission, workspaces and phone sizing. The lab test runs every exercise command, checks the results and exercises reload, restart and reset. The launcher test opens each app and checks for render errors. It does not test every feature. Recorder permissions and physical devices need separate browser testing. The UI and launcher tests also accept URL pointing to a production preview. The lab test imports source modules and needs the Vite dev server. See AUDIT.md for the original input inventory.

## Boundaries

* This is a small BusyBox-based lab with a custom initramfs. There is no full Ubuntu userspace, package manager, sudo, systemd or internet connection inside the guest. Web Resources opens links outside the guest. Do not use this project as a security boundary for untrusted programs.
* Home snapshots live in localStorage on the current browser origin. Use one tab at a time. Autosave is debounced after terminal Enter and desktop file writes. For long-running commands use Save now after completion. Wait for Saved locally before leaving. Changes outside /home/user, shell sessions and processes are temporary. Reset practice data removes the saved home and mission progress. Desktop preferences and other apps' storage are separate.
* The compressed home budget is 96 KiB, including trash. The editor and text importer support small UTF-8 files up to 96,000 bytes. Individual file exports support up to 480,000 bytes. If home grows too large, export individual files, empty unwanted trash and save again. Export home is a regular tar archive for local use. There is no single-click archive reimport.
* No migration of the old simulated terminal filesystem is included. Keep your original deployment or export any important older data before switching. The system apps, Markdown and JSON file tools use guest storage. Other utilities can use browser storage or local device media.
* The bundled Linux, BusyBox, BIOS, v86 and fonts retain their own licenses. See public/vm/SOURCES.txt, public/vm/SHA256SUMS and public/licenses under the app. Before public distribution, arrange corresponding source availability for the exact GPL/LGPL components including their build recipes, configurations and patches. The MIT license covers the application code only.

## VM maintenance

The app includes ready-to-serve assets under public/vm. To change the guest startup, edit scripts/init. Extract the static x86 bin/busybox.static from the version in public/vm/SOURCES.txt and run `python3 scripts/rootfs.py /path/to/busybox.static` from the app directory. Use the listed Alpine kernel package's boot/vmlinuz-virt. The matching kernel config is in scripts/kernel.config. Copy libv86.js, v86.wasm and v86-fallback.wasm together from the pinned npm v86 build. Refresh checksums after changing assets and retest both shells and restore.
=======
![](https://capsule-render.vercel.app/api?type=waving&color=0:FF0055,100:FFAA00&height=120&section=header&text=WEB%20LINUX&fontSize=36&fontColor=ffffff&animation=fadeIn)

---

<p align="center">
  <b>Web Linux</b> is a fully functional, browser-based simulation of the Ubuntu desktop environment. It runs entirely in your browser with no installation, no backend, and no data ever leaving your device — making it ideal for demos, education, and private experimentation.
</p>

---

# What is Web Linux?

Web Linux is not a static mock-up. It is a **working desktop operating system** rendered in the browser, complete with:

- A functional window manager (move, resize, minimize, maximize, close)
- A taskbar with activities, clock (live date/time), and system tray
- A dock with pinned applications
- A desktop with draggable icons and file drop-zones
- 60+ working applications, each with their own state, UI, and logic

It is designed to feel native and responsive — like opening a real Ubuntu session — while running safely inside any modern browser tab.

---

## 🚀 Live Demo

👉 **[Try it now on Vercel](https://web-linux-delta.vercel.app/)** —> open the link and start using a full Linux desktop instantly. No sign-up, no download, no cookies.

---

## Features

### Desktop Environment
- **GNOME-style top panel** with Activities button, live clock with tooltip, and a unified system tray
- **Dock** with pinned applications, animated launch, and running indicators
- **Draggable desktop icons** with grid-snapping and collision detection (no overlapping icons)
- **File-drop zones** that react only to real files, not icon drags
- **Custom Ubuntu-orange theming** with frosted glass (backdrop-blur) surfaces
- **Dark / Light mode** toggle

### 🌐 Built-in Browser
A fully functional web browser with:
- Multi-tab support with history (back / forward / refresh)
- Bookmarks bar with persistent storage
- **Real YouTube player** using the official `/embed/` endpoint — paste any YouTube link and it plays inside the browser
- **Real OpenStreetMap** embed for live maps
- Simulated pages for sites that block embedding (Google, Twitter, etc.) with working search forms
- **Simulated privacy toolbar**: VPN toggle (with randomized IP display), ad blocker, VM mode indicator
- **Download manager** with progress bars, triggered from simulated pages
- Homepage with quick links, search, and news feed

### 🧮 Calculator
- **Standard mode** (basic arithmetic, percentage, memory)
- **Scientific mode** (sin, cos, tan, log, ln, sqrt, factorial, constants π and e)
- Full keyboard support
- Persistent calculation history
- Memory functions (MC, MR, M+, M−)

### 💻 Terminal
- Command-line interface with command parsing
- Basic Unix-like commands (`ls`, `pwd`, `echo`, `clear`, `help`, `whoami`, `date`, `uptime`)
- Command history navigation with arrow keys

### 📁 File Manager
- Folder navigation with breadcrumbs
- File and folder creation / deletion
- Drag-and-drop support

### Games
Snake • Tetris • Chess • Flappy Bird • Minesweeper • 2048 • Pong • Solitaire • Sudoku • Tic-Tac-Toe • Memory Match

### Developer Tools
- **Code Editor** with syntax highlighting and live HTML preview
- **API Tester** for HTTP requests
- **JSON Formatter**
- **Regex Tester**
- **Git Client** (UI)
- **FTP Client** (UI)

### Creative & Media
- **Drawing** canvas
- **Whiteboard**
- **Photo Editor**
- **Music Player** and **Video Player**
- **Voice Recorder**
- **Screen Recorder**
- **Matrix Rain** effect

### Productivity
- **Text Editor**
- **Notes**
- **Todo** list
- **Reminders**
- **Calendar**
- **Contacts**
- **Email** (UI)
- **Spreadsheet**
- **Document Viewer**
- **RSS Reader**

### Security & System
- **Password Manager**
- **System Monitor** (CPU, memory, network simulation)
- **Network Tools**
- **Settings** app with wallpaper upload and sound testing
- **Archive Manager**
- **Base64 Tool**
- **Color Picker** and **Color Palette**

### Miscellaneous
- **Weather** widget
- **Clock** and **Stopwatch**
- **Chat** interface
- **Ascii Art** generator
- **Image Gallery** and **Image Viewer**
- **Media Converter**

---

## System Integration (Where Possible)

Web Linux reads **real hardware data** when the browser permits:

| Data | Source | Notes |
|---|---|---|
| Battery % and charging state | `navigator.getBattery()` | Live updates; graceful fallback on Firefox/Safari |
| Online / offline status | `navigator.onLine` + events | Instant detection |
| Network signal | `navigator.connection.effectiveType` | Mapped to signal bars (privacy-safe approximation) |
| System theme preference | `prefers-color-scheme` | Auto-detects user's OS setting |

For data the browser sandbox blocks (exact Wi-Fi SSID, RSSI, controlling hardware), the UI is **honest** — it shows simulated values and clearly labels them.

---

## Tech Stack

- **React 18** with TypeScript
- **Vite** for fast development and optimized production builds
- **Tailwind CSS** for styling
- **Lucide React** for icons
- **date-fns** for date/time formatting
- **Zustand-style** state management via `useOSStore` hook (useReducer + Context)
- Pure CSS animations (no Framer Motion dependency)
- No backend, no third-party network calls — 100% client-side

---

## Getting Started

### Prerequisites
- Node.js 18+
- npm, yarn, or pnpm

### Installation

```bash
# Clone the repository
git clone https://github.com/Abyss-Corp/Web-Linux.git
cd Web-Linux/Web_Based_Ubuntu_Linux/app

# Install dependencies
npm install

# Start the development server
npm run dev
```

---

## 📂 Project Structure
```
Web_Based_Ubuntu_Linux/app/
├── public/
│   └── favicon.svg              # Ubuntu-orange terminal icon
├── src/
│   ├── apps/                    # All 60+ applications (one file each)
│   │   ├── Browser.tsx
│   │   ├── Calculator.tsx
│   │   ├── Terminal.tsx
│   │   ├── FileManager.tsx
│   │   ├── Snake.tsx, Tetris.tsx, ...
│   │   ├── Settings.tsx
│   │   ├── AppRouter.tsx        # Maps appId → component
│   │   └── registry.ts          # App metadata + icon mapping
│   ├── components/              # Desktop shell
│   │   ├── Desktop.tsx          # Desktop + icons
│   │   ├── TopPanel.tsx         # Top bar (activities, clock, tray)
│   │   ├── Dock.tsx             # Bottom dock
│   │   ├── AppLauncher.tsx      # Full-screen app grid
│   │   ├── Window.tsx           # Draggable, resizable window
│   │   └── ...
│   ├── hooks/
│   │   ├── useOSStore.tsx       # Global OS state + reducer
│   │   └── useSystemStats.ts    # Real battery / network telemetry
│   ├── lib/                     # Utilities
│   ├── types/                   # TypeScript type definitions
│   ├── App.tsx                  # Root component
│   ├── main.tsx                 # Entry point
│   └── index.css                # Global styles + custom scrollbars
├── index.html
├── package.json
├── tailwind.config.js
├── vite.config.ts
└── tsconfig.json
```

---

## 🤝 Contributing
Contributions are welcome — whether it is a typo fix, a bug report, or a full new application.
Fork the repository
Create a feature branch (git checkout -b feature/amazing-app)
Commit your changes (git commit -m "feat: add amazing app")
Push to your fork (git push origin feature/amazing-app)
Open a Pull Request
Adding a New Application
Create a new file in src/apps/YourApp.tsx
Export a default React component
Register it in src/apps/registry.ts with an id, name, category, and icon
The app will automatically appear in the launcher and be launchable from the OS state
Bug Reports
Open an issue with:
Steps to reproduce
Expected vs. actual behavior
Screenshot if applicable

---

## 🔒 Privacy & Security
No backend. The application is entirely client-side.
No third-party network calls. Your data stays in your browser.
No telemetry, no analytics, no cookies.
Works offline after the first load (cacheable via Vite PWA plugin if enabled).
The only data written to your device is localStorage entries for:
Bookmarks (browser_bookmarks)
Calculator history (calc_history)
Calculator memory (calc_memory)
Theme preference
Custom wallpaper
You can clear all of this at any time from your browser's storage settings.

---

## ⚠️ Known Limitations
No real system control. The browser sandbox prevents direct hardware or OS interaction.
Some external sites cannot be embedded in the built-in browser due to their X-Frame-Options / CSP headers. The browser shows a simulated page with an "open externally" link instead.
Single-session. Window positions and open apps reset on page reload (intentional — keeps the tool stateless).
Desktop icon positions reset on reload (same reason).
These are architectural choices for privacy and portability, not oversights.

---

## 🗺️ Roadmap
Pan/zoom on desktop canvas for large icon grids
Multi-monitor simulation
Customizable keyboard shortcuts
Persistent desktop state (optional opt-in)
Additional languages (i18n)
More applications: Paint, Music Composer, Database Manager
Accessibility pass (keyboard navigation, screen-reader labels, high-contrast theme)

---

## 📜 License
This project is licensed under the MIT License — see the LICENSE file for details.

---

## 🙏 Acknowledgments
Ubuntu and Canonical for design inspiration
GNOME for the desktop interaction model
Lucide for the beautiful icon set
Tailwind CSS team for the utility-first framework
The open-source community for making tools like this possible

---

<p align="center">
<b>Made with Dedecation for the open-source community</b><br/>
<sub>If this project helped you, consider giving it a ⭐ on GitHub!</sub>
</p>
>>>>>>> origin/main
