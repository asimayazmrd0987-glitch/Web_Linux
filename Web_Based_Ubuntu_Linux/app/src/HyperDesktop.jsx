import React, { useState, useEffect, lazy, Suspense } from "react";
import {
  Minus,
  Square,
  Copy,
  X,
  Volume2,
  VolumeX,
  Power,
  Maximize,
  Search,
  CalendarDays,
  Calculator,
  AlarmClock,
  ClipboardCheck,
  Gamepad2,
  Paintbrush,
  Music,
  Image,
  CodeXml,
  Play,
} from "lucide-react";
import "@fontsource/space-grotesk/latin-500.css";
import "@fontsource/space-grotesk/latin-700.css";
import "@fontsource/jetbrains-mono/latin-400.css";
import "@fontsource/jetbrains-mono/latin-700.css";
import { Mark, Icon } from "./Icons";
import Terminal from "./apps/LinuxConsole";
import {
  boot,
  notify,
  useMachine,
  read,
  write,
  restart,
  save,
} from "./machine";
import { APP_REGISTRY } from "./apps/registry";
import { Tools } from "./Tools";
import "./desktop.css";
const Legacy = lazy(() => import("./apps/AppRouter"));
import { Asim, asimApps, keywords, useStudy, icons } from "./Asim";
const system = {
  terminal: "Terminal",
  filemanager: "Files",
  texteditor: "Text Editor",
  labs: "Training Labs",
  guide: "Command Guide",
  systemmonitor: "System Monitor",
  settings: "Settings",
  browser: "Web Resources",
  trash: "Trash",
  ...asimApps,
};
const classic =
  "calculator calendar notes todo clock spreadsheet reminders whiteboard musicplayer videoplayer imageviewer photoeditor voicerecorder screenrecorder minesweeper snake tetris tictactoe game2048 sudoku chess memory pong solitaire flappybird jsonformatter regextester markdownpreview base64tool colorpalette drawing colorpicker asciiart".split(
    " ",
  );
const apps = [...Object.keys(system), ...classic];
const registry = Object.fromEntries(APP_REGISTRY.map((a) => [a.id, a]));
const title = (id) => system[id] || registry[id]?.name || "Applications";
const pins = [
  "terminal",
  "filemanager",
  "browser",
  "texteditor",
  "labs",
  "study",
  "systemmonitor",
  "settings",
];
const getIcon = (id) =>
  ({
    ...icons,
    calculator: Calculator,
    calendar: CalendarDays,
    clock: AlarmClock,
    todo: ClipboardCheck,
    drawing: Paintbrush,
    musicplayer: Music,
    imageviewer: Image,
    videoplayer: Play,
  })[id] ||
  {
    Games: Gamepad2,
    Development: CodeXml,
    Productivity: ClipboardCheck,
    Multimedia: Music,
  }[registry[id]?.category];
