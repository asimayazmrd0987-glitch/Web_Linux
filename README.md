# Asim OS · Web edition

This preview builds on HyperLinux 2.0. Run it in a desktop browser. The separate [native Debian build](native/README.md) is experimental. See [project status](STATUS.md) for verification and limitations.

## Try the new desktop

Press **Ctrl+K**, type an app name and press Enter.

- **Still Study** pauses selected launcher apps during a timed session, even if you close its window. Click the countdown to pause, extend or end it. The timer uses local browser storage. You can opt into a local history of up to 50 session endings and clear it at any time. It covers app windows in this desktop, leaves background processes running and cannot control other tabs or the host OS.
- **Desktop Modes** offers eight presets, Standard for resetting the mode, a panel palette and reduced motion. These adjust web preferences and shortcuts. Battery and Gaming do not change hardware performance. Privacy hides alerts and shortcuts without locking the desktop.
- **Subora** offers local rules and links for common questions. It can also query an already installed browser model through the optional LanguageModel API. Open On-device AI and click Ask local model. No model download, shell access or cloud service is used.
- **Hardware Center** runs read-only Linux guest commands and provides separate ThinkPad and SIM guidance. Search for WWAN, cellular or modem to open it.

## Linux lab

HyperLinux turns the original Web Linux project into a desktop for learning the Linux command line. The desktop is React. Terminal runs BusyBox ash on a real Alpine-packaged Linux 6.12 x86 kernel inside a v86 WebAssembly worker. The guest has 192 MiB of RAM and no external network connection. All VM assets ship with the site.

## First five minutes

1. Wait for **VM online** and the shell prompt. Type `help`, then `missions`.
2. Read the first task. Use **Show hint** to see an example. Clicking that example inserts it at your cursor. Check the line and press Enter yourself.
3. After the first task, open **Home** to see location.txt. Open the file, edit it, save, then run `cat ~/location.txt` in Terminal.
4. Use **Check work** after each task. The checks look at the guest's files and modes. The exercises cover navigation, hidden files, permissions, processes, log review, pipelines, integrity checking, shell scripts, archives and reporting. Logs and reports are synthetic. The missions are guided practice and have simple checks, not an exam.
5. Use **Settings → Save now** and **Export home** for a local .tar.gz backup. File downloads are also available in Files.

Press Ctrl+K to search the launchers, Ctrl+Alt+T for the shell, Ctrl+C to interrupt, Tab to complete a path and Up for history. Type `guide` for examples, `neofetch` for guest information and `busybox` to list installed tools. Use + Console for a second independent shell. The two shells share files and processes. Closing the terminal hides it, preserving your session. Use Power → Restart Linux to end the running sessions.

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

## Desktop shortcuts

With a window active on a wide screen, press **Ctrl + Alt + Left** or **Right** to tile it, **Ctrl + Alt + Up** to maximize and **Ctrl + Alt + Down** to return to its saved geometry. The browser or host desktop can reserve these shortcuts. Desktop Modes includes a short English and Urdu guide.

Without an installed browser model, Subora continues to suggest actions through offline rules. Model output is displayed as plain text. Verify suggestions before acting. The local model has no access to guest files, messages, hardware or terminal execution.
