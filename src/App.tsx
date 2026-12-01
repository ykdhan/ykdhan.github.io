import { useEffect, useRef, useState, type CSSProperties, type MouseEvent, type ReactNode } from "react";

const reduced = () => typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
const finePointer = () => typeof window !== "undefined" && window.matchMedia("(pointer: fine)").matches;

const EMAIL = "ykdhan@gmail.com";

const WORDS = ["apps.", "websites.", "AI products."];

const PILLARS = [
  ["01", "Zero to one, solo", "Idea to launch. Design, frontend, backend, deploy."],
  ["02", "App or web", "iOS, Android, and the web. No boundary."],
  ["03", "AI for existing services", "Make what you already run smarter."]
];

const ICONS: Record<string, ReactNode> = {
  "01": (
    <>
      <circle cx="6" cy="18" r="1.6" />
      <path d="M8 16 18 6" />
      <path d="M10.5 6H18v7.5" />
    </>
  ),
  "02": (
    <>
      <rect x="2.5" y="4.5" width="13" height="10" rx="2" />
      <path d="M6 18.5h5" />
      <rect x="16" y="8.5" width="5.5" height="11" rx="1.5" />
    </>
  ),
  "03": (
    <>
      <path d="M11 3.5l1.7 4.8 4.8 1.7-4.8 1.7L11 16.5l-1.7-4.8L4.5 10l4.8-1.7z" />
      <path d="M18 15v5M15.5 17.5h5" />
    </>
  ),
  ai: (
    <>
      <rect x="6.5" y="6.5" width="11" height="11" rx="2.5" />
      <path d="M10 10h4v4h-4z" />
      <path d="M9.5 3v3.5M14.5 3v3.5M9.5 17.5V21M14.5 17.5V21M3 9.5h3.5M3 14.5h3.5M17.5 9.5H21M17.5 14.5H21" />
    </>
  )
};

function Icon({ name }: { name: string }) {
  return (
    <span className="ico" aria-hidden="true">
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round">
        {ICONS[name]}
      </svg>
    </span>
  );
}

const AI_SKILLS = ["Chatbots", "Automation", "AI agents", "Smart search (RAG)", "Tool connections (MCP)"];

/** Fades children in once they scroll into view. */
function Reveal({ children, delay = 0, className = "" }: { children: ReactNode; delay?: number; className?: string }) {
  const ref = useRef<HTMLDivElement>(null);
  const [shown, setShown] = useState(false);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const io = new IntersectionObserver(
      ([e]) => {
        if (e.isIntersecting) {
          setShown(true);
          io.disconnect();
        }
      },
      { threshold: 0.15 }
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);
  return (
    <div ref={ref} className={`reveal${shown ? " in" : ""} ${className}`} style={{ "--d": `${delay}ms` } as CSSProperties}>
      {children}
    </div>
  );
}

/** Swaps words letter by letter: old letters float off, new ones spring up. */
function Roller({ words }: { words: string[] }) {
  const [i, setI] = useState(0);
  const [out, setOut] = useState(false);
  useEffect(() => {
    if (reduced()) return;
    const w = words[i];
    const t = setTimeout(
      () => {
        if (!out) return setOut(true);
        setOut(false);
        setI((i + 1) % words.length);
      },
      out ? 320 + w.length * 25 : 2600
    );
    return () => clearTimeout(t);
  }, [i, out, words]);
  return (
    <span className="roller accent">
      <span className="sr-only">{words.join(", ")}</span>
      <span aria-hidden="true">
        {[...words[i]].map((c, k) => (
          <span key={`${i}-${k}`} className={`ch ${out ? "out" : "in"}`} style={{ "--k": k } as CSSProperties}>
            {c}
          </span>
        ))}
      </span>
    </span>
  );
}

/** Text that decodes from noise into place when it scrolls in (and again on hover). */
function Scramble({ text, trigger }: { text: string; trigger?: string }) {
  const ref = useRef<HTMLSpanElement>(null);
  useEffect(() => {
    const el = ref.current;
    if (!el || reduced()) return;
    const glyphs = "!<>-_/\\[]{}=+*^?#01";
    let raf = 0;
    const run = () => {
      cancelAnimationFrame(raf);
      let f = 0;
      const total = text.length * 3 + 10;
      const tick = () => {
        el.textContent = [...text]
          .map((c, k) => (c === " " || f > k * 3 + 8 ? c : glyphs[(Math.random() * glyphs.length) | 0]))
          .join("");
        if (f++ < total) raf = requestAnimationFrame(tick);
        else el.textContent = text;
      };
      tick();
    };
    const io = new IntersectionObserver(
      ([e]) => {
        if (e.isIntersecting) {
          run();
          io.disconnect();
        }
      },
      { threshold: 1 }
    );
    io.observe(el);
    const host = trigger ? el.closest(trigger) : el;
    host?.addEventListener("mouseenter", run);
    return () => {
      io.disconnect();
      cancelAnimationFrame(raf);
      host?.removeEventListener("mouseenter", run);
    };
  }, [text, trigger]);
  return (
    <>
      <span className="sr-only">{text}</span>
      <span ref={ref} aria-hidden="true">
        {text}
      </span>
    </>
  );
}

