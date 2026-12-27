import { useRef, useLayoutEffect, useEffect, useState } from "react";
import { Terminal as Xterm } from "@xterm/xterm";
import { FitAddon } from "@xterm/addon-fit";
import "@xterm/xterm/css/xterm.css";
import { Plus, X, BookOpen } from "lucide-react";
import {
  useMachine,
  send,
  action,
  dirty,
  runSize,
  notify,
  boot,
} from "../machine";
const colors = {
  p: "159;105;249",
  v: "93;61;182",
  d: "31;24;62",
  b: "13;14;35",
  w: "230;232;255",
  g: "158;164;219",
  c: "78;244;229",
  y: "255;187;79",
  o: "240;119;55",
  m: "255;113;193",
};
const art = [
  "       pppppppp       ",
  "     ppvvvvvvvvpp     ",
  "    pvvbbbbbbbbvvp    ",
  "   pvbbddddddddbbvp   ",
  "  pvbbddddddddddbbvp  ",
  "  pvbdwwwwddwwwwdbvp  ",
  "  pvbdwwwwddwwwwdbvp  ",
  "  pbbwwwbwwwwbwwwbbp  ",
  " ppbbwwwbwwwwbwwwbbpp ",
  " pvbbwwwyyyyyywwwbbvp ",
  "pcpbbwwyyyyyyyywwbbpcp",
  "pcpbbwwwoooooowwwbbpcp",
  "pcpbbwwwwwwwwwwwwbbpcp",
  " pvbddwwwwwwwwwwddbvp ",
  "  bbbbwwwwwwwwwwbbbb  ",
  " bbbbwwwwwwwwwwwwbbbb ",
  " bbbbwwwwwwwwwwwwbbbb ",
  " bbbgwwwwwwwwwwwwgbbb ",
  " bbbgwwwwwwwwwwwwgbbb ",
  "  bbbgwwwwwwwwwwgbbb  ",
  "   yyoggggggggggoyy   ",
  "  yyyyyybbbbbbyyyyyy  ",
  " oyyyyyyyo  oyyyyyyyo ",
  " oooooooo    oooooooo ",
];
function fetchInfo(term) {
  const esc = "\x1b[",
    reset = esc + "0m",
    paint = (n, s) => esc + "1;38;5;" + n + "m" + s + reset;
  let info = [
    paint(87, "user") + "@" + paint(183, "hyperlinux"),
    paint(60, "─────────────────────"),
    ...[
      "OS       HyperLinux 2.0",
      "Kernel   Linux 6.12.120",
      "Shell    BusyBox ash",
      "Desktop  Asim OS Web",
      "Memory   192 MiB",
      "Arch     i686",
    ].map((t) => paint(183, t.slice(0, 9)) + t.slice(9)),
    "",
    [203, 211, 222, 121, 87, 75, 141, 213]
      .map((n) => esc + "48;5;" + n + "m  " + reset)
      .join(""),
  ];
  let wide = term.cols >= 51 && term.rows >= 16;
  if (!wide) {
    term.writeln(
      paint(183, "HyperLinux 2.0") + "   " + paint(87, "Linux 6.12 • ash"),
    );
    return;
  }
  for (let i = 0; i < 12; i++) {
    let str = "  ";
    for (let j = 0; j < 22; j++) {
      const a = colors[art[i * 2][j]],
        b = colors[art[i * 2 + 1][j]];
      str +=
        reset +
        (a !== b && a ? esc + "38;2;" + a + "m" : "") +
        (b ? esc + "48;2;" + b + "m" : "") +
        (a !== b && a ? "▀" : " ");
    }
    term.writeln(str + reset + "     " + (info[i - 1] || ""));
  }
  term.writeln("");
  if (term.cols < 59) {
    term.writeln(paint(87, "›") + " Type help or missions to start.");
    term.writeln("");
    return;
  }
  term.writeln(
    " " +
      paint(87, "›") +
      " Type " +
      paint(221, "help") +
      " for commands or " +
      paint(221, "missions") +
      " to start training.",
  );
  term.writeln("");
}
const sinks = {},
  backlog = { 0: [], 2: [] };
for (const port of [0, 2])
  window.addEventListener("hyper:port" + port, (e) => {
    if (sinks[port]) sinks[port].write(e.detail);
    else if (backlog[port].length < 64) backlog[port].push(e.detail);
  });
