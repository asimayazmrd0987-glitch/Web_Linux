import { useState, useEffect, useRef } from "react";
import {
  Folder,
  FileText,
  Download,
  Check,
  ChevronRight,
  RefreshCw,
  ArrowUp,
  Trash2,
  FolderPlus,
  Plus,
  Upload,
  Home,
  ExternalLink,
  Pencil,
  RotateCcw,
  Save,
  Terminal as Shell,
  Lightbulb,
} from "lucide-react";
import {
  home,
  run,
  quote,
  notify,
  storeFile,
  useMachine,
  dirty,
  read,
  write,
  save,
  boot,
} from "./machine";
import { lessons, guide } from "./training";
import { typeCommand } from "./apps/LinuxConsole";

const wallpapers = [
  "dusk.svg",
  "neon.png",
  ..."1080x1920 2560x1600 3200x2000 5120x2880 Ripple dark1 default fg honey leaf light mount nature nerd path ret stars summer tech tree water"
    .split(" ")
    .map(
      (s) =>
        "wallpaper-" + s + (["tree", "mount"].includes(s) ? ".png" : ".jpg"),
    ),
];
function attempt(task) {
  return async () => {
    try {
      await task();
    } catch (e) {
      notify(e.message);
    }
  };
}
function transfer(open, cmd) {
  open("terminal");
  setTimeout(() => typeCommand(cmd), 120);
}
function Guide({ open }) {
  const [q, find] = useState("");
  return (
    <div className="pad">
      <h2>Command guide</h2>
      <p>Insert a command at the shell prompt. Press Enter to run it.</p>
      <input
        className="query"
        aria-label="Search commands"
        placeholder="Search commands and descriptions"
        value={q}
        onChange={(e) => find(e.target.value)}
      />
      {guide
        .filter((row) => row.join(" ").toLowerCase().includes(q.toLowerCase()))
        .map(([cmd, desc]) => (
          <button
            className="entry"
            key={cmd}
            onClick={() => transfer(open, cmd)}
          >
            <span>
              <code>{cmd}</code>
              <small>{desc}</small>
            </span>
            <ChevronRight size={17} />
          </button>
        ))}
    </div>
  );
}
function Labs({ open }) {
  const [done, update] = useState(() => read("done", []));
  const [n, set] = useState(() => Math.min(lessons.length - 1, done.length)),
    [hint, reveal] = useState(false),
    [result, tell] = useState("");
  const [name, category, exercise, cmd, check] = lessons[n];
  function go(v) {
    set(v);
    reveal(false);
    tell("");
  }
  async function test() {
    tell("Checking…");
    try {
      await run(check);
      if (!done.includes(n)) {
        const next = [...done, n];
        update(next);
        write("done", next);
      }
      tell("Complete! The check passed.");
      notify("Mission " + (n + 1) + " complete");
    } catch (e) {
      tell(
        e.message === "Operation failed"
          ? "Not yet. Check the file name, directory and contents, then try again."
          : e.message,
      );
    }
  }
  return (
    <div className="pad training">
      <div className="row">
        <h2>Training Labs</h2>
        <span className="tag">
          {done.length} / {lessons.length} complete
        </span>
      </div>
      <div className="steps">
        {lessons.map(([l], i) => (
          <button
            key={l}
            aria-label={l}
            title={l}
            className={
              (done.includes(i) ? "passed " : "") + (i === n ? "now" : "")
            }
            onClick={() => go(i)}
          >
            {done.includes(i) ? "✓" : i + 1}
          </button>
        ))}
      </div>
      <small className="topic">
        MISSION {String(n + 1).padStart(2, 0)} / {category}
      </small>
      <h3>{name}</h3>
      <p>{exercise}</p>
      <div className="row">
        <button onClick={() => reveal(!hint)}>
          <Lightbulb />
          {hint ? "Hide hint" : "Show hint"}
        </button>
        <button onClick={() => open("terminal")}>
          <Shell />
          Terminal
        </button>
      </div>
      {hint && (
        <button className="example" onClick={() => transfer(open, cmd)}>
          <code>{cmd}</code>
          <small>Insert into terminal ↗</small>
        </button>
      )}
      <p role="status">
        {result ||
          "Run your command in Terminal, then return here to check it."}
      </p>
      <div className="row">
        <button className="primary" onClick={test}>
          <Check />
          Check work
        </button>
        {n < lessons.length - 1 && (
          <button onClick={() => go(n + 1)}>
            Next mission
            <ChevronRight />
          </button>
        )}
      </div>
    </div>
  );
}
const trash = home + "/.Trash";
function download(name, content) {
  const a = document.createElement("a");
  a.href = URL.createObjectURL(new Blob([content]));
  a.download = name;
  a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 10000);
}
async function getText(path) {
  const raw = await run(
    "test -f " +
      quote(path) +
      ' && test "$(wc -c < ' +
      quote(path) +
      ')" -le 96000 && base64 ' +
      quote(path) +
      ' || { echo "Choose a regular text file up to 96 KB";exit 1; }',
  );
  const data = Uint8Array.from(atob(raw), (s) => s.charCodeAt(0));
  if (data.includes(0)) throw Error("Binary file. Download it from Files.");
  return new TextDecoder("utf-8", { fatal: true }).decode(data);
}
function Files({ open, id }) {
  const bin = id === "trash";
  const [path, set] = useState(bin ? trash : home),
    [rows, list] = useState([]),
    [refresh, refreshNow] = useState(0),
    [hidden, show] = useState(bin),
    [error, tell] = useState("Reading files…");
  const { revision } = useMachine(),
    upload = useRef();
  const join = (n) => path + "/" + n;
  useEffect(() => {
    let current = true;
    tell("Reading files…");
    const dir = quote(path);
    const query =
      (bin ? "mkdir -p " + quote(trash) + "; " : "") +
      "cd " +
      dir +
      ' || exit 1; for f in ./* ./.[!.]* ./..?*; do [ -e "$f" ] || [ -L "$f" ] || continue; stat -c "%a %s %F" "$f" | tr -d "\\n"; printf " "; printf "%s" "${f#./}" | base64 | tr -d "\\n"; echo; done';
    run(query)
      .then((out) => {
        if (!current) return;
        const entries = out
          .trim()
          .split("\n")
          .filter(Boolean)
          .map((r) => {
            const [mode, bytes, ...kind] = r.split(" ");
            const name = new TextDecoder().decode(
              Uint8Array.from(atob(kind.pop()), (a) => a.charCodeAt(0)),
            );
            return {
              name,
              mode,
              bytes,
              folder: kind.join(" ") === "directory",
            };
          });
        list(
          entries.sort(
            (a, b) =>
              Number(b.folder) - Number(a.folder) ||
              a.name.localeCompare(b.name),
          ),
        );
        tell("");
      })
      .catch((e) => {
        if (current) tell(e.message);
      });
    return () => {
      current = false;
    };
  }, [path, refresh, revision]);
  function nameFor(value) {
    if (
      !value ||
      [".", ".."].includes(value) ||
      value.includes("/") ||
      value.includes("\n")
    )
      throw Error("Choose a single file name");
    return join(value);
  }
  async function vacant(path) {
    await run(
      "if [ -e " +
        quote(path) +
        " ] || [ -L " +
        quote(path) +
        ' ]; then echo "Name already taken";exit 1;fi',
    );
  }
  async function create(folder, file) {
    const name = file
      ? file.name
      : prompt(folder ? "Folder name" : "File name");
    if (!name) return;
    const dest = nameFor(name);
    await vacant(dest);
    if (file) {
      if (file.size > 96000) throw Error("Text imports are limited to 96 KB");
      await storeFile(
        dest,
        new TextDecoder("utf-8", { fatal: true }).decode(
          await file.arrayBuffer(),
        ),
      );
    } else await run((folder ? "mkdir " : "touch ") + quote(dest));
    dirty();
    if (!folder && !file) open("texteditor", dest);
  }
  async function move(src, to) {
    await vacant(to);
    await run(
      "mkdir -p " + quote(trash) + " && mv " + quote(src) + " " + quote(to),
    );
    dirty();
  }
  const items = rows.filter(
    (r) =>
      (hidden || !r.name.startsWith(".")) &&
      !(r.name === ".Trash" && path === home),
  );
  return (
    <div className="pad files">
      <div className="row toolbar">
        {!bin && (
          <>
            <button onClick={() => set(home)} title="Home">
              <Home />
            </button>
            <button
              disabled={path === home}
              title="Up"
              onClick={() => set(path.slice(0, path.lastIndexOf("/")))}
            >
              <ArrowUp />
            </button>
          </>
        )}
        <code>{path.replace(home, "~")}</code>
        <button aria-label="Refresh" onClick={() => refreshNow((x) => x + 1)}>
          <RefreshCw />
        </button>
      </div>
      {!bin && (
        <div className="row toolbar">
          <button onClick={attempt(() => create(true))}>
            <FolderPlus />
            Folder
          </button>
          <button onClick={attempt(() => create(false))}>
            <Plus />
            File
          </button>
          <button onClick={() => upload.current.click()}>
            <Upload />
            Import text
          </button>
          <input
            type="file"
            hidden
            ref={upload}
            onChange={(e) => {
              const f = e.target.files[0];
              if (f) attempt(() => create(false, f))();
              e.target.value = "";
            }}
          />
          <button onClick={() => show(!hidden)}>
            {hidden ? "Hide dotfiles" : "Show dotfiles"}
          </button>
        </div>
      )}
      {error ? (
        <p>{error}</p>
      ) : !items.length ? (
        <p>This folder is empty.</p>
      ) : (
        items.map(({ name, bytes, mode, folder }) => {
          const src = join(name);
          return (
            <div className="file" key={name}>
              <button
                className="filemain"
                disabled={bin && folder}
                onClick={() => (folder ? set(src) : open("texteditor", src))}
              >
                {folder ? (
                  <Folder fill="#589bff" color="#85daff" />
                ) : (
                  <FileText />
                )}
                <span>
                  {name}
                  <small>
                    {mode} · {folder ? "Directory" : bytes + " B"}
                  </small>
                </span>
              </button>
              {!folder && (
                <button
                  title="Download"
                  onClick={attempt(async () => {
                    const s = await run(
                      "test -f " +
                        quote(src) +
                        ' && test "$(wc -c < ' +
                        quote(src) +
                        ')" -le 480000 && base64 ' +
                        quote(src) +
                        ' || { echo "Choose a regular file up to 480 KB";exit 1; }',
                    );
                    download(
                      name,
                      Uint8Array.from(atob(s), (c) => c.charCodeAt(0)),
                    );
                  })}
                >
                  <Download />
                </button>
              )}
              {bin ? (
                <button
                  title="Restore to home"
                  onClick={attempt(() => move(src, home + "/" + name))}
                >
                  <RotateCcw />
                </button>
              ) : (
                <button
                  title="Rename"
                  onClick={attempt(async () => {
                    const next = prompt("Rename", name);
                    if (next && next !== name) await move(src, nameFor(next));
                  })}
                >
                  <Pencil />
                </button>
              )}
              <button
                title={bin ? "Permanently delete" : "Move to trash"}
                onClick={attempt(async () => {
                  if (bin) {
                    if (confirm("Permanently delete " + name + "?")) {
                      await run("rm -rf " + quote(src));
                      dirty();
                    }
                  } else await move(src, trash + "/" + name);
                })}
              >
                <Trash2 />
              </button>
            </div>
          );
        })
      )}
    </div>
  );
}
function Editor({ path, active, open }) {
  const [name, set] = useState(path || home + "/notes.txt"),
    [value, type] = useState(""),
    [original, remember] = useState(null),
    [locked, lock] = useState(!!path),
    [busy, wait] = useState(false);
  const unsaved = value !== (original ?? "");
  useEffect(() => {
    window.hyperUnsaved = unsaved;
    const leave = (e) => {
      if (unsaved) {
        e.preventDefault();
        e.returnValue = "";
      }
    };
    window.addEventListener("beforeunload", leave);
    return () => {
      window.hyperUnsaved = false;
      window.removeEventListener("beforeunload", leave);
    };
  }, [unsaved]);
  useEffect(() => {
    let current = true;
    if (path)
      getText(path)
        .then((data) => {
          if (current) {
            type(data);
            remember(data);
            lock(false);
          }
        })
        .catch((e) => notify(e.message));
    return () => {
      current = false;
    };
  }, [path]);
  const submit = attempt(async () => {
    if (locked || busy) return;
    if (!name.startsWith(home + "/") || name.split("/").includes(".."))
      throw Error("Save under /home/user");
    wait(true);
    try {
      const exists = (
        await run("if [ -e " + quote(name) + " ];then echo yes;fi")
      ).trim();
      if (
        exists &&
        ((path !== name && original === null) ||
          (await getText(name)) !== original) &&
        !confirm("The file already exists or changed. Overwrite it?")
      )
        return;
      await storeFile(name, value);
      remember(value);
      notify("Saved " + name);
    } finally {
      wait(false);
    }
  });
  return (
    <div
      className="editor pad"
      onKeyDown={(e) => {
        if (e.ctrlKey && e.key === "s" && active) {
          e.preventDefault();
          submit();
        }
      }}
    >
      <div className="row">
        <input
          aria-label="File path"
          value={name}
          onChange={(e) => set(e.target.value)}
        />
        <button className="primary" disabled={locked || busy} onClick={submit}>
          <Save />
          Save
        </button>
        <button
          title="Download text"
          onClick={() => download(name.split("/").pop(), value)}
        >
          <Download />
        </button>
      </div>
      <textarea
        spellCheck={false}
        aria-label="File contents"
        disabled={locked}
        value={value}
        placeholder="Start typing, or open a text file in Files…"
        onChange={(e) => type(e.target.value)}
      />
      <div className="row">
        <small>
          {unsaved ? "Unsaved changes · " : ""}
          {value.split("\n").length} lines · UTF-8
        </small>
        <button onClick={() => open("filemanager")}>Browse files</button>
      </div>
    </div>
  );
}
function Monitor({ active }) {
  const [text, set] = useState("Reading guest…");
  useEffect(() => {
    if (!active) return;
    let live = true,
      t;
    async function poll() {
      try {
        const data = await run(
          "uptime; echo; free -m; echo; ps | grep -v '\\['",
        );
        if (live) set(data);
      } catch (e) {
        if (live) set(e.message);
      }
      if (live) t = setTimeout(poll, 2500);
    }
    poll();
    return () => {
      live = false;
      clearTimeout(t);
    };
  }, [active]);
  return (
    <div className="pad">
      <h2>System Monitor</h2>
      <p>Live guest metrics · Memory in MiB · User-space processes</p>
      <pre>{text}</pre>
    </div>
  );
}
function Settings({ prefs, change }) {
  const { storage, ready } = useMachine();
  return (
    <div className="pad">
      <h2>Personalization</h2>
      <label className="row">
        Terminal text · {prefs.zoom} px
        <input
          type="range"
          min="11"
          max="21"
          value={prefs.zoom}
          onChange={(e) => change({ zoom: +e.target.value })}
        />
      </label>
      <div className="row">
        Home · {storage}
        <button
          disabled={!ready}
          onClick={async () => {
            if (await save()) notify("Home saved locally");
          }}
        >
          Save now
        </button>
        <button
          disabled={!ready}
          onClick={attempt(async () => {
            if (await save())
              download(
                "hyperlinux-home.tar.gz",
                Uint8Array.from(atob(read("home", "")), (c) => c.charCodeAt(0)),
              );
          })}
        >
          <Download />
          Export home
        </button>
      </div>
      <p>
        Home files are saved in this browser up to 96 KB compressed. Download
        important work from Files. Use one tab per session.
      </p>
      <h3>Wallpaper</h3>
      <div className="papers">
        {wallpapers.map((w) => (
          <button
            key={w}
            aria-label={w}
            aria-pressed={prefs.wall === w}
            onClick={() => change({ wall: w })}
          >
            <img loading="lazy" src={"./" + w} alt="" />
          </button>
        ))}
      </div>
      <p>
        Ctrl + K opens applications. Ctrl + Alt + T opens the terminal.
        Double-click a title bar to maximize.
      </p>
    </div>
  );
}
function Web() {
  const [url, set] = useState("");
  return (
    <div className="pad">
      <h2>Web resources</h2>
      <p>
        Links open in a separate browser tab. The Linux guest has no external
        network access.
      </p>
      <form
        className="row"
        onSubmit={(e) => {
          e.preventDefault();
          try {
            const dest = new URL(url.includes("://") ? url : "https://" + url);
            if (dest.protocol !== "https:") throw Error();
            window.open(dest.href, "_blank", "noopener,noreferrer");
          } catch {
            notify("Enter an HTTPS address");
          }
        }}
      >
        <input
          placeholder="Enter an HTTPS address"
          value={url}
          onChange={(e) => set(e.target.value)}
        />
        <button className="primary">Open</button>
      </form>
      {[
        [
          "BusyBox command reference",
          "https://busybox.net/downloads/BusyBox.html",
        ],
        ["Linux manual pages", "https://man7.org/linux/man-pages/"],
        ["Linux Journey", "https://linuxjourney.com/"],
        ["Alpine Linux Wiki", "https://wiki.alpinelinux.org/"],
      ].map(([label, url]) => (
        <a
          className="entry"
          href={url}
          target="_blank"
          rel="noreferrer"
          key={url}
        >
          {label}
          <ExternalLink size={16} />
        </a>
      ))}
    </div>
  );
}
export function Tools(props) {
  const { ready, status } = useMachine();
  const Component = {
    guide: Guide,
    labs: Labs,
    settings: Settings,
    systemmonitor: Monitor,
    browser: Web,
    filemanager: Files,
    trash: Files,
    texteditor: Editor,
  }[props.id];
  if (!ready && !["settings", "browser"].includes(props.id))
    return (
      <div className="pad">
        <button disabled={!status.includes("Retry")} onClick={boot}>
          {status}…
        </button>
      </div>
    );
  return <Component {...props} />;
}