/** Each line slides up from behind its own mask. */
function Lines({ lines }: { lines: ReactNode[] }) {
  return (
    <>
      {lines.map((l, k) => (
        <span className="mask" key={k}>
          <span style={{ "--l": k } as CSSProperties}>{l}</span>
        </span>
      ))}
    </>
  );
}

/** Pulls an element toward the cursor on a spring, and records where the cursor entered. */
function useMagnet<T extends HTMLElement>(strength = 0.3) {
  const ref = useRef<T>(null);
  useEffect(() => {
    const el = ref.current;
    if (!el || reduced()) return;
    let x = 0,
      y = 0,
      tx = 0,
      ty = 0,
      raf = 0;
    const step = () => {
      x += (tx - x) * 0.16;
      y += (ty - y) * 0.16;
      el.style.translate = `${x.toFixed(2)}px ${y.toFixed(2)}px`;
      raf = Math.abs(tx - x) + Math.abs(ty - y) > 0.1 ? requestAnimationFrame(step) : 0;
    };
    const kick = () => {
      if (!raf) raf = requestAnimationFrame(step);
    };
    const local = (e: PointerEvent) => {
      const r = el.getBoundingClientRect();
      return [e.clientX - (r.left - x), e.clientY - (r.top - y), r.width, r.height];
    };
    const enter = (e: PointerEvent) => {
      const [lx, ly] = local(e);
      el.style.setProperty("--fx", `${lx}px`);
      el.style.setProperty("--fy", `${ly}px`);
    };
    const move = (e: PointerEvent) => {
      if (e.pointerType !== "mouse") return;
      const [lx, ly, w, h] = local(e);
      tx = (lx - w / 2) * strength;
      ty = (ly - h / 2) * strength;
      kick();
    };
    const leave = (e: PointerEvent) => {
      enter(e);
      tx = ty = 0;
      kick();
    };
    el.addEventListener("pointerenter", enter);
    el.addEventListener("pointermove", move);
    el.addEventListener("pointerleave", leave);
    return () => {
      cancelAnimationFrame(raf);
      el.removeEventListener("pointerenter", enter);
      el.removeEventListener("pointermove", move);
      el.removeEventListener("pointerleave", leave);
    };
  }, [strength]);
  return ref;
}

/** A soft ring that trails the cursor, swells over anything clickable and can carry a label. */
function Cursor() {
  const ref = useRef<HTMLDivElement>(null);
  const [on, setOn] = useState(false);
  useEffect(() => {
    if (!finePointer() || reduced()) return;
    setOn(true);
  }, []);
  useEffect(() => {
    const el = ref.current;
    if (!on || !el) return;
    let x = -100,
      y = -100,
      tx = x,
      ty = y,
      raf = 0;
    const label = el.querySelector("span")!;
    const loop = () => {
      x += (tx - x) * 0.22;
      y += (ty - y) * 0.22;
      el.style.transform = `translate3d(${x}px, ${y}px, 0)`;
      raf = requestAnimationFrame(loop);
    };
    const move = (e: PointerEvent) => {
      tx = e.clientX;
      ty = e.clientY;
      const t = (e.target as Element).closest?.("a, button, [data-cursor]");
      const text = t?.getAttribute("data-cursor") ?? "";
      el.classList.toggle("hover", !!t);
      el.classList.toggle("label", !!text);
      if (text) label.textContent = text;
      el.classList.add("on");
    };
    const leave = () => el.classList.remove("on");
    const down = () => el.classList.add("down");
    const up = () => el.classList.remove("down");
    raf = requestAnimationFrame(loop);
    addEventListener("pointermove", move);
    document.documentElement.addEventListener("pointerleave", leave);
    addEventListener("pointerdown", down);
    addEventListener("pointerup", up);
    return () => {
      cancelAnimationFrame(raf);
      removeEventListener("pointermove", move);
      document.documentElement.removeEventListener("pointerleave", leave);
      removeEventListener("pointerdown", down);
      removeEventListener("pointerup", up);
    };
  }, [on]);
  if (!on) return null;
  return (
    <div className="cursor" ref={ref} aria-hidden="true">
      <span />
    </div>
  );
}

/** A small burst of sparks from a point on screen. */
function burst(x: number, y: number) {
  if (reduced()) return;
  const colors = ["#ff5a1f", "#ffb38a", "#f2f2f2"];
  const n = 18;
  for (let k = 0; k < n; k++) {
    const p = document.createElement("i");
    p.className = "spark";
    const a = (k / n) * Math.PI * 2 + Math.random() * 0.5;
    const d = 36 + Math.random() * 56;
    const size = 4 + Math.random() * 4;
    Object.assign(p.style, {
      left: `${x}px`,
      top: `${y}px`,
      width: `${size}px`,
      height: `${size}px`,
      background: colors[k % colors.length],
      borderRadius: k % 3 === 0 ? "1px" : "50%"
    });
    document.body.appendChild(p);
    p.animate(
      [
        { transform: "translate(-50%, -50%) scale(1) rotate(0deg)", opacity: 1 },
        {
          transform: `translate(calc(-50% + ${Math.cos(a) * d}px), calc(-50% + ${Math.sin(a) * d + 18}px)) scale(0) rotate(${Math.random() * 360}deg)`,
          opacity: 0.6
        }
      ],
      { duration: 650 + Math.random() * 350, easing: "cubic-bezier(0.22, 1, 0.36, 1)" }
    ).onfinish = () => p.remove();
  }
}

