import { LocalAssistant } from "./LocalAssistant";
import { useEffect, useState } from "react";
import { Timer, Sparkles, Cpu, SlidersHorizontal } from "lucide-react";
import { read, write, run, useMachine } from "./machine";
import "./asim.css";

export const asimApps = {
  study: "Still Study",
  modes: "Desktop Modes",
  subora: "Subora",
  hardware: "Hardware Center",
};
export const icons = {
  study: Timer,
  modes: SlidersHorizontal,
  subora: Sparkles,
  hardware: Cpu,
};
export const keywords = {
  study: "focus timer",
  modes: "battery privacy gaming reading theme",
  hardware: "SIM mobile broadband cellular Ufone modem network WWAN",
  subora: "assistant help",
};
const profiles = {
  Standard: "Restore your desktop defaults.",
  Study: "Pause selected apps during timed study sessions.",
  Gaming: "Silence chimes and open the games collection.",
  Developer: "Keep your shell and coding utilities close.",
  Privacy: "Hide notification text and desktop shortcuts.",
  Battery: "Remove wallpaper and desktop transitions.",
  Presentation: "Hide alerts, shortcuts and notification sounds.",
  "Deep Work": "Silence chimes, hide shortcuts and start a focus session.",
  Reading: "Use a warmer palette and larger terminal text.",
};
export function useStudy() {
  const [session, set] = useState(() => read("study", null));
  const [history, showHistory] = useState(() => read("studyHistory", []));
  const [record, enable] = useState(() => read("recordStudy", false));
  function clearHistory() {
    showHistory([]);
    write("studyHistory", []);
  }
  function toggleHistory() {
    enable(!record);
    write("recordStudy", !record);
  }
  const [plan, setPlan] = useState(() => read("studyPlan", null));
  const schedule = (next) => {
    setPlan(next);
    write("studyPlan", next);
  };
  useEffect(() => {
    if (!plan) return;
    const check = () => {
      const current = Date.now();
      if (plan.at > current) return;
      const start = new Date(plan.at);
      if (plan.weekly) {
        while (start.getTime() + 8 * 86400000 < current)
          start.setDate(start.getDate() + 7);
        const next = new Date(start);
        next.setDate(next.getDate() + 7);
        if (+next <= current) {
          start.setDate(start.getDate() + 7);
          next.setDate(next.getDate() + 7);
        }
        schedule({ ...plan, at: +next });
      } else schedule(null);
      const end = +start + plan.duration;
      if (end > current && !session?.remaining && !(session?.end > current))
        update({ end, apps: plan.apps });
    };
    const timer = setInterval(check, 1000);
    document.addEventListener("visibilitychange", check);
    return () => {
      clearInterval(timer);
      document.removeEventListener("visibilitychange", check);
    };
  }, [plan, session]);
  const [now, tick] = useState(Date.now);
  const update = (value) => {
    if (value === null && session && record) {
      const finished = !!session.end && session.end <= Date.now();
      const rows = [
        { at: finished ? session.end : Date.now(), finished },
        ...history,
      ].slice(0, 50);
      showHistory(rows);
      write("studyHistory", rows);
    }
    set(value);
    write("study", value);
    tick(Date.now());
  };
  useEffect(() => {
    if (!session || session.remaining) return;
    const refresh = () => {
      tick(Date.now());
      if (Date.now() >= session.end) update(null);
    };
    const interval = setInterval(refresh, 1000);
    document.addEventListener("visibilitychange", refresh);
    return () => {
      clearInterval(interval);
      document.removeEventListener("visibilitychange", refresh);
    };
  }, [session, record, history]);
  const left = session?.remaining || Math.max(0, (session?.end || 0) - now);
  const secs = Math.ceil(left / 1000);
  const clock =
    Math.floor(secs / 60) + ":" + String(secs % 60).padStart(2, "0");
  const blocks = (id) =>
    left > 0 &&
    !session.remaining &&
    Array.isArray(session.apps) &&
    session.apps.includes(id);
  return {
    session,
    clock,
    left,
    blocks,
    update,
    plan,
    schedule,
    record,
    history,
    clearHistory,
    toggleHistory,
  };
}