window.addEventListener("hyper:reset", () => {
  for (const port of [0, 2]) {
    backlog[port] = [];
    if (sinks[port]) {
      sinks[port].reset();
      fetchInfo(sinks[port]);
    }
  }
});
export function typeCommand(cmd) {
  action("type", cmd);
}
function Console({ port, active, zoom, ready }) {
  const ref = useRef(null),
    api = useRef();
  useLayoutEffect(() => {
    const term = new Xterm({
      allowTransparency: true,
      cursorBlink: true,
      scrollback: 3000,
      fontFamily: '"JetBrains Mono", monospace',
      fontSize: zoom,
      lineHeight: 1.26,
      theme: {
        background: "#00000000",
        foreground: "#e5def9",
        selectionBackground: "#865be87f",
        cursor: "#63ffdc",
        cursorAccent: "#111026",
        brightCyan: "#69ffdf",
        brightMagenta: "#ce99ff",
      },
    });
    const fit = new FitAddon();
    term.loadAddon(fit);
    term.open(ref.current);
    function layout() {
      if (ref.current?.clientWidth > 20) {
        fit.fit();
      }
    }
    layout();
    api.current = { term, layout };
    sinks[port] = term;
    for (let b of backlog[port]) term.write(b);
    backlog[port] = [];
    term.onData((s) => {
      send(port, s);
      if (/[\r\n]/.test(s)) dirty();
    });
    term.parser.registerOscHandler(777, (s) => {
      if (s === "fetch") fetchInfo(term);
      if (["labs", "guide"].includes(s)) action("open", s);
      return true;
    });
    term.attachCustomKeyEventHandler((e) => {
      if (e.ctrlKey && (e.code === "KeyK" || (e.altKey && e.code === "KeyT")))
        return false;
      if (
        e.type === "keydown" &&
        e.ctrlKey &&
        e.shiftKey &&
        e.code === "KeyC"
      ) {
        navigator.clipboard?.writeText(term.getSelection());
        return false;
      }
      if (e.ctrlKey && e.shiftKey && e.code === "KeyV") return false;
      return true;
    });
    const observer = new ResizeObserver(layout);
    observer.observe(ref.current);
    document.fonts.ready.then(layout);
    return () => {
      delete sinks[port];
      observer.disconnect();
      term.dispose();
    };
  }, []);
  useEffect(() => {
    const { term, layout } = api.current;
    term.options.fontSize = zoom;
    if (!active) return;
    layout();
    const handler = (e) => {
      term.focus();
      send(port, e.detail);
      if (e.detail.includes("\r")) dirty();
    };
    window.addEventListener("hyper:type", handler);
    let timer;
    function resize() {
      clearTimeout(timer);
      if (ready) timer = setTimeout(() => runSize(port, term), 220);
    }
    const sub = term.onResize(resize);
    resize();
    return () => {
      clearTimeout(timer);
      sub.dispose();
      window.removeEventListener("hyper:type", handler);
    };
  }, [active, ready, zoom, port]);
  return (
    <div
      ref={ref}
      className="console"
      style={{ display: active ? "block" : "none" }}
    />
  );
}
export default function Terminal({ active, zoom, open }) {
  const { ready, status } = useMachine(),
    [tab, choose] = useState(0),
    [two, show] = useState(false);
  useEffect(() => {
    if (active) sinks[tab]?.focus();
  }, [active, tab]);
  return (
    <div className="term-container">
      {two && (
        <div className="terminal-tabs">
          {[0, 2].map((p, i) => (
            <button
              key={p}
              className={p === tab ? "chosen" : ""}
              onClick={() => choose(p)}
            >
              ash {i + 1}
            </button>
          ))}
          <button
            aria-label="Hide second console"
            onClick={() => {
              choose(0);
              show(false);
            }}
          >
            <X size={14} />
          </button>
        </div>
      )}
      <Console port={0} ready={ready} active={tab === 0} zoom={zoom} />
      <Console port={2} ready={ready} active={tab === 2} zoom={zoom} />
      <div className="touchkeys">
        {[
          ["Esc", "\x1b"],
          ["Tab", "\t"],
          ["Ctrl+C", "\x03"],
          ["↑", "\x1b[A"],
          ["↓", "\x1b[B"],
          ["Enter", "\r"],
        ].map(([k, v]) => (
          <button key={k} onClick={() => typeCommand(v)}>
            {k}
          </button>
        ))}
      </div>
      <div className="termfoot">
        {ready ? (
          <span>
            <i /> Linux VM
          </span>
        ) : (
          <button disabled={!status.includes("Retry")} onClick={boot}>
            {status}…
          </button>
        )}
        <button
          onClick={() => {
            show(true);
            choose(tab === 0 ? 2 : 0);
          }}
        >
          <Plus size={14} /> Console
        </button>
        <button onClick={() => open("guide")}>
          <BookOpen size={14} /> Command guide
        </button>
      </div>
    </div>
  );
}