/** Sets --mx/--my so CSS can paint a spotlight under the cursor. */
function spotlight(e: MouseEvent<HTMLElement>) {
  const r = e.currentTarget.getBoundingClientRect();
  e.currentTarget.style.setProperty("--mx", `${e.clientX - r.left}px`);
  e.currentTarget.style.setProperty("--my", `${e.clientY - r.top}px`);
}

/** Spotlight plus a gentle 3D lean toward the cursor. */
function tilt(e: MouseEvent<HTMLElement>) {
  spotlight(e);
  if (reduced()) return;
  const el = e.currentTarget;
  const r = el.getBoundingClientRect();
  const px = (e.clientX - r.left) / r.width - 0.5;
  const py = (e.clientY - r.top) / r.height - 0.5;
  el.style.setProperty("--rx", `${(-py * 8).toFixed(2)}deg`);
  el.style.setProperty("--ry", `${(px * 10).toFixed(2)}deg`);
}
function untilt(e: MouseEvent<HTMLElement>) {
  e.currentTarget.style.setProperty("--rx", "0deg");
  e.currentTarget.style.setProperty("--ry", "0deg");
}


/* ---------- full-stack system map ---------- */

type NodeId = "web" | "mobile" | "admin" | "api" | "rt" | "cron" | "ai" | "cache" | "worker" | "vec" | "db" | "files";
type Hop = [NodeId, NodeId];

const COLS: [string, string][] = [
  ["Clients", "What people use"],
  ["Backend", "How work comes in"],
  ["Services", "Where work gets done"],
  ["Data", "What gets stored"]
];

const SYS: Record<NodeId, { c: number; r: number; title: string; sub: string }> = {
  web: { c: 0, r: 0, title: "Web app", sub: "Browser" },
  mobile: { c: 0, r: 1, title: "Mobile app", sub: "iOS · Android" },
  admin: { c: 0, r: 2, title: "Admin console", sub: "Ops dashboard" },
  api: { c: 1, r: 0, title: "API", sub: "REST · GraphQL" },
  rt: { c: 1, r: 1, title: "Realtime", sub: "WebSocket" },
  cron: { c: 1, r: 2, title: "Automation", sub: "Cron · triggers" },
  ai: { c: 2, r: 0, title: "AI agent", sub: "LLM · tools" },
  cache: { c: 2, r: 1, title: "Cache", sub: "Hot data" },
  worker: { c: 2, r: 2, title: "Workers", sub: "Job queue" },
  vec: { c: 3, r: 0, title: "Vector DB", sub: "RAG search" },
  db: { c: 3, r: 1, title: "Database", sub: "SQL" },
  files: { c: 3, r: 2, title: "Storage", sub: "Files · media" }
};
const IDS = Object.keys(SYS) as NodeId[];

/** Wires always run from a lower column to the next one. The flag marks a persistent socket. */
const EDGES: [NodeId, NodeId, boolean?][] = [
  ["web", "api"],
  ["mobile", "api"],
  ["admin", "api"],
  ["web", "rt", true],
  ["mobile", "rt", true],
  ["admin", "rt", true],
  ["api", "ai"],
  ["api", "cache"],
  ["api", "worker"],
  ["rt", "worker"],
  ["cron", "worker"],
  ["cron", "ai"],
  ["ai", "vec"],
  ["ai", "db"],
  ["cache", "db"],
  ["worker", "db"],
  ["worker", "files"]
];
const edgeKey = (a: NodeId, b: NodeId) => `${a}-${b}`;
const NEIGHBORS = IDS.reduce(
  (m, id) => ({ ...m, [id]: new Set(EDGES.flatMap(([a, b]) => (a === id ? [b] : b === id ? [a] : []))) }),
  {} as Record<NodeId, Set<NodeId>>
);

/** Each flow is a list of steps; hops inside a step run together. */
const FLOWS: Record<string, Hop[][]> = {
  chat: [[["web", "api"]], [["api", "ai"]], [["ai", "vec"]]],
  feed: [[["mobile", "api"]], [["api", "cache"]], [["cache", "db"]]],
  upload: [[["mobile", "api"]], [["api", "worker"]], [["worker", "files"]]],
  admin: [
    [["admin", "api"]],
    [["api", "worker"]],
    [["worker", "rt"]],
    [
      ["rt", "web"],
      ["rt", "mobile"]
    ]
  ],
  report: [[["cron", "worker"]], [["worker", "db"]]],
  agent: [[["cron", "ai"]], [["ai", "vec"]], [["ai", "db"]]]
};
const STARTS: Partial<Record<NodeId, string[]>> = {
  web: ["chat"],
  mobile: ["feed", "upload"],
  admin: ["admin"],
  cron: ["report", "agent"]
};
const LOOP = ["chat", "report", "feed", "admin", "upload", "agent"];

