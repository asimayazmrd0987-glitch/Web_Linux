import { useId } from "react";
import {
  File,
  Globe2,
  Folder,
  Settings2,
  CodeXml,
  Trash2,
  FlaskConical,
  Activity,
  NotebookPen,
  BookOpen,
  SquareTerminal,
  Settings,
  Command,
  ShieldCheck,
} from "lucide-react";
export function Mark() {
  return (
    <svg viewBox="0 0 36 32" width="30" height="28">
      <path fill="#be95ff" d="M10 2h9L8 30H0zm16 0h9L24 30h-9Z" />
      <path fill="#ff60c7" d="M18 7 8 20h9l-1 7 12-15h-9Z" />
    </svg>
  );
}
const colors = {
  terminal: ["#534780", "#17132f"],
  filemanager: ["#5ddcff", "#2271f6"],
  texteditor: ["#58f2cb", "#117d98"],
  labs: ["#df8fff", "#792df6"],
  guide: ["#ffc670", "#f96140"],
  settings: ["#b4c3ed", "#515884"],
  systemmonitor: ["#2c477c", "#142640"],
  browser: ["#39dae8", "#4838ed"],
  trash: ["#cbd9fc", "#646780"],
  notes: ["#ffdb68", "#db7622"],
};
export function Icon({ id, size = 48, other }) {
  const key = useId().replaceAll(":", ""),
    [a, b] = colors[id] || ["#9b91ed", "#474192"];
  const Symbol =
    {
      terminal: SquareTerminal,
      filemanager: Folder,
      labs: FlaskConical,
      texteditor: CodeXml,
      settings: Settings,
      systemmonitor: Activity,
      browser: Globe2,
      guide: BookOpen,
      trash: Trash2,
      notes: NotebookPen,
    }[id] ||
    other ||
    Command;
  return (
    <svg height={size} width={size} viewBox="0 0 56 56" className="hyper-icon">
      <defs>
        <linearGradient id={key} x1=".25" y1="0" x2=".76" y2="1">
          <stop stopColor={a} />
          <stop offset="1" stopColor={b} />
        </linearGradient>
      </defs>
      {id === "filemanager" ? (
        <>
          <path
            fill="#6574fe"
            stroke="#9cbbff"
            d="M3 15Q3 8 9 8H20L26 14H47Q53 14 53 20V44H3Z"
          />
          <rect x="7" y="16" width="42" height="25" rx="3" fill="#c8eeff" />
          <path
            fill={"url(#" + key + ")"}
            stroke="#75bcff"
            d="M2 24Q2 20 7 20H49Q54 20 54 25L52 44Q52 49 46 49H10Q4 49 4 44Z"
          />
          <path stroke="#99eaff" strokeWidth="2" d="M36 40h10" />
        </>
      ) : id === "launcher" ? (
        Array.from({ length: 9 }, (_, i) => (
          <rect
            key={i}
            x={7 + (i % 3) * 16}
            y={7 + Math.floor(i / 3) * 16}
            width={10}
            height={10}
            rx={3}
            fill={
              ["#cf98ff", "#82e4ff", "#ff8fe0"][
                (i + (i % 3) + Math.floor(i / 3)) % 3
              ]
            }
          />
        ))
      ) : (
        <>
          <rect
            x="4"
            y={id === "terminal" ? 7 : 4}
            width="48"
            height={id === "terminal" ? 42 : 48}
            rx="12"
            fill={"url(#" + key + ")"}
            stroke={a}
            strokeWidth="1.6"
          />
          {id === "terminal" ? (
            <>
              <rect
                x="7"
                y="11"
                width="42"
                height="34"
                rx="8"
                fill="#131328"
                stroke="#907de1"
              />
              <path
                d="m15 20 8 8-8 8"
                stroke="#52fbd4"
                strokeWidth="3.7"
                fill="none"
                strokeLinejoin="round"
              />
              <path d="M26 36h13" stroke="#e1ceff" strokeWidth="3.4" />
            </>
          ) : (
            <Symbol
              x="11"
              y="11"
              width="34"
              height="34"
              strokeWidth={2}
              color={id === "systemmonitor" ? "#57ffb4" : "#f8f7ff"}
            />
          )}
        </>
      )}
    </svg>
  );
}
