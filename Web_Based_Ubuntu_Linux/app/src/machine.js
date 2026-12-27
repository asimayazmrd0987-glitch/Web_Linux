import { useSyncExternalStore } from "react";
export const home = "/home/user";
export const quote = (s) => "'" + s.replaceAll("'", "'\\''") + "'";
export const enc = (text) =>
  btoa(
    Array.from(new TextEncoder().encode(text), (n) =>
      String.fromCharCode(n),
    ).join(""),
  );
const decode = (text) =>
  new TextDecoder().decode(Uint8Array.from(atob(text), (s) => s.charCodeAt(0)));
const listeners = new Set(),
  pending = new Map();
let state = {
    status: "Starting kernel",
    revision: 0,
    message: "",
    storage: "Local",
    ready: false,
  },
  worker,
  num = 1,
  timer,
  failTimer,
  saveTimer,
  saveLock = false;
function change(next) {
  state = { ...state, ...next };
  listeners.forEach((f) => f());
}
export function useMachine() {
  return useSyncExternalStore(
    (f) => {
      listeners.add(f);
      return () => listeners.delete(f);
    },
    () => state,
  );
}
export const action = (name, detail) =>
  window.dispatchEvent(new CustomEvent("hyper:" + name, { detail }));
export const notify = (message) => {
  clearTimeout(timer);
  change({ message });
  timer = setTimeout(() => change({ message: "" }), 3500);
};
export function read(key, def) {
  try {
    return JSON.parse(localStorage.getItem("hyper." + key) ?? "null") ?? def;
  } catch {
    return def;
  }
}
export function write(key, data) {
  try {
    localStorage.setItem("hyper." + key, JSON.stringify(data));
    return true;
  } catch {
    change({ storage: "Storage full" });
    return false;
  }
}
export function send(port, value) {
  if (port !== 1 && !state.ready && !/^\x1b\[\d+;\d+R$/.test(value)) {
    notify("Linux is starting. Wait for the prompt.");
    return;
  }
  const bytes = new TextEncoder().encode(value);
  worker?.postMessage({ port, bytes });
}
let chain = Promise.resolve();
function rpc(command) {
  const task = () =>
    new Promise((resolve, reject) => {
      const id = String(++num);
      const alarm = setTimeout(() => {
        pending.delete(id);
        reject(Error("Guest timed out. Restart from the power menu."));
      }, 35000);
      pending.set(id, (code, out) => {
        clearTimeout(alarm);
        code ? reject(Error(out.trim() || "Operation failed")) : resolve(out);
      });
      send(1, id + ":" + enc(command) + "\n");
    });
  const p = chain.then(task);
  chain = p.catch(() => {});
  return p;
}
export function run(command) {
  if (!state.ready) return Promise.reject(Error("Waiting for Linux to boot."));
  return rpc("su user -s /bin/sh -c " + quote("cd /home/user; " + command));
}
export async function storeFile(path, content) {
  const data = enc(content);
  if (data.length > 130000) throw Error("Text editor limit is 96 KB");
  const buf = "/tmp/hyper-" + Math.random().toString(36).slice(2);
  await run("touch " + buf);
  for (let i = 0; i < data.length; i += 1100)
    await run("echo " + data.slice(i, i + 1100) + " >> " + buf);
  await run("base64 -d " + buf + " > " + quote(path) + " && rm " + buf);
  dirty();
}
export async function save() {
  while (saveLock) await new Promise((r) => setTimeout(r, 100));
  if (!state.ready) return false;
  saveLock = true;
  try {
    const archive = await rpc(
      "cd /home/user && tar czf /tmp/home.tgz . 2>/dev/null && if [ $(wc -c </tmp/home.tgz) -le 98304 ]; then base64 /tmp/home.tgz; else echo LARGE; fi",
    );
    if (archive.trim() === "LARGE") {
      change({ storage: "Home too large" });
      notify("Home exceeds 96 KB compressed. Export your work from Files.");
      return;
    }
    if (archive && write("home", archive.replace(/\s/g, ""))) {
      change({ storage: "Saved locally" });
      return true;
    }
    notify("Browser storage unavailable. Export files using Files.");
  } catch (e) {
    change({ storage: "Save failed" });
    notify("Save failed: " + e.message);
  } finally {
    saveLock = false;
  }
}
export function dirty() {
  change({ revision: state.revision + 1, storage: "Saving…" });
  clearTimeout(saveTimer);
  saveTimer = setTimeout(save, 1100);
}
async function start() {
  const data = read("home", "");
  if (
    data &&
    typeof data === "string" &&
    data.length <= 131072 &&
    /^[A-Za-z0-9+/=]+$/.test(data)
  ) {
    change({ status: "Restoring home" });
    for (let i = 0; i < data.length; i += 2400)
      await rpc("echo " + data.slice(i, i + 2400) + " >>/tmp/restore");
    await rpc(
      "mkdir -p /tmp/recover && base64 -d /tmp/restore | tar xzf - -C /tmp/recover && mv /home/user /home/seed && mv /tmp/recover /home/user && chmod 755 /home/user",
    );
  }
  await rpc("touch /tmp/launch");
}
export function boot() {
  clearTimeout(failTimer);
  worker?.terminate();
  for (let f of pending.values()) f(1, "VM restarted");
  pending.clear();
  change({
    ready: false,
    status: "Starting kernel",
    revision: state.revision + 1,
  });
  action("reset");
  const w = (worker = new Worker("./vm/machine.js"));
  const fail = () => {
    if (worker === w) change({ status: "Boot failed · Retry", ready: false });
  };
  w.onerror = fail;
  failTimer = setTimeout(fail, 120000);
  w.onmessage = ({ data: d }) => {
    if (w !== worker) return;
    if (d.bytes) {
      if (!state.ready && d.port === 0 && d.bytes.length) {
        clearTimeout(failTimer);
        change({ ready: true, status: "Running" });
      }
      action("port" + d.port, d.bytes);
      return;
    }
    if (d.line === "HYPER_READY") {
      start().catch((e) => {
        notify(e.message);
        fail();
      });
      return;
    }
    const [id, code, out] = d.line.split(":");
    if (pending.has(id)) {
      try {
        pending.get(id)(Number(code), decode(out));
      } catch {
        pending.get(id)(1, "Transfer error");
      }
      pending.delete(id);
    }
  };
  w.postMessage({ start: true });
}
export async function restart(clear = false) {
  clearTimeout(saveTimer);
  if (
    !clear &&
    state.ready &&
    !(await save()) &&
    !confirm("The latest home could not be saved. Restart anyway?")
  )
    return;
  if (clear) {
    while (saveLock) await new Promise((r) => setTimeout(r, 100));
    write("home", "");
    write("done", []);
  }
  boot();
}
export function runSize(port, term) {
  if (state.ready && [0, 2].includes(port))
    rpc(
      "stty -F /dev/ttyS" +
        port +
        " rows " +
        Number(term.rows) +
        " cols " +
        Number(term.cols),
    ).catch(() => {});
}