const k = (n: number) => ({ "--k": n }) as CSSProperties;

/** A tiny live illustration of what each part does. */
const VIZ: Record<NodeId, ReactNode> = {
  web: (
    <>
      <rect className="g" x="14" y="4" width="92" height="40" rx="5" />
      <path className="g" d="M14 12h92" />
      <circle className="f" cx="20" cy="8" r="1.3" />
      <circle className="f" cx="25" cy="8" r="1.3" />
      <circle className="f" cx="30" cy="8" r="1.3" />
      <rect className="f ln" x="22" y="18" width="50" height="4" rx="2" style={k(0)} />
      <rect className="f ln" x="22" y="26" width="36" height="4" rx="2" style={k(1)} />
      <rect className="f ln" x="22" y="34" width="44" height="4" rx="2" style={k(2)} />
      <rect className="a ln" x="80" y="18" width="18" height="20" rx="3" style={k(3)} />
    </>
  ),
  mobile: (
    <>
      <defs>
        <clipPath id="viz-phone">
          <rect x="49" y="8" width="22" height="34" rx="2" />
        </clipPath>
      </defs>
      <rect className="g" x="45" y="2" width="30" height="44" rx="6" />
      <rect className="a" x="56" y="4.5" width="8" height="1.6" rx="0.8" />
      <g clipPath="url(#viz-phone)">
        <g className="feed">
          {[8, 20, 32, 44].map((y) => (
            <rect key={y} className="f" x="49" y={y} width="22" height="9" rx="2" />
          ))}
        </g>
      </g>
    </>
  ),
  admin: (
    <>
      <rect className="g" x="14" y="4" width="92" height="40" rx="5" />
      {[0.5, 0.8, 0.35, 0.65, 0.45, 0.9].map((lo, i) => (
        <rect
          key={i}
          className={`${i === 5 ? "a" : "f"} bar`}
          x={26 + i * 12}
          y="12"
          width="6"
          height="26"
          rx="1.5"
          style={{ "--k": i, "--lo": lo } as CSSProperties}
        />
      ))}
    </>
  ),
  api: (
    <>
      <rect className="hl route" x="12" y="6" width="96" height="11" rx="3" />
      {[
        ["GET", 14],
        ["POST", 26],
        ["PATCH", 38]
      ].map(([m, y]) => (
        <g key={m}>
          <text className="t" x="18" y={y}>
            {m}
          </text>
          <rect className="f" x="46" y={Number(y) - 4.5} width={m === "POST" ? 40 : 52} height="3.5" rx="1.75" />
        </g>
      ))}
    </>
  ),
  rt: (
    <>
      {[
        [20, 10],
        [100, 10],
        [20, 38],
        [100, 38]
      ].map(([x, y]) => (
        <g key={`${x}${y}`}>
          <path className="g dash" d={`M60 24L${x} ${y}`} />
          <circle className="f" cx={x} cy={y} r="2.6" />
        </g>
      ))}
      {[0, 1, 2].map((i) => (
        <circle key={i} className="as ring" cx="60" cy="24" r="16" style={k(i)} />
      ))}
      <circle className="a" cx="60" cy="24" r="3.2" />
    </>
  ),
  cron: (
    <>
      <circle className="g" cx="30" cy="24" r="15" />
      <path className="g" d="M30 11v2M30 35v2M17 24h2M41 24h2" />
      <path className="as hand" d="M30 24V14" />
      <circle className="a" cx="30" cy="24" r="1.8" />
      <path className="g" d="M56 24h50" />
      {[0, 1, 2, 3].map((i) => (
        <circle key={i} className="f tick" cx={60 + i * 14} cy="24" r="3" style={k(i)} />
      ))}
    </>
  ),
  ai: (
    <>
      <path className="a spark" d="M16 15l2 5.5 5.5 2-5.5 2L16 30l-2-5.5L8.5 22.5l5.5-2z" />
      {[
        [30, 14, 10],
        [43, 14, 16],
        [62, 14, 8],
        [73, 14, 14],
        [90, 14, 12],
        [30, 27, 14],
        [47, 27, 8],
        [58, 27, 18],
        [79, 27, 10]
      ].map(([x, y, w], i) => (
        <rect key={i} className="f tok" x={x} y={y} width={w} height="7" rx="2" style={k(i)} />
      ))}
      <rect className="a cursor" x="92" y="27" width="2.5" height="7" rx="1" />
    </>
  ),
  cache: (
    <>
      {Array.from({ length: 18 }, (_, i) => {
        const hot = [2, 5, 9, 12, 15, 7].indexOf(i);
        return (
          <rect
            key={i}
            className={`f${hot >= 0 ? " hit" : ""}`}
            x={13 + (i % 9) * 11}
            y={i < 9 ? 13 : 26}
            width="8"
            height="8"
            rx="2"
            style={k(hot)}
          />
        );
      })}
    </>
  ),
  worker: (
    <>
      <defs>
        <clipPath id="viz-queue">
          <rect x="8" y="10" width="70" height="28" />
        </clipPath>
      </defs>
      <path className="g" d="M10 33h68" />
      <g clipPath="url(#viz-queue)">
        <g className="queue">
          {[0, 1, 2, 3, 4].map((i) => (
            <rect key={i} className="f" x={-6 + i * 16} y="18" width="12" height="12" rx="2.5" />
          ))}
        </g>
      </g>
      <circle className="as gear" cx="94" cy="24" r="12" />
      <circle className="a" cx="94" cy="24" r="4" />
    </>
  ),
  vec: (
    <>
      {[
        [16, 12],
        [28, 36],
        [42, 20],
        [52, 40],
        [86, 8],
        [104, 26],
        [98, 42],
        [22, 24]
      ].map(([x, y]) => (
        <circle key={`${x}${y}`} className="f" cx={x} cy={y} r="2.2" />
      ))}
      {[
        [58, 30],
        [74, 12],
        [82, 32]
      ].map(([x, y], i) => (
        <g key={i}>
          <path className="as nn" d={`M68 23L${x} ${y}`} style={k(i)} />
          <circle className="f near" cx={x} cy={y} r="2.4" style={k(i)} />
        </g>
      ))}
      <circle className="as ring q" cx="68" cy="23" r="8" />
      <circle className="a" cx="68" cy="23" r="3" />
    </>
  ),
  db: (
    <>
      <rect className="g" x="14" y="4" width="92" height="40" rx="4" />
      <rect className="f" x="14.6" y="4.6" width="90.8" height="8" rx="3.5" />
      <path className="g" d="M14 22h92M14 33h92M44 13v31M76 13v31" />
      <rect className="hl row" x="15" y="13.5" width="90" height="8" rx="1" />
      {[17, 28, 39].map((y) =>
        [20, 50, 82].map((x, j) => <rect key={`${x}${y}`} className="f" x={x} y={y - 1.5} width={j === 1 ? 18 : 14} height="3" rx="1.5" />)
      )}
    </>
  ),
  files: (
    <>
      {[0, 1, 2, 3].map((i) => (
        <g key={i}>
          <rect className="g" x={12 + i * 25} y="13" width="20" height="22" rx="3" />
          {i === 2 ? (
            <rect className="a up" x={13 + i * 25} y="14" width="18" height="20" rx="2" />
          ) : (
            <path className="f" d={`M${15 + i * 25} 31l4-6 3 4 2-2 4 4z`} />
          )}
        </g>
      ))}
    </>
  )
};