export function Asim({
  id,
  apps,
  title,
  study,
  open,
  prefs,
  change,
  registry,
}) {
  const { ready, status, storage } = useMachine();
  const [minutes, setMinutes] = useState(25);
  const [selected, choose] = useState(() =>
    read("pausedApps", ["snake", "tetris", "browser"]),
  );
  const [query, ask] = useState("");
  const [answer, reply] = useState("");
  const [report, setReport] = useState("");
  const { session, clock, left, update, plan, schedule } = study;
  const [when, setWhen] = useState("");
  const [weekly, repeat] = useState(false);
  const games = apps.filter((a) => registry[a]?.category === "Games");
  const targets = [
    ...new Set(["browser", ...games, "musicplayer", "videoplayer"]),
  ];
  const mode = prefs.mode || "Standard";
  const link = (a) => (
    <button key={a} onClick={() => open(a)}>
      {title(a)}
    </button>
  );
  function help(q) {
    ask(q);
    const match = [
      [
        /sim\b|wwan|modem|ufone|cellular|hardware/i,
        "hardware",
        "The virtual machine cannot see your physical modem. Check the host troubleshooting steps.",
      ],
      [
        /slow|cpu|ram|memory|performance/i,
        "systemmonitor",
        "Check guest memory and processes. The virtual CPU runs inside a browser worker.",
      ],
      [
        /study|focus/i,
        "study",
        "Choose distractions and a duration, then start a local session.",
      ],
      [
        /backup|save|restore/i,
        "settings",
        "Use Save now and Export home before clearing browser storage.",
      ],
      [
        /file|pdf|folder/i,
        "filemanager",
        "Browse the guest home folder. Your laptop documents are outside this guest.",
      ],
      [
        /command|learn|linux/i,
        "guide",
        "Open the command guide for examples you can insert into the shell.",
      ],
    ].find(([test]) => test.test(q));
    reply(
      match || [
        null,
        null,
        "Try a question about files, focus, memory, backups or mobile broadband.",
      ],
    );
  }
  return (
    <article className="asim-panel">
      <small>ASIM OS　 /　 WEB EDITION</small>
      {id === "study" && (
        <>
          <h2>
            {session
              ? session.remaining
                ? "On pause"
                : "Time to focus"
              : "Still Study"}
          </h2>
          <p>
            Pause selected apps inside this desktop. Other tabs and your
            computer stay available. Background audio may continue.
          </p>
          {session ? (
            <>
              <strong className="count">{clock}</strong>
              <p>{session.apps.map(title).join(" · ") || "Timer only"}</p>
              <button
                onClick={() =>
                  update(
                    session.remaining
                      ? { apps: session.apps, end: Date.now() + left }
                      : { apps: session.apps, remaining: left },
                  )
                }
              >
                {session.remaining ? "Resume" : "Pause"}
              </button>
              <button
                onClick={() =>
                  update(
                    session.remaining
                      ? { ...session, remaining: left + 900000 }
                      : { ...session, end: session.end + 900000 },
                  )
                }
              >
                +15 min
              </button>
              <button className="primary" onClick={() => update(null)}>
                End session
              </button>
            </>
          ) : (
            <>
              <div>
                {[15, 25, 45, 60, 90, 120, 1440].map((m) => (
                  <button
                    key={m}
                    aria-pressed={minutes === m}
                    onClick={() => setMinutes(m)}
                  >
                    {m === 1440 ? "24 hours" : m + " min"}
                  </button>
                ))}
              </div>
              <label>
                Minutes{" "}
                <input
                  type="number"
                  min="1"
                  max="1440"
                  value={minutes}
                  onChange={(e) => setMinutes(e.target.value)}
                />
              </label>
              <button
                className="primary"
                disabled={
                  !Number.isInteger(+minutes) || minutes < 1 || minutes > 1440
                }
                onClick={() =>
                  update({ apps: selected, end: Date.now() + minutes * 60000 })
                }
              >
                Start session
              </button>
              <button
                onClick={() =>
                  update({
                    apps: selected,
                    end: new Date().setHours(24, 0, 0, 0),
                  })
                }
              >
                Until midnight
              </button>
              <h3>Apps to pause</h3>
              {targets.map((a) => (
                <button
                  key={a}
                  aria-pressed={selected.includes(a)}
                  onClick={() => {
                    const next = selected.includes(a)
                      ? selected.filter((x) => x !== a)
                      : [...selected, a];
                    choose(next);
                    write("pausedApps", next);
                  }}
                >
                  {selected.includes(a) ? "✓ " : ""}
                  {title(a)}
                </button>
              ))}
            </>
          )}
        </>
      )}
      {id === "study" && (
        <section>
          <h3>Session history</h3>
          <button aria-pressed={study.record} onClick={study.toggleHistory}>
            {study.record ? "Stop recording" : "Keep last 50 sessions"}
          </button>
          {study.history.length > 0 && (
            <>
              <button onClick={study.clearHistory}>Clear history</button>
              <details>
                <summary>Recent sessions ({study.history.length})</summary>
                {study.history.map((row, i) => (
                  <div key={i}>
                    {new Date(row.at).toLocaleString()} ·{" "}
                    {row.finished ? "Finished" : "Ended early"}
                  </div>
                ))}
              </details>
            </>
          )}
          <h3>Schedule</h3>
          {plan ? (
            <>
              <p>
                {new Date(plan.at).toLocaleString()} · {plan.duration / 60000}{" "}
                min · {plan.weekly ? "Weekly" : "Once"}
              </p>
              <button onClick={() => schedule(null)}>Cancel schedule</button>
            </>
          ) : (
            !session && (
              <>
                <input
                  type="datetime-local"
                  aria-label="Local start time"
                  value={when}
                  onChange={(e) => setWhen(e.target.value)}
                />
                <label>
                  <input
                    type="checkbox"
                    checked={weekly}
                    onChange={(e) => repeat(e.target.checked)}
                  />{" "}
                  Weekly
                </label>
                <button
                  disabled={
                    !(Date.parse(when) > Date.now()) ||
                    !Number.isInteger(+minutes) ||
                    minutes < 1 ||
                    minutes > 1440
                  }
                  onClick={() =>
                    schedule({
                      at: Date.parse(when),
                      duration: minutes * 60000,
                      weekly,
                      apps: selected,
                    })
                  }
                >
                  Save schedule
                </button>
              </>
            )
          )}
          <p>
            One local schedule uses the apps and minutes chosen when saved. Runs
            while this page is open. A missed session resumes only for its
            remaining time. An existing session takes priority.
          </p>
        </section>
      )}
      {id === "modes" && (
        <>
          <h2>Desktop modes</h2>
          <p>
            These presets affect the web desktop only. Your timer runs
            independently.
          </p>
          {Object.keys(profiles).map((m) => (
            <button
              key={m}
              aria-pressed={m === mode}
              onClick={() => change({ mode: m })}
            >
              {m}
            </button>
          ))}
          <h3>{mode}</h3>
          <p>{profiles[mode]}</p>
          {(mode === "Study" || mode === "Deep Work") && link("study")}
          {mode === "Gaming" && games.map(link)}
          {mode === "Developer" &&
            ["terminal", "texteditor", "jsonformatter", "regextester"].map(
              link,
            )}
          <details>
            <summary>Keyboard shortcuts · اردو</summary>
            <p>
              Ctrl + K opens search. Ctrl + Alt + T opens Terminal. On wide
              screens use Ctrl + Alt + ← or → to tile the active window, ↑ to
              maximize and ↓ to restore.
            </p>
            <p lang="ur" dir="rtl">
              ایپس تلاش کرنے کے لیے <bdi>Ctrl + K</bdi> دبائیں۔ ٹرمینل کھولنے کے
              لیے <bdi>Ctrl + Alt + T</bdi> دبائیں۔ مطالعے کے لیے اسٹل اسٹڈی میں
              وقت مقرر کریں۔
            </p>
          </details>
          <h3>Appearance</h3>
          {["Dusk", "Day", "Contrast"].map((t) => (
            <button
              key={t}
              aria-pressed={(prefs.tone || "Dusk") === t}
              onClick={() => change({ tone: t })}
            >
              {t}
            </button>
          ))}
          <button
            aria-pressed={!!prefs.reduce}
            onClick={() => change({ reduce: !prefs.reduce })}
          >
            Reduce motion
          </button>
        </>
      )}
      {id === "subora" && (
        <>
          <h2>Ask Subora</h2>
          <p>
            Ask for offline shortcuts, or choose on-device AI below. No commands
            run automatically.
          </p>
          <form
            onSubmit={(e) => {
              e.preventDefault();
              help(query);
            }}
          >
            <input
              maxLength={4000}
              aria-label="Ask Subora"
              placeholder="What do you need help with?"
              value={query}
              onChange={(e) => ask(e.target.value)}
            />
            <button className="primary">Ask</button>
          </form>
          {[
            "Why is Linux slow?",
            "Start studying",
            "Where is my Ufone SIM?",
            "Back up files",
          ].map((q) => (
            <button key={q} onClick={() => help(q)}>
              {q}
            </button>
          ))}
          <LocalAssistant query={query} />
          {answer && (
            <div role="status">
              <p>{answer[2]}</p>
              {answer[1] && link(answer[1])}
            </div>
          )}
        </>
      )}
      {id === "hardware" && (
        <>
          <h2>Hardware Center</h2>
          <p>
            Linux guest · {ready ? "Online" : status} · 192 MiB RAM · {storage}
          </p>
          <button
            className="primary"
            disabled={!ready}
            onClick={async () => {
              try {
                setReport(await run("uname -sr; uptime; free -m; df -h"));
              } catch (e) {
                setReport("Diagnostics failed. " + e.message);
              }
            }}
          >
            Run diagnostics
          </button>
          {link("systemmonitor")}
          {report && <pre>{report}</pre>}
          <h3>Mobile broadband · host only</h3>
          <p>
            This browser cannot verify your SIM, WWAN card or driver. A SIM tray
            alone does not confirm a modem.
          </p>
          <details>
            <summary>ThinkPad T14 · Ufone setup</summary>
            <p>
              On Windows check Device Manager → Network adapters and Other
              devices. Check unknown device IDs and Lenovo’s As-Built parts list
              privately. A missing interface can also mean a disabled radio or
              missing firmware.
            </p>
            <p>
              On a native Linux host run mmcli -L. If a modem appears, check the
              SIM lock and signal in NetworkManager. Confirm your plan and APN
              with Ufone. Never guess the PIN.
            </p>
          </details>
        </>
      )}
    </article>
  );
}
