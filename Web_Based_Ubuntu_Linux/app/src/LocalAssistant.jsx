import { useEffect, useRef, useState } from "react";

// Model output stays text. Only the user's explicit button click opens a session.
export function LocalAssistant({ query }) {
  const [result, setResult] = useState("");
  const [busy, setBusy] = useState(false);
  const current = useRef(null);
  useEffect(() => () => current.current?.abort(), []);
  async function ask() {
    const controller = new AbortController();
    current.current = controller;
    setBusy(true);
    setResult("");
    let model;
    try {
      const api = globalThis.LanguageModel;
      if (!api || (await api.availability()) !== "available") {
        setResult(
          "No ready on-device model. Use the offline help above. No download was started.",
        );
        return;
      }
      controller.signal.throwIfAborted();
      model = await api.create({ signal: controller.signal });
      const response = await model.prompt(
        "Give a concise answer. This desktop is a browser-based Alpine BusyBox lab. You cannot access devices, execute actions or inspect files.\n" +
          query,
        { signal: controller.signal },
      );
      if (!controller.signal.aborted) setResult(response);
    } catch {
      setResult(
        controller.signal.aborted
          ? "Cancelled."
          : "The local model could not answer. Try offline help.",
      );
    } finally {
      model?.destroy();
      current.current = null;
      setBusy(false);
    }
  }
  return (
    <details className="local-model">
      <summary>On-device AI</summary>
      <p>
        Use an already installed browser model. Only the question above is
        passed to it. Check suggestions before using them. No commands run.
      </p>
      {busy ? (
        <button onClick={() => current.current?.abort()}>Cancel</button>
      ) : (
        <button disabled={!query.trim()} onClick={ask}>
          Ask local model
        </button>
      )}
      <p role="status" style={{ whiteSpace: "pre-wrap" }}>
        {busy ? "Thinking…" : result}
      </p>
    </details>
  );
}