const INFRA: [string, ReactNode][] = [
  [
    "Cloud",
    <path className="g float" d="M18 24h28a7 7 0 0 0 0-14 10 10 0 0 0-19-2 7 7 0 0 0-9 16z" />
  ],
  [
    "Containers",
    <>
      <rect className="g" x="20" y="18" width="24" height="7" rx="1.5" />
      <rect className="g" x="20" y="10" width="24" height="7" rx="1.5" />
      <rect className="g drop" x="20" y="2" width="24" height="7" rx="1.5" />
    </>
  ],
  [
    "CI/CD",
    <>
      <path className="g" d="M10 15h44" />
      <path className="as pipe" d="M10 15h44" />
      {[10, 25, 40, 54].map((x, i) => (
        <circle key={x} className="f stage" cx={x} cy="15" r="3" style={k(i)} />
      ))}
    </>
  ],
  [
    "Monitoring",
    <>
      <defs>
        <clipPath id="viz-mon">
          <rect x="6" y="2" width="52" height="26" />
        </clipPath>
      </defs>
      <g clipPath="url(#viz-mon)">
        <path className="g spark-line" d="M0 18l6-3 6 5 6-9 6 6 6-4 6 7 6-10 6 6 6-2 6 5 6-3 6 5 6-9 6 6 6-4 6 7 6-10 6 6" />
      </g>
    </>
  ]
];

/** Adds a class for a while; overlapping calls keep it on until the last one ends. */
function hold(el: HTMLElement, cls: string, ms: number) {
  const n = Number(el.dataset[cls] ?? 0) + 1;
  el.dataset[cls] = String(n);
  el.classList.add(cls);
  setTimeout(() => {
    const left = Number(el.dataset[cls]) - 1;
    el.dataset[cls] = String(left);
    if (!left) el.classList.remove(cls);
  }, ms);
}
const EASE_IO = (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);
const wait = (ms: number) => new Promise((r) => setTimeout(r, ms));

/**
 * A map of a whole product: clients, backend, services and data, on top of infra.
 * One flow at a time pulses through it; each part's illustration lights up as work reaches it.
 */
