# Original archive review

Each non-directory entry from the original ZIP was read and CRC checked. Text was decoded, source scanned for the listed browser APIs and dynamic code, standard JSON parsed and bitmap images decoded. File names under the nested app are shown relative to that directory. The signals describe the original contents. An unchanged file may belong to a retired interface. This is an automated inventory with targeted code review and browser tests. It does not establish that all code paths are correct.

## Main changes

* Replaced a syntactically broken shell parser with interactive serial consoles. Removed duplicate launcher JSX attributes and corrected the build workflow.
* Replaced separate simulated files and processes in the desktop with views of the running guest. Moved Markdown and JSON file actions to the guest.
* Removed the old JS runner, mock network clients and plain-text password manager from active routes. Retained the original unused modules for reference. The old desktop and unused modules are outside the production import graph.
* Scoped previously global game and calculator keyboard listeners. Sanitized rendered Markdown, rich notes and highlighted matches. Restricted formulas to arithmetic parsing and bounded cell ranges.
* New project files, VM assets and scripts are documented separately in README.md.

| Input file | Original checks and signals | Source disposition |
|---|---|---|
| `.github/workflows/jekyll-docker.yml` | 20 lines | Replaced or retired |
| `.gitignore` | 3 lines | Updated |
| `LICENSE` | 21 lines | Unchanged |
| `README.md` | 281 lines | Updated |
| `SECURITY.md` | 21 lines | Updated |
| `.gitignore` | 3 lines | Unchanged |
| `README.md` | 73 lines | Updated |
| `components.json` | 22 lines · JSON parsed | Unchanged |
| `eslint.config.js` | 23 lines | Unchanged |
| `index.html` | 13 lines | Updated |
| `info.md` | 31 lines | Updated |
| `package-lock.json` | 8274 lines · JSON parsed | Updated |
| `package.json` | 80 lines · JSON parsed | Updated |
| `postcss.config.js` | 6 lines | Unchanged |
| `public/favicon.svg` | 7 lines | Updated |
| `public/wallpaper-1080x1920.jpg` | Decoded 1080 × 1920 | Unchanged |
| `public/wallpaper-2560x1600.jpg` | Decoded 2560 × 1600 | Unchanged |
| `public/wallpaper-3200x2000.jpg` | Decoded 3200 × 2000 | Unchanged |
| `public/wallpaper-5120x2880.jpg` | Decoded 5120 × 2880 | Unchanged |
| `public/wallpaper-Ripple.jpg` | Decoded 2560 × 1600 | Unchanged |
| `public/wallpaper-dark1.jpg` | Decoded 2560 × 1600 | Unchanged |
| `public/wallpaper-default.jpg` | Decoded 2560 × 1600 | Unchanged |
| `public/wallpaper-fg.jpg` | Decoded 1600 × 900 | Unchanged |
| `public/wallpaper-honey.jpg` | Decoded 5120 × 2880 | Unchanged |
| `public/wallpaper-leaf.jpg` | Decoded 2560 × 1600 | Unchanged |
| `public/wallpaper-light.jpg` | Decoded 1920 × 1080 | Unchanged |
| `public/wallpaper-mount.png` | Decoded 5120 × 2880 | Unchanged |
| `public/wallpaper-nature.jpg` | Decoded 1920 × 1080 | Unchanged |
| `public/wallpaper-nerd.jpg` | Decoded 5472 × 3648 | Unchanged |
| `public/wallpaper-path.jpg` | Decoded 2560 × 1600 | Unchanged |
| `public/wallpaper-ret.jpg` | Decoded 736 × 1402 | Unchanged |
| `public/wallpaper-stars.jpg` | Decoded 7042 × 4699 | Unchanged |
| `public/wallpaper-summer.jpg` | Decoded 2560 × 1600 | Unchanged |
| `public/wallpaper-tech.jpg` | Decoded 1920 × 1080 | Unchanged |
| `public/wallpaper-tree.png` | Decoded 5120 × 2880 | Unchanged |
| `public/wallpaper-water.jpg` | Decoded 2560 × 1600 | Unchanged |
| `src/App.css` | 42 lines | Unchanged |
| `src/App.tsx` | 224 lines · global keys | Replaced or retired |
| `src/apps/ApiTester.tsx` | 479 lines · network API | Unchanged |
| `src/apps/AppRouter.tsx` | 185 lines | Updated |
| `src/apps/ArchiveManager.tsx` | 360 lines · browser storage | Unchanged |
| `src/apps/AsciiArt.tsx` | 393 lines | Unchanged |
| `src/apps/Base64Tool.tsx` | 364 lines | Unchanged |
| `src/apps/Browser.tsx` | 395 lines · browser storage | Unchanged |
| `src/apps/Calculator.tsx` | 399 lines · global keys, browser storage | Updated |
| `src/apps/Calendar.tsx` | 562 lines · browser storage | Unchanged |
| `src/apps/Chat.tsx` | 484 lines · browser storage | Unchanged |
| `src/apps/Chess.tsx` | 570 lines | Unchanged |
| `src/apps/Clock.tsx` | 565 lines · browser storage | Unchanged |
| `src/apps/CodeEditor.tsx` | 524 lines · HTML rendering, dynamic JS | Unchanged |
| `src/apps/ColorPalette.tsx` | 386 lines · browser storage | Unchanged |
| `src/apps/ColorPicker.tsx` | 359 lines · browser storage | Unchanged |
| `src/apps/Contacts.tsx` | 238 lines · browser storage | Unchanged |
| `src/apps/DocumentViewer.tsx` | 275 lines · global keys | Unchanged |
| `src/apps/Drawing.tsx` | 413 lines · global keys | Updated |
| `src/apps/Email.tsx` | 464 lines · browser storage | Unchanged |
| `src/apps/FileManager.tsx` | 413 lines | Unchanged |
| `src/apps/FlappyBird.tsx` | 297 lines · global keys, browser storage | Updated |
| `src/apps/FtpClient.tsx` | 255 lines | Unchanged |
| `src/apps/Game2048.tsx` | 280 lines · global keys, browser storage | Updated |
| `src/apps/GitClient.tsx` | 378 lines | Unchanged |
| `src/apps/ImageGallery.tsx` | 276 lines | Unchanged |
| `src/apps/ImageViewer.tsx` | 272 lines · global keys | Updated |
| `src/apps/JsonFormatter.tsx` | 402 lines | Updated |
| `src/apps/MarkdownPreview.tsx` | 293 lines · HTML rendering | Updated |
| `src/apps/MatrixRain.tsx` | 253 lines | Unchanged |
| `src/apps/MediaConverter.tsx` | 253 lines | Unchanged |
| `src/apps/Memory.tsx` | 269 lines · browser storage | Unchanged |
| `src/apps/Minesweeper.tsx` | 346 lines · browser storage | Unchanged |
| `src/apps/MusicPlayer.tsx` | 306 lines · global keys | Updated |
| `src/apps/NetworkTools.tsx` | 321 lines | Unchanged |
| `src/apps/Notes.tsx` | 420 lines · HTML rendering, browser storage | Updated |
| `src/apps/PasswordManager.tsx` | 212 lines · browser storage | Unchanged |
| `src/apps/PhotoEditor.tsx` | 342 lines | Updated |
| `src/apps/Pong.tsx` | 349 lines · global keys | Updated |
| `src/apps/RegexTester.tsx` | 432 lines · HTML rendering | Updated |
| `src/apps/Reminders.tsx` | 228 lines · browser storage | Unchanged |
| `src/apps/RssReader.tsx` | 245 lines · browser storage | Unchanged |
| `src/apps/ScreenRecorder.tsx` | 416 lines · browser storage | Updated |
| `src/apps/Settings.tsx` | 515 lines · browser storage | Unchanged |
| `src/apps/Snake.tsx` | 274 lines · global keys, browser storage | Updated |
| `src/apps/Solitaire.tsx` | 445 lines | Unchanged |
| `src/apps/Spreadsheet.tsx` | 441 lines · dynamic JS, browser storage | Updated |
| `src/apps/Sudoku.tsx` | 386 lines · global keys, browser storage | Updated |
| `src/apps/SystemMonitor.tsx` | 360 lines | Unchanged |
| `src/apps/Terminal.tsx` | 1385 lines · dynamic JS | Replaced or retired |
| `src/apps/Tetris.tsx` | 441 lines · global keys, browser storage | Updated |
| `src/apps/TextEditor.tsx` | 446 lines · global keys, browser storage | Unchanged |
| `src/apps/TicTacToe.tsx` | 254 lines | Unchanged |
| `src/apps/Todo.tsx` | 394 lines · browser storage | Unchanged |
| `src/apps/VideoPlayer.tsx` | 297 lines · global keys | Updated |
| `src/apps/VoiceRecorder.tsx` | 382 lines · browser storage | Updated |
| `src/apps/Weather.tsx` | 447 lines | Unchanged |
| `src/apps/Whiteboard.tsx` | 338 lines · global keys | Updated |
| `src/apps/registry.ts` | 521 lines | Unchanged |
| `src/components/AppLauncher.tsx` | 242 lines · global keys | Updated |
| `src/components/BootSequence.tsx` | 170 lines | Unchanged |
| `src/components/ContextMenu.tsx` | 227 lines | Unchanged |
| `src/components/Desktop.tsx` | 295 lines | Unchanged |
| `src/components/Dock.tsx` | 199 lines | Unchanged |
| `src/components/LoginScreen.tsx` | 163 lines | Unchanged |
| `src/components/NotImplemented.tsx` | 55 lines | Unchanged |
| `src/components/NotificationCenter.tsx` | 181 lines | Unchanged |
| `src/components/NotificationSystem.tsx` | 136 lines | Unchanged |
| `src/components/TopPanel.tsx` | 362 lines | Unchanged |
| `src/components/WindowFrame.tsx` | 413 lines | Unchanged |
| `src/components/WindowManager.tsx` | 25 lines | Unchanged |
| `src/components/ui/accordion.tsx` | 64 lines | Unchanged |
| `src/components/ui/alert-dialog.tsx` | 155 lines | Unchanged |
| `src/components/ui/alert.tsx` | 66 lines | Unchanged |
| `src/components/ui/aspect-ratio.tsx` | 11 lines | Unchanged |
| `src/components/ui/avatar.tsx` | 51 lines | Unchanged |
| `src/components/ui/badge.tsx` | 46 lines | Unchanged |
| `src/components/ui/breadcrumb.tsx` | 109 lines | Unchanged |
| `src/components/ui/button-group.tsx` | 83 lines | Unchanged |
| `src/components/ui/button.tsx` | 62 lines | Unchanged |
| `src/components/ui/calendar.tsx` | 220 lines | Unchanged |
| `src/components/ui/card.tsx` | 92 lines | Unchanged |
| `src/components/ui/carousel.tsx` | 239 lines | Unchanged |
| `src/components/ui/chart.tsx` | 357 lines · HTML rendering | Unchanged |
| `src/components/ui/checkbox.tsx` | 32 lines | Unchanged |
| `src/components/ui/collapsible.tsx` | 31 lines | Unchanged |
| `src/components/ui/command.tsx` | 182 lines | Unchanged |
| `src/components/ui/context-menu.tsx` | 252 lines | Unchanged |
| `src/components/ui/dialog.tsx` | 141 lines | Unchanged |
| `src/components/ui/drawer.tsx` | 135 lines | Unchanged |
| `src/components/ui/dropdown-menu.tsx` | 255 lines | Unchanged |
| `src/components/ui/empty.tsx` | 104 lines | Unchanged |
| `src/components/ui/field.tsx` | 246 lines | Unchanged |
| `src/components/ui/form.tsx` | 167 lines | Unchanged |
| `src/components/ui/hover-card.tsx` | 44 lines | Unchanged |
| `src/components/ui/input-group.tsx` | 170 lines | Unchanged |
| `src/components/ui/input-otp.tsx` | 75 lines | Unchanged |
| `src/components/ui/input.tsx` | 21 lines | Unchanged |
| `src/components/ui/item.tsx` | 193 lines | Unchanged |
| `src/components/ui/kbd.tsx` | 28 lines | Unchanged |
| `src/components/ui/label.tsx` | 24 lines | Unchanged |
| `src/components/ui/menubar.tsx` | 274 lines | Unchanged |
| `src/components/ui/navigation-menu.tsx` | 168 lines | Unchanged |
| `src/components/ui/pagination.tsx` | 127 lines | Unchanged |
| `src/components/ui/popover.tsx` | 48 lines | Unchanged |
| `src/components/ui/progress.tsx` | 29 lines | Unchanged |
| `src/components/ui/radio-group.tsx` | 45 lines | Unchanged |
| `src/components/ui/resizable.tsx` | 54 lines | Unchanged |
| `src/components/ui/scroll-area.tsx` | 58 lines | Unchanged |
| `src/components/ui/select.tsx` | 188 lines | Unchanged |
| `src/components/ui/separator.tsx` | 28 lines | Unchanged |
| `src/components/ui/sheet.tsx` | 137 lines | Unchanged |
| `src/components/ui/sidebar.tsx` | 726 lines · global keys | Unchanged |
| `src/components/ui/skeleton.tsx` | 13 lines | Unchanged |
| `src/components/ui/slider.tsx` | 63 lines | Unchanged |
| `src/components/ui/sonner.tsx` | 38 lines | Unchanged |
| `src/components/ui/spinner.tsx` | 16 lines | Unchanged |
| `src/components/ui/switch.tsx` | 31 lines | Unchanged |
| `src/components/ui/table.tsx` | 114 lines | Unchanged |
| `src/components/ui/tabs.tsx` | 66 lines | Unchanged |
| `src/components/ui/textarea.tsx` | 18 lines | Unchanged |
| `src/components/ui/toggle-group.tsx` | 81 lines | Unchanged |
| `src/components/ui/toggle.tsx` | 45 lines | Unchanged |
| `src/components/ui/tooltip.tsx` | 61 lines | Unchanged |
| `src/hooks/use-mobile.ts` | 19 lines | Unchanged |
| `src/hooks/useFileSystem.ts` | 330 lines · browser storage | Unchanged |
| `src/hooks/useOSStore.tsx` | 586 lines · browser storage | Unchanged |
| `src/hooks/useSystemStats.ts` | 135 lines | Unchanged |
| `src/index.css` | 172 lines | Updated |
| `src/lib/utils.ts` | 6 lines | Unchanged |
| `src/main.tsx` | 5 lines | Updated |
| `src/pages/Home.tsx` | 20 lines | Unchanged |
| `src/types/index.ts` | 258 lines | Unchanged |
| `tailwind.config.js` | 84 lines | Unchanged |
| `tsconfig.app.json` | 34 lines | Updated |
| `tsconfig.json` | 17 lines | Unchanged |
| `tsconfig.node.json` | 26 lines | Unchanged |
| `vite.config.ts` | 18 lines | Updated |
| `plan.md` | 135 lines | Updated |
