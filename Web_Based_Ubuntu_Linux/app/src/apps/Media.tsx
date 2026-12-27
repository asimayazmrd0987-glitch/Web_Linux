import { useEffect, useState, useRef } from "react";

export function Player({ video = false }) {
  const [files, set] = useState<File[]>([]),
    [index, pick] = useState(0);
  const player = useRef<HTMLMediaElement | null>(null);
  const track = files[index],
    Tag = video ? "video" : "audio";
  useEffect(() => {
    if (!track || !player.current) return;
    const url = URL.createObjectURL(track);
    player.current.src = url;
    return () => URL.revokeObjectURL(url);
  }, [track]);
  return (
    <section className="pad">
      <h2>Local {video ? "video" : "audio"}</h2>
      <p>Choose media from your device. Playback stays in this browser.</p>
      <input
        type="file"
        accept={video ? "video/*" : "audio/*"}
        multiple
        onChange={(e) => {
          if (e.target.files?.length) {
            pick(0);
            set(Array.from(e.target.files));
          }
        }}
      />
      {track && (
        <Tag
          className="my-4 w-full max-h-[50%]"
          ref={node => { player.current = node; }}
          controls
          autoPlay

          onEnded={() => {
            if (index < files.length - 1) pick(index + 1);
          }}
        />
      )}
      {files.map((f, i) => (
        <button
          key={i}
          className={"entry " + (i === index ? "primary" : "")}
          onClick={() => pick(i)}
        >
          {f.name}
        </button>
      ))}
    </section>
  );
}

export function Recorder({ screen = false }) {
  const [state, change] = useState("idle"),
    [error, report] = useState(""),
    [output, set] = useState({ url: "", ext: "" });
  const rec = useRef<MediaRecorder | null>(null),
    alive = useRef(true);
  const Tag = screen ? "video" : "audio";
  useEffect(
    () => () => {
      alive.current = false;
      const r = rec.current;
      if (r && r.state !== "inactive") r.stop();
      r?.stream.getTracks().forEach((t) => t.stop());
    },
    [],
  );
  useEffect(
    () => () => {
      if (output.url) URL.revokeObjectURL(output.url);
    },
    [output],
  );
  async function start() {
    change("waiting");
    report("");
    let stream: MediaStream | undefined;
    try {
      if (!window.MediaRecorder || !navigator.mediaDevices)
        throw Error(
          "Recording requires HTTPS or localhost and a compatible browser.",
        );
      stream = screen
        ? await navigator.mediaDevices.getDisplayMedia({ video: true })
        : await navigator.mediaDevices.getUserMedia({ audio: true });
      if (!alive.current) {
        stream.getTracks().forEach((t) => t.stop());
        return;
      }
      const r = new MediaRecorder(stream);
      const pieces: Blob[] = [];
      rec.current = r;
      r.ondataavailable = (e) => {
        if (e.data.size) pieces.push(e.data);
      };
      r.onstop = () => {
        r.stream.getTracks().forEach((t) => t.stop());
        if (!alive.current) return;
        change("idle");
        if (!pieces.length) {
          report("The recording was empty.");
          return;
        }
        const blob = new Blob(pieces, { type: pieces[0].type });
        set({
          url: URL.createObjectURL(blob),
          ext: blob.type.split(";")[0].split("/")[1] || "webm",
        });
      };
      r.stream.getTracks()[0].onended = () => {
        if (r.state !== "inactive") r.stop();
      };
      r.start(1000);
      change("recording");
    } catch (e) {
      stream?.getTracks().forEach((t) => t.stop());
      change("idle");
      report(String(e));
    }
  }
  return (
    <section className="pad">
      <h2>{screen ? "Screen" : "Voice"} recorder</h2>
      <p>
        Recording requires your browser’s permission. Download your clip before
        closing this window or making a new recording.
      </p>
      <div className="row">
        {state === "idle" ? (
          <button className="primary" onClick={start}>
            Start recording
          </button>
        ) : state === "waiting" ? (
          "Waiting for permission…"
        ) : (
          <>
            <button
              onClick={() => {
                const r = rec.current!;
                if (r.state === "recording") {
                  r.pause();
                  change("paused");
                } else if (r.state === "paused") {
                  r.resume();
                  change("recording");
                }
              }}
            >
              {state === "paused" ? "Resume" : "Pause"}
            </button>
            <strong>{state}</strong>
            <button className="primary" onClick={() => rec.current?.stop()}>
              Stop
            </button>
          </>
        )}
      </div>
      {error && <p role="alert">{error}</p>}
      {output.url && (
        <>
          <Tag className="w-full max-h-[52%]" controls src={output.url} />
          <a
            className="entry"
            href={output.url}
            download={
              "hyperlinux-" + (screen ? "screen" : "voice") + "." + output.ext
            }
          >
            Download recording
          </a>
        </>
      )}
    </section>
  );
}