function System() {
  const root = useRef<HTMLDivElement>(null);
  const layer = useRef<SVGSVGElement>(null);
  const nodes = useRef<Partial<Record<NodeId, HTMLElement>>>({});
  const wires = useRef<Record<string, SVGPathElement | null>>({});
  const [geo, setGeo] = useState<{ w: number; h: number; d: Record<string, string> }>({ w: 0, h: 0, d: {} });
  const [focus, setFocus] = useState<NodeId | null>(null);
  const start = useRef<(id: NodeId) => void>(() => {});

  // Route every wire between node edges, spreading anchors so wires fan out instead of stacking.
  useEffect(() => {
    const el = root.current;
    if (!el) return;
    const measure = () => {
      const n = nodes.current;
      if (!n.web || !n.api) return;
      const box = (id: NodeId) => {
        const e = n[id]!;
        return { l: e.offsetLeft, t: e.offsetTop, w: e.offsetWidth, h: e.offsetHeight };
      };
      const W = box("web"),
        A = box("api");
      const horiz = A.l > W.l + W.w;
      const sides: Record<string, string[]> = {};
      for (const [a, b] of EDGES) {
        (sides[`${a}:out`] ||= []).push(edgeKey(a, b));
        (sides[`${b}:in`] ||= []).push(edgeKey(a, b));
      }
      const other = (key: string, self: string) => key.split("-").find((x) => x !== self) as NodeId;
      for (const [s, list] of Object.entries(sides)) {
        const self = s.split(":")[0];
        list.sort((x, y) => SYS[other(x, self)].r - SYS[other(y, self)].r);
      }
      const anchor = (id: NodeId, dir: "out" | "in", key: string) => {
        const list = sides[`${id}:${dir}`];
        const off = (list.indexOf(key) - (list.length - 1) / 2) * (horiz ? 8 : 9);
        const b = box(id);
        return horiz
          ? [dir === "out" ? b.l + b.w : b.l, b.t + b.h / 2 + off]
          : [b.l + b.w / 2 + off, dir === "out" ? b.t + b.h : b.t];
      };
      const d: Record<string, string> = {};
      for (const [a, b] of EDGES) {
        const key = edgeKey(a, b);
        const [x1, y1] = anchor(a, "out", key);
        const [x2, y2] = anchor(b, "in", key);
        if (horiz) {
          const m = (x1 + x2) / 2;
          d[key] = `M${x1},${y1} C${m},${y1} ${m},${y2} ${x2},${y2}`;
        } else {
          const m = (y1 + y2) / 2;
          d[key] = `M${x1},${y1} C${x1},${m} ${x2},${m} ${x2},${y2}`;
        }
      }
      setGeo({ w: el.offsetWidth, h: el.offsetHeight, d });
    };
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  // One flow at a time, while the map is on screen.
  useEffect(() => {
    const el = root.current,
      svg = layer.current;
    if (!el || !svg || reduced()) return;

    const along = (path: SVGPathElement, ms: number, back: boolean) =>
      new Promise<void>((done) => {
        const len = path.getTotalLength();
        const tail = Math.min(48, len * 0.4);
        const dot = document.createElement("i");
        dot.className = "packet";
        el.appendChild(dot);
        const trail = path.cloneNode() as SVGPathElement;
        trail.setAttribute("class", "trail");
        trail.style.strokeDasharray = `${tail} ${len + tail}`;
        svg.appendChild(trail);
        path.classList.add("hot");
        const t0 = performance.now();
        const tick = (now: number) => {
          const p = Math.min(1, (now - t0) / ms);
          const at = (back ? 1 - EASE_IO(p) : EASE_IO(p)) * len;
          const pt = path.getPointAtLength(at);
          dot.style.transform = `translate(${pt.x}px, ${pt.y}px)`;
          trail.style.strokeDashoffset = String(-(back ? at : at - tail));
          if (p < 1) return void requestAnimationFrame(tick);
          dot.remove();
          trail.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 300 }).onfinish = () => trail.remove();
          setTimeout(() => path.classList.remove("hot"), 500);
          done();
        };
        requestAnimationFrame(tick);
      });

    const hop = async ([a, b]: Hop) => {
      const fwd = SYS[a].c < SYS[b].c;
      const path = wires.current[fwd ? edgeKey(a, b) : edgeKey(b, a)];
      if (!path) return;
      await along(path, Math.min(820, 380 + path.getTotalLength() * 1.3), !fwd);
      const n = nodes.current[b];
      if (n) hold(n, "busy", 1300);
    };

    let running = 0;
    const play = async (name: string) => {
      running++;
      const first = nodes.current[FLOWS[name][0][0][0]];
      if (first) hold(first, "busy", 900);
      for (const step of FLOWS[name]) {
        await Promise.all(step.map(hop));
        await wait(140);
      }
      running--;
    };

    const turns: Record<string, number> = {};
    let timer = 0,
      visible = false,
      i = 0;
    const schedule = (ms: number) => {
      clearTimeout(timer);
      timer = window.setTimeout(() => {
        if (visible && !document.hidden && running === 0) {
          play(LOOP[i++ % LOOP.length]).then(() => schedule(1300));
        } else schedule(500);
      }, ms);
    };
    start.current = (id) => {
      const list = STARTS[id];
      if (!list || running) return;
      const t = turns[id] ?? 0;
      turns[id] = t + 1;
      clearTimeout(timer);
      play(list[t % list.length]).then(() => schedule(1600));
    };
    const io = new IntersectionObserver(
      ([e]) => {
        visible = e.isIntersecting;
        if (visible) schedule(1100);
        else clearTimeout(timer);
      },
      { threshold: 0.3 }
    );
    io.observe(el);
    return () => {
      io.disconnect();
      clearTimeout(timer);
    };
  }, []);

  const lit = (id: NodeId) => focus !== null && (focus === id || NEIGHBORS[focus].has(id));
  const hover = (id: NodeId | null) => (e: { pointerType: string }) => {
    if (e.pointerType === "mouse") setFocus(id);
  };

  return (
    <figure className="sys-wrap">
      <div className={`sys${focus ? " focusing" : ""}`} ref={root}>
        {COLS.map(([t, d], c) => (
          <div className="sys-col" key={t} style={{ "--c": c } as CSSProperties}>
            <span className="sys-col-t">
              <em>0{c + 1}</em> {t}
            </span>
            <span className="sys-col-d">{d}</span>
          </div>
        ))}
        {IDS.map((id) => {
          const n = SYS[id];
          const flows = STARTS[id];
          const props = {
            className: `snode${lit(id) ? " lit" : ""}${flows ? " can" : ""}`,
            style: { "--c": n.c, "--r": n.r } as CSSProperties,
            onPointerEnter: hover(id),
            onPointerLeave: hover(null),
            onFocus: () => setFocus(id),
            onBlur: () => setFocus(null)
          };
          const inner = (
            <>
              <span className={`viz viz-${id}`} aria-hidden="true">
                <svg viewBox="0 0 120 48" preserveAspectRatio="xMidYMid meet">
                  {VIZ[id]}
                </svg>
              </span>
              <span className="snode-txt">
                <b>{n.title}</b>
                <small>{n.sub}</small>
              </span>
            </>
          );
          return flows ? (
            <button
              key={id}
              type="button"
              {...props}
              ref={(e) => void (nodes.current[id] = e ?? undefined)}
              onClick={() => start.current(id)}
              data-cursor={id === "cron" ? "run" : "send"}
              aria-label={`${n.title}, ${n.sub}: run a sample flow`}
            >
              {inner}
            </button>
          ) : (
            <div key={id} {...props} ref={(e) => void (nodes.current[id] = e ?? undefined)}>
              {inner}
            </div>
          );
        })}
        <div className="sys-col sys-floor-label">
          <span className="sys-col-t">
            <em>05</em> Infra
          </span>
          <span className="sys-col-d">What it all runs on</span>
        </div>
        <ul className="sys-floor">
          {INFRA.map(([label, art]) => (
            <li key={label}>
              <svg viewBox="0 0 64 30" aria-hidden="true">
                {art}
              </svg>
              <span>{label}</span>
            </li>
          ))}
        </ul>
        <svg ref={layer} className="wires" width={geo.w} height={geo.h} viewBox={`0 0 ${geo.w || 1} ${geo.h || 1}`} aria-hidden="true">
          {EDGES.map(([a, b, socket]) => {
            const key = edgeKey(a, b);
            const on = focus !== null && (a === focus || b === focus);
            return (
              <path
                key={key}
                ref={(e) => void (wires.current[key] = e)}
                className={`wire${socket ? " socket" : ""}${on ? " lit" : ""}`}
                d={geo.d[key] ?? ""}
              />
            );
          })}
        </svg>
      </div>
    </figure>
  );
}