function initial(id, space = 1) {
  const t = id === "terminal",
    W = innerWidth,
    H = innerHeight;
  const width = t
    ? Math.min(780, Math.max(609, W * 0.49))
    : system[id]
      ? id === "labs"
        ? 580
        : 740
      : registry[id].defaultSize.width;
  const height = t
    ? Math.min(530, Math.max(444, H * 0.565))
    : system[id]
      ? 550
      : registry[id].defaultSize.height;
  return {
    id,
    space,
    width,
    height,
    x: t ? W * 0.135 : id === "labs" ? W - width - 35 : (W - width) / 2,
    y: t ? H * 0.16 : (H - height) / 2 - 17,
  };
}
const bound = (n, min, max) => Math.max(min, Math.min(n, max));
class Catch extends React.Component {
  state = { error: false };
  static getDerivedStateFromError() {
    return { error: true };
  }
  render() {
    return this.state.error ? (
      <div className="pad">This app stopped. Close and reopen it to retry.</div>
    ) : (
      this.props.children
    );
  }
}
function Launcher({ open }) {
  const [q, set] = useState("");
  const entries = apps.filter((id) =>
    (
      title(id) +
      " " +
      id +
      " " +
      (registry[id]?.category || "") +
      " " +
      (keywords[id] || "")
    )
      .toLowerCase()
      .includes(q.trim().toLowerCase()),
  );
  return (
    <section className="popup launcher">
      <label>
        <Search size={18} />
        <input
          autoFocus
          placeholder="Search applications"
          value={q}
          onChange={(e) => set(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === "Enter" && entries.length) open(entries[0]);
          }}
        />
      </label>
      <div>
        {entries.map((id) => (
          <button key={id} onClick={() => open(id)}>
            <Icon id={id} other={getIcon(id)} />
            {title(id)}
          </button>
        ))}
        {!entries.length && <p>No results</p>}
      </div>
    </section>
  );
}
function Clock() {
  const [time, set] = useState(new Date());
  useEffect(() => {
    const t = setInterval(() => set(new Date()), 1000);
    return () => clearInterval(t);
  }, []);
  return (
    <>
      {time.toLocaleDateString("en-US", {
        weekday: "short",
        month: "short",
        day: "numeric",
      })}
      <b>
        {time.toLocaleTimeString("en-GB", {
          hour: "2-digit",
          minute: "2-digit",
        })}
      </b>
    </>
  );
}
function chime() {
  try {
    const audio = new AudioContext(),
      tone = audio.createOscillator(),
      gain = audio.createGain();
    tone.frequency.value = 740;
    gain.gain.value = 0.04;
    gain.gain.exponentialRampToValueAtTime(0.001, audio.currentTime + 0.22);
    tone.connect(gain).connect(audio.destination);
    tone.start();
    tone.stop(audio.currentTime + 0.23);
    tone.onended = () => audio.close();
  } catch {}
}
export default function App() {
  const { message, ready, status, storage } = useMachine();
  const [wins, set] = useState(() => [initial("terminal")]),
    [space, desk] = useState(1),
    [menu, popup] = useState(""),
    [size, measure] = useState([innerWidth, innerHeight]),
    [path, edit] = useState(null);
  const [prefs, update] = useState(() =>
    read("prefs", { wall: "dusk.svg", zoom: 14, sound: true }),
  );
  const study = useStudy();
  const quiet = ["Presentation", "Privacy", "Deep Work", "Gaming"].includes(
    prefs.mode,
  );
  const [W, H] = size;
  const visible = (w) => w.space === space && !w.min;
  const top = wins.filter(visible).at(-1)?.id;
  function change(p) {
    update((prev) => {
      const n = { ...prev, ...p };
      write("prefs", n);
      return n;
    });
  }
  function patch(id, p, front = false) {
    set((list) => {
      const next = list.map((w) => (w.id === id ? { ...w, ...p } : w));
      return front
        ? [
            ...next.filter((w) => w.id !== id),
            ...next.filter((w) => w.id === id),
          ]
        : next;
    });
  }
  function open(id, file) {
    if (!apps.includes(id)) return;
    popup("");
    if (
      id === "texteditor" &&
      file &&
      (path !== file || wins.some((w) => w.id === "texteditor"))
    ) {
      if (window.hyperUnsaved && !confirm("Discard your unsaved edits?"))
        return;
      edit({ file, version: Date.now() });
    }
    set((list) => [
      ...list.filter((w) => w.id !== id),
      {
        ...(list.find((w) => w.id === id) || initial(id, space)),
        min: false,
        closed: false,
        space,
      },
    ]);
  }
  function close(id) {
    if (id === "texteditor") {
      if (window.hyperUnsaved && !confirm("Discard your unsaved edits?"))
        return;
      edit(null);
    }
    if (id === "terminal") patch(id, { min: true, closed: true });
    else set((list) => list.filter((w) => w.id !== id));
  }
  function toggle(id) {
    menu === id ? popup("") : popup(id);
  }
  function hide() {
    set((list) => list.map((w) => (visible(w) ? { ...w, min: true } : w)));
    popup("");
  }
  useEffect(() => {
    boot();
    const resize = () => measure([innerWidth, innerHeight]);
    window.addEventListener("resize", resize);
    return () => window.removeEventListener("resize", resize);
  }, []);
  useEffect(() => {
    if (message && !quiet && prefs.sound) chime();
  }, [message]);
  useEffect(() => {
    const launch = (e) => open(e.detail);
    function keys(e) {
      if (
        e.ctrlKey &&
        e.altKey &&
        top &&
        !menu &&
        W > 700 &&
        H >= 520 &&
        ["ArrowLeft", "ArrowRight", "ArrowDown", "ArrowUp"].includes(e.key)
      ) {
        e.preventDefault();
        e.stopPropagation();
        const win = wins.find((w) => w.id === top);
        const restore = win.restore || {
          x: win.x,
          y: win.y,
          width: win.width,
          height: win.height,
        };
        const width = Math.floor((W - 18) / 2);
        if (e.key === "ArrowDown")
          patch(top, { ...restore, restore: null, max: false });
        else if (e.key === "ArrowUp") patch(top, { restore, max: true });
        else
          patch(top, {
            restore,
            max: false,
            width,
            height: H - 136,
            x: e.key === "ArrowLeft" ? 6 : W - width - 6,
            y: 50,
          });
        return;
      }
      if (e.key === "Escape") popup("");
      if (e.ctrlKey && e.altKey && e.code === "KeyT") {
        e.preventDefault();
        open("terminal");
      }
      if (e.ctrlKey && e.code === "KeyK") {
        e.preventDefault();
        toggle("launcher");
      }
      if (e.altKey && e.code === "F4" && top) {
        e.preventDefault();
        close(top);
      }
    }
    window.addEventListener("hyper:open", launch);
    window.addEventListener("keydown", keys, true);
    return () => {
      window.removeEventListener("hyper:open", launch);
      window.removeEventListener("keydown", keys, true);
    };
  });
  const dock = [
    "launcher",
    "divider",
    ...pins,
    ...wins
      .filter(
        (w) => !pins.includes(w.id) && w.id !== "trash" && w.space === space,
      )
      .map((w) => w.id),
    "line",
    "trash",
  ];
  return (
    <main
      className="hyper"
      data-mode={prefs.mode}
      data-tone={prefs.tone}
      data-reduce={prefs.reduce}
      style={{ backgroundImage: 'url("./' + prefs.wall + '")' }}
      onPointerDown={(e) => {
        if (!e.target.closest(".popup,.bar,.dock")) popup("");
      }}
      onContextMenu={(e) => {
        if (!e.target.closest(".frame")) {
          e.preventDefault();
          popup({
            x: bound(e.clientX, 0, W - 223),
            y: bound(e.clientY, 45, H - 210),
          });
        }
      }}
    >
      <header className="bar">
        <button className="brand" onClick={() => toggle("launcher")}>
          <Mark />
          <strong>Asim OS</strong>
        </button>
        <div className="desks">
          {[1, 2, 3, 4].map((n) => (
            <button
              aria-label={"Workspace " + n}
              key={n}
              className={space === n ? "current" : ""}
              onClick={() => {
                desk(n);
                popup("");
              }}
            >
              {n}
            </button>
          ))}
        </div>
        <button className="time" onClick={() => open("calendar")}>
          <Clock />
        </button>
        <div className="tray">
          <button
            className="mode-key"
            aria-label="Open desktop modes"
            onClick={() => open("modes")}
          >
            {prefs.mode || "Modes"}
          </button>
          {study.session && (
            <button className="study-time" onClick={() => open("study")}>
              {study.clock}
            </button>
          )}
          <button
            className="runtime"
            onClick={() =>
              status.includes("Retry") ? boot() : open("systemmonitor")
            }
          >
            <i style={ready ? {} : { background: "#ffc264" }} />
            {ready ? "VM online" : status}
          </button>
          <button
            aria-label="Notification sounds"
            aria-pressed={prefs.sound}
            onClick={() => {
              if (!prefs.sound) chime();
              change({ sound: !prefs.sound });
            }}
          >
            {prefs.sound ? <Volume2 /> : <VolumeX />}
          </button>
          <button
            className="full"
            aria-label="Toggle fullscreen"
            onClick={async () => {
              try {
                if (document.fullscreenElement) await document.exitFullscreen();
                else await document.documentElement.requestFullscreen();
              } catch {
                notify("Fullscreen is unavailable in this browser.");
              }
            }}
          >
            <Maximize />
          </button>
          <button aria-label="Power menu" onClick={() => toggle("power")}>
            <Power />
          </button>
        </div>
      </header>
      <aside className="shortcuts">
        {["terminal", "filemanager", "labs", "subora", "hardware"].map((id) => (
          <button key={id} onClick={() => open(id)}>
            <Icon id={id} size={48} other={getIcon(id)} />
            {id === "filemanager" ? "Home" : title(id)}
          </button>
        ))}
      </aside>
      {wins.map((w, i) => {
        const { id, max } = w,
          full = max || W <= 700 || H < 520;
        const width = full ? W : Math.min(w.width, W - 12),
          height = full ? H - 112 : Math.min(w.height, H - 136);
        const left = full ? 0 : bound(w.x, 6, W - width - 6),
          topPos = full ? 42 : bound(w.y, 50, H - height - 86);
        function drag(e, resize = false) {
          if (full || e.button || e.target.closest("button")) return;
          const node = e.currentTarget,
            x = e.clientX,
            y = e.clientY;
          node.setPointerCapture(e.pointerId);
          node.onpointermove = (ev) => {
            const dx = ev.clientX - x,
              dy = ev.clientY - y;
            patch(
              id,
              resize
                ? {
                    width: bound(width + dx, 340, W - left - 4),
                    height: bound(height + dy, 285, H - topPos - 80),
                  }
                : { x: left + dx, y: topPos + dy },
            );
          };
          node.onlostpointercapture = () => (node.onpointermove = null);
        }
        return (
          <section
            key={id}
            className={
              "frame " +
              (top === id ? "focus " : "") +
              (full ? "wide " : "") +
              "app-" +
              id
            }
            style={{
              left,
              top: topPos,
              width,
              height,
              zIndex: i + 2,
              display: visible(w) ? "flex" : "none",
            }}
            onPointerDownCapture={() => {
              if (top !== id) patch(id, {}, true);
            }}
          >
            <header
              className="titlebar"
              onPointerDown={drag}
              onDoubleClick={(e) => {
                if (!e.target.closest("button")) patch(id, { max: !max });
              }}
            >
              <Icon id={id} size={24} other={getIcon(id)} />
              <strong>
                {id === "terminal" ? "user@hyperlinux: ~" : title(id)}
              </strong>
              <div>
                <button
                  aria-label="Minimize"
                  onClick={() => patch(id, { min: true })}
                >
                  <Minus />
                </button>
                <button
                  aria-label="Maximize"
                  onClick={() => patch(id, { max: !max })}
                >
                  {max ? <Copy /> : <Square />}
                </button>
                <button aria-label="Close" onClick={() => close(id)}>
                  <X />
                </button>
              </div>
            </header>
            {study.blocks(id) && (
              <div className="study-cover">
                <h2>This can wait.</h2>
                <p>{study.clock} left in Still Study</p>
                <button onClick={() => open("study")}>Manage session</button>
              </div>
            )}
            <div
              className="body"
              inert={study.blocks(id)}
              style={study.blocks(id) ? { display: "none" } : undefined}
            >
              <Catch>
                <Suspense fallback={<div className="pad">Loading…</div>}>
                  {id === "terminal" ? (
                    <Terminal
                      active={top === id && !menu}
                      open={open}
                      zoom={
                        prefs.mode === "Reading"
                          ? 17
                          : W < 550
                            ? 12
                            : prefs.zoom
                      }
                    />
                  ) : asimApps[id] ? (
                    <Asim
                      {...{
                        id,
                        apps,
                        title,
                        study,
                        open,
                        prefs,
                        change,
                        registry,
                      }}
                    />
                  ) : system[id] ? (
                    <Tools
                      key={
                        id === "texteditor"
                          ? path?.file + ":" + path?.version
                          : id
                      }
                      {...{ id, open, prefs, change, path: path?.file }}
                      active={top === id}
                    />
                  ) : (
                    <Legacy appId={id} windowId={id} />
                  )}
                </Suspense>
              </Catch>
            </div>
            {!full && (
              <div
                className="resize-handle"
                onPointerDown={(e) => drag(e, true)}
              />
            )}
          </section>
        );
      })}
      <nav className="dock">
        {dock.map((id) =>
          ["line", "divider"].includes(id) ? (
            <span key={id} />
          ) : (
            <button
              key={id}
              aria-label={title(id)}
              data-tip={title(id)}
              className={
                wins.some((w) => w.id === id && w.space === space && !w.closed)
                  ? "running"
                  : ""
              }
              onClick={() => {
                if (id === "launcher") toggle("launcher");
                else if (top === id && !menu) patch(id, { min: true });
                else open(id);
              }}
            >
              <Icon id={id} size={46} other={getIcon(id)} />
            </button>
          ),
        )}
      </nav>
      {menu === "launcher" && <Launcher open={open} />}
      {menu === "power" && (
        <section className="popup power">
          <strong>Linux VM · {storage}</strong>
          <button
            onClick={async () => {
              popup("");
              if (await save()) notify("Home saved locally");
            }}
          >
            Save home now
          </button>
          <button
            onClick={() => {
              popup("");
              if (
                !window.hyperUnsaved ||
                confirm("Restart and discard unsaved editor changes?")
              )
                restart();
            }}
          >
            Restart Linux
          </button>
          <button
            onClick={() => {
              popup("");
              if (
                confirm(
                  "Erase Linux home files, editor changes and training progress?",
                )
              ) {
                edit(null);
                set((list) => list.filter((w) => w.id !== "texteditor"));
                restart(true);
              }
            }}
          >
            Reset practice data
          </button>
        </section>
      )}
      {menu?.x != null && (
        <div className="popup context" style={{ left: menu.x, top: menu.y }}>
          <button onClick={() => open("terminal")}>Open terminal</button>
          <button onClick={() => open("filemanager")}>Open home</button>
          <button onClick={hide}>Show desktop</button>
          <button onClick={() => open("settings")}>Change wallpaper</button>
        </div>
      )}
      {message && !["Privacy", "Presentation"].includes(prefs.mode) && (
        <div className="notice" role="status">
          {message}
        </div>
      )}
    </main>
  );
}