export default function App() {
  const [scrolled, setScrolled] = useState(false);
  const [copied, setCopied] = useState(0);
  const [hop, setHop] = useState(false);
  const bar = useRef<HTMLDivElement>(null);
  const hero = useRef<HTMLElement>(null);
  const magnet = useMagnet<HTMLAnchorElement>(0.28);

  useEffect(() => {
    const onScroll = () => {
      const max = document.documentElement.scrollHeight - innerHeight;
      bar.current?.style.setProperty("transform", `scaleX(${max > 0 ? scrollY / max : 0})`);
      setScrolled(scrollY > 8);
    };
    onScroll();
    addEventListener("scroll", onScroll, { passive: true });
    return () => removeEventListener("scroll", onScroll);
  }, []);

  // The hero glow leans toward the cursor.
  useEffect(() => {
    if (!finePointer() || reduced()) return;
    const move = (e: PointerEvent) => {
      hero.current?.style.setProperty("--gx", (e.clientX / innerWidth - 0.5).toFixed(3));
      hero.current?.style.setProperty("--gy", (e.clientY / innerHeight - 0.5).toFixed(3));
    };
    addEventListener("pointermove", move, { passive: true });
    return () => removeEventListener("pointermove", move);
  }, []);

  useEffect(() => {
    console.log(
      "%cYK.%c  Reading the source? Same. Let's talk → " + EMAIL,
      "color:#ff5a1f;font:800 20px Inter,sans-serif",
      "color:#a3a3a3;font:13px Inter,sans-serif"
    );
  }, []);

  const copy = async (e: MouseEvent<HTMLButtonElement>) => {
    const r = e.currentTarget.getBoundingClientRect();
    const [x, y] = e.detail === 0 ? [r.left + r.width / 2, r.top + r.height / 2] : [e.clientX, e.clientY];
    try {
      await navigator.clipboard.writeText(EMAIL);
      burst(x, y);
      setCopied((c) => c + 1);
    } catch {
      location.href = `mailto:${EMAIL}`;
    }
  };
  useEffect(() => {
    if (!copied) return;
    const t = setTimeout(() => setCopied(0), 1800);
    return () => clearTimeout(t);
  }, [copied]);

  return (
    <>
      <Cursor />
      <div className="progress" ref={bar} aria-hidden="true" />
      <header className={`nav${scrolled ? " solid" : ""}`}>
        <div className="wrap nav-inner">
          <a href="#top" className="logo" aria-label="YK, home" onClick={() => setHop(true)}>
            YK
            <span className={`dot${hop ? " hop" : ""}`} onAnimationEnd={() => setHop(false)}>
              .
            </span>
          </a>
          <nav aria-label="Sections">
            <a href="#skills" className="nav-link">
              Skills
            </a>
            <a href="#contact" className="nav-cta">
              Contact
            </a>
          </nav>
        </div>
      </header>

      <main id="top">
        <section className="hero wrap" ref={hero}>
          <p className="eyebrow rise" style={{ "--d": "0ms" } as CSSProperties}>
            <span className="pulse" aria-hidden="true" /> YK · AI Software Engineer
          </p>
          <h1 className="lines-up">
            <Lines lines={[<>I build <Roller words={WORDS} /></>, "Zero to one."]} />
          </h1>
          <p className="lede rise" style={{ "--d": "420ms" } as CSSProperties}>
            <span>One engineer, whole product.</span> <span>Add AI to services that already exist.</span>
          </p>
          <div className="hero-actions rise" style={{ "--d": "540ms" } as CSSProperties}>
            <a className="btn primary" href="#contact" ref={magnet}>
              <span className="btn-label">Start a project</span>
              <span className="arrow" aria-hidden="true">
                <span>→</span>
                <span>→</span>
              </span>
            </a>
          </div>
        </section>

        <section className="wrap section pillars">
          {PILLARS.map(([no, title, body], i) => (
            <Reveal key={no} delay={i * 90}>
              <article className="pillar" onMouseMove={tilt} onMouseLeave={untilt}>
                <div className="pillar-top">
                  <Icon name={no} />
                  <span className="no">
                    <Scramble text={no} trigger=".pillar" />
                  </span>
                </div>
                <h2>{title}</h2>
                <p>{body}</p>
              </article>
            </Reveal>
          ))}
        </section>

        <section id="skills" className="wrap section">
          <Reveal>
            <div className="skill ai" onMouseMove={spotlight}>
              <div className="skill-head">
                <Icon name="ai" />
                <h3>AI &amp; LLM</h3>
              </div>
              <ul>
                {AI_SKILLS.map((it, j) => (
                  <li key={it} style={{ "--i": j, "--r": `${j % 2 ? 2.5 : -2.5}deg` } as CSSProperties}>
                    {it}
                  </li>
                ))}
              </ul>
            </div>
          </Reveal>
        </section>

        <section className="wrap section">
          <Reveal>
            <p className="kicker">
              <Scramble text="Full-stack" />
            </p>
            <h2 className="big">
              <Lines lines={["The whole system.", <span className="muted">Built by one person.</span>]} />
            </h2>
          </Reveal>
          <Reveal delay={120}>
            <System />
          </Reveal>
        </section>

        <section id="contact" className="wrap section contact">
          <Reveal>
            <h2>
              <Lines lines={["Got an idea, or a product that needs AI?", <span className="accent">Let's build it.</span>]} />
            </h2>
            <button className="mail" onClick={copy} aria-label={`Copy email ${EMAIL}`} data-cursor={copied ? "✓" : "copy"}>
              <span className="mail-text" aria-hidden="true">
                {[...EMAIL].map((c, k) => (
                  <span key={k} style={{ "--k": k } as CSSProperties}>
                    {c}
                  </span>
                ))}
              </span>
              <span className={`copied${copied ? " on" : ""}`} key={copied ? `c${copied}` : "idle"}>
                {copied ? "Copied ✓" : "Click to copy"}
              </span>
            </button>
            <span className="sr-only" aria-live="polite">
              {copied ? "Email copied" : ""}
            </span>
            <div className="links">
              <a href="https://github.com/ykdhan" target="_blank" rel="noreferrer">
                GitHub <span aria-hidden="true">↗</span>
              </a>
              <a href="https://www.linkedin.com/in/ykdhan" target="_blank" rel="noreferrer">
                LinkedIn <span aria-hidden="true">↗</span>
              </a>
            </div>
          </Reveal>
        </section>
      </main>

      <footer className="wrap footer">
        <span>© {new Date().getFullYear()} YK</span>
        <a href="#top" className="to-top">
          Back to top <span aria-hidden="true">↑</span>
        </a>
      </footer>
    </>
  );
}
