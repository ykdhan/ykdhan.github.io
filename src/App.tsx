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
  "s-web": (
    <>
      <rect x="3" y="4.5" width="18" height="15" rx="2.5" />
      <path d="M3 9h18" />
      <path d="M6 6.8h.01M8.3 6.8h.01" />
    </>
  ),
  "s-mobile": (
    <>
      <rect x="6.5" y="2.5" width="11" height="19" rx="2.5" />
      <path d="M10.5 18.5h3" />
    </>
  ),
  "s-admin": (
    <>
      <rect x="3" y="3.5" width="18" height="13" rx="2" />
      <path d="M7.5 13v-2.5M11 13V8M14.5 13v-4M9 20.5h6M12 16.5v4" />
    </>
  ),
  "s-api": <path d="M8 7l-4.5 5L8 17M16 7l4.5 5-4.5 5M13.5 4.5l-3 15" />,
  "s-rt": (
    <>
      <circle cx="12" cy="12" r="1.6" />
      <path d="M8.5 8.5a5 5 0 0 0 0 7M15.5 8.5a5 5 0 0 1 0 7M5.6 5.6a9 9 0 0 0 0 12.8M18.4 5.6a9 9 0 0 1 0 12.8" />
    </>
  ),
  "s-cron": (
    <>
      <circle cx="12" cy="13" r="7.5" />
      <path d="M12 9v4l2.5 2M9.5 2.5h5" />
    </>
  ),
  "s-ai": (
    <>
      <path d="M11 3.5l1.7 4.8 4.8 1.7-4.8 1.7L11 16.5l-1.7-4.8L4.5 10l4.8-1.7z" />
      <path d="M18 15v5M15.5 17.5h5" />
    </>
  ),
  "s-cache": <path d="M13 2.5L5 13.5h6.5L10.5 21.5l8.5-11.5h-6.5z" />,
  "s-worker": <path d="M3.5 6.5h10M3.5 12h10M3.5 17.5h10M17 8.5l3.5 3.5-3.5 3.5" />,
  "s-vec": (
    <>
      <path d="M6 7l11-1.5M6 7l6 10.5M17 5.5l-5 12M17 5.5l2 10M12 17.5l7-2" />
      <circle cx="6" cy="7" r="1.8" />
      <circle cx="17" cy="5.5" r="1.8" />
      <circle cx="12" cy="17.5" r="1.8" />
      <circle cx="19" cy="15.5" r="1.8" />
    </>
  ),
  "s-db": (
    <>
      <ellipse cx="12" cy="6" rx="7" ry="2.8" />
      <path d="M5 6v12c0 1.5 3.1 2.8 7 2.8s7-1.3 7-2.8V6M5 12c0 1.5 3.1 2.8 7 2.8s7-1.3 7-2.8" />
    </>
  ),
  "s-files": <path d="M3.5 7.5L12 3l8.5 4.5v9L12 21l-8.5-4.5zM3.5 7.5L12 12l8.5-4.5M12 12v9" />,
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
type Kind = "req" | "res" | "evt";
type Hop = [NodeId, NodeId, Kind, string?];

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

/** Each flow is a list of steps; hops inside a step run at the same time. */
const FLOWS: Record<string, Hop[][]> = {
  chat: [
    [["web", "api", "req", "POST /chat"]],
    [["api", "ai", "req", "prompt"]],
    [["ai", "vec", "req", "search"]],
    [["vec", "ai", "res"]],
    [["ai", "api", "res"]],
    [["api", "web", "res", "streaming…"]]
  ],
  feed: [
    [["mobile", "api", "req", "GET /feed"]],
    [["api", "cache", "req"]],
    [["cache", "db", "req", "cache miss"]],
    [["db", "cache", "res"]],
    [["cache", "api", "res"]],
    [["api", "mobile", "res", "200 · 31ms"]]
  ],
  upload: [
    [["mobile", "api", "req", "upload"]],
    [["api", "worker", "req", "enqueue"], ["api", "mobile", "res", "202"]],
    [["worker", "files", "req", "resize"]],
    [["files", "worker", "res"]],
    [["worker", "rt", "evt", "done"]],
    [["rt", "mobile", "evt", "push"]]
  ],
  admin: [
    [["admin", "api", "req", "PATCH /plan"]],
    [["api", "cache", "req", "invalidate"]],
    [["cache", "db", "req", "write"]],
    [["db", "cache", "res"]],
    [["cache", "api", "res"]],
    [["api", "admin", "res", "200"], ["api", "worker", "req", "broadcast"]],
    [["worker", "rt", "evt"]],
    [
      ["rt", "web", "evt", "update"],
      ["rt", "mobile", "evt"]
    ]
  ],
  report: [
    [["cron", "worker", "req", "09:00 report"]],
    [["worker", "db", "req", "aggregate"]],
    [["db", "worker", "res"]],
    [["worker", "files", "req", "report.pdf"]],
    [["worker", "rt", "evt"]],
    [["rt", "admin", "evt", "report ready"]]
  ],
  agent: [
    [["cron", "ai", "req", "agent run"]],
    [["ai", "vec", "req", "recall"]],
    [["vec", "ai", "res"]],
    [["ai", "db", "req", "write summary"]],
    [["db", "ai", "res"]]
  ]
};
const STARTS: Partial<Record<NodeId, string[]>> = {
  web: ["chat"],
  mobile: ["feed", "upload"],
  admin: ["admin"],
  cron: ["report", "agent"]
};
const LOOP = ["chat", "report", "feed", "admin", "upload", "agent"];

/** Adds a class for a while; overlapping calls keep it on until the last one ends. */
function hold(el: HTMLElement, cls: string, ms: number) {
  const n = Number(el.dataset[cls] ?? 0) + 1;
  el.dataset[cls] = String(n);
  el.classList.add(cls);
  setTimeout(() => {
    const k = Number(el.dataset[cls]) - 1;
    el.dataset[cls] = String(k);
    if (!k) el.classList.remove(cls);
  }, ms);
}
const EASE_IO = (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);
const wait = (ms: number) => new Promise((r) => setTimeout(r, ms));
const pad = (n: number) => String(n).padStart(4, "0");

/**
 * A map of a whole product: clients, backend entry points, services and data, all running on infra.
 * Sample flows (requests, background jobs, socket events) run through it; hover traces connections.
 */
function System() {
  const root = useRef<HTMLDivElement>(null);
  const layer = useRef<SVGSVGElement>(null);
  const nodes = useRef<Partial<Record<NodeId, HTMLElement>>>({});
  const wires = useRef<Record<string, SVGPathElement | null>>({});
  const [geo, setGeo] = useState<{ w: number; h: number; d: Record<string, string> }>({ w: 0, h: 0, d: {} });
  const [focus, setFocus] = useState<NodeId | null>(null);
  const [stats, setStats] = useState({ req: 0, jobs: 0, evt: 0 });
  const start = useRef<(id: NodeId) => void>(() => {});

  // Route every wire between node edges, spreading the anchors so wires fan out instead of stacking.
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
      const other = (k: string, self: string) => k.split("-").find((x) => x !== self) as NodeId;
      for (const [s, list] of Object.entries(sides)) {
        const self = s.split(":")[0];
        list.sort((x, y) => SYS[other(x, self)].r - SYS[other(y, self)].r);
      }
      const anchor = (id: NodeId, dir: "out" | "in", k: string) => {
        const list = sides[`${id}:${dir}`];
        const off = (list.indexOf(k) - (list.length - 1) / 2) * (horiz ? 7 : 9);
        const b = box(id);
        return horiz
          ? [dir === "out" ? b.l + b.w : b.l, b.t + b.h / 2 + off]
          : [b.l + b.w / 2 + off, dir === "out" ? b.t + b.h : b.t];
      };
      const d: Record<string, string> = {};
      for (const [a, b] of EDGES) {
        const k = edgeKey(a, b);
        const [x1, y1] = anchor(a, "out", k);
        const [x2, y2] = anchor(b, "in", k);
        if (horiz) {
          const m = (x1 + x2) / 2;
          d[k] = `M${x1},${y1} C${m},${y1} ${m},${y2} ${x2},${y2}`;
        } else {
          const m = (y1 + y2) / 2;
          d[k] = `M${x1},${y1} C${x1},${m} ${x2},${m} ${x2},${y2}`;
        }
      }
      setGeo({ w: el.offsetWidth, h: el.offsetHeight, d });
    };
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  // Flows, and the loop that keeps the system busy while it is on screen.
  useEffect(() => {
    const el = root.current,
      svg = layer.current;
    if (!el || !svg || reduced()) return;

    const along = (path: SVGPathElement, ms: number, back: boolean, kind: Kind) =>
      new Promise<void>((done) => {
        const len = path.getTotalLength();
        const tail = Math.min(56, len * 0.45);
        const dot = document.createElement("i");
        dot.className = `packet ${kind}`;
        el.appendChild(dot);
        const trail = path.cloneNode() as SVGPathElement;
        trail.setAttribute("class", `trail ${kind}`);
        trail.style.strokeDasharray = `${tail} ${len + tail}`;
        svg.appendChild(trail);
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
          done();
        };
        requestAnimationFrame(tick);
      });

    const chip = (path: SVGPathElement, text: string, kind: Kind) => {
      const pt = path.getPointAtLength(path.getTotalLength() / 2);
      const c = document.createElement("span");
      c.className = `chip ${kind}`;
      c.textContent = text;
      c.style.left = `${pt.x}px`;
      c.style.top = `${pt.y}px`;
      el.appendChild(c);
      c.animate(
        [
          { opacity: 0, transform: "translate(-50%, -60%) scale(0.7)" },
          { opacity: 1, transform: "translate(-50%, -140%) scale(1)", offset: 0.12 },
          { opacity: 1, transform: "translate(-50%, -150%) scale(1)", offset: 0.85 },
          { opacity: 0, transform: "translate(-50%, -190%) scale(0.95)" }
        ],
        { duration: 1500, easing: "cubic-bezier(0.22, 1, 0.36, 1)" }
      ).onfinish = () => c.remove();
    };

    const ping = (n: HTMLElement, kind: Kind) => {
      const rgb = kind === "res" ? "242, 242, 242" : kind === "evt" ? "255, 179, 138" : "255, 90, 31";
      n.animate([{ boxShadow: `0 0 0 0 rgba(${rgb}, 0.45)` }, { boxShadow: `0 0 0 9px rgba(${rgb}, 0)` }], {
        duration: 600,
        easing: "ease-out"
      });
    };

    const hop = async ([a, b, kind, label]: Hop) => {
      const fwd = SYS[a].c < SYS[b].c;
      const path = wires.current[fwd ? edgeKey(a, b) : edgeKey(b, a)];
      if (!path) return;
      if (label) chip(path, label, kind);
      await along(path, Math.min(900, 360 + path.getTotalLength() * 1.5), !fwd, kind);
      const n = nodes.current[b];
      if (n) {
        ping(n, kind);
        hold(n, "busy", 650);
      }
      setStats((s) => ({
        req: s.req + (kind === "req" && SYS[a].c === 0 ? 1 : 0),
        jobs: s.jobs + (b === "worker" && kind === "req" ? 1 : 0),
        evt: s.evt + (a === "rt" ? 1 : 0)
      }));
    };

    const play = async (name: string) => {
      const first = FLOWS[name][0][0][0];
      const n = nodes.current[first];
      if (n) {
        hold(n, "busy", 500);
        n.animate([{ scale: 1 }, { scale: 0.96 }, { scale: 1 }], { duration: 300, easing: "ease-out" });
      }
      for (const step of FLOWS[name]) {
        await Promise.all(step.map(hop));
        await wait(80);
      }
    };

    const turns: Record<string, number> = {};
    let timer = 0,
      visible = false,
      i = 0;
    const schedule = (ms: number) => {
      clearTimeout(timer);
      timer = window.setTimeout(() => {
        if (visible && !document.hidden) play(LOOP[i++ % LOOP.length]);
        schedule(2600);
      }, ms);
    };
    start.current = (id) => {
      const list = STARTS[id];
      if (!list) return;
      const k = turns[id] ?? 0;
      turns[id] = k + 1;
      play(list[k % list.length]);
      schedule(3200);
    };
    const io = new IntersectionObserver(
      ([e]) => {
        visible = e.isIntersecting;
        if (visible) schedule(1200);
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
              <Icon name={`s-${id}`} />
              <span className="snode-txt">
                <b>{n.title}</b>
                <small>{n.sub}</small>
              </span>
              <i className="led" aria-hidden="true" />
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
        <div className="sys-infra">
          <div className="infra-head">
            <span className="pulse" aria-hidden="true" />
            <b>Infra</b>
            <span>Where the backend, services and data run</span>
          </div>
          <ul className="infra-tags">
            {["Cloud", "Containers", "CI/CD", "Monitoring"].map((t) => (
              <li key={t}>{t}</li>
            ))}
          </ul>
          <div className="infra-stats" aria-hidden="true">
            <span>
              requests <b key={`r${stats.req}`}>{pad(stats.req)}</b>
            </span>
            <span>
              jobs <b key={`j${stats.jobs}`}>{pad(stats.jobs)}</b>
            </span>
            <span>
              events <b key={`e${stats.evt}`}>{pad(stats.evt)}</b>
            </span>
          </div>
        </div>
        <svg ref={layer} className="wires" width={geo.w} height={geo.h} viewBox={`0 0 ${geo.w || 1} ${geo.h || 1}`} aria-hidden="true">
          {EDGES.map(([a, b, socket]) => {
            const k = edgeKey(a, b);
            const on = focus !== null && (a === focus || b === focus);
            return (
              <path
                key={k}
                ref={(e) => void (wires.current[k] = e)}
                className={`wire${socket ? " socket" : ""}${on ? " lit" : ""}`}
                d={geo.d[k] ?? ""}
              />
            );
          })}
        </svg>
      </div>
      <figcaption className="sys-hint">
        <span>
          <i className="key req" /> request
        </span>
        <span>
          <i className="key res" /> response
        </span>
        <span>
          <i className="key evt" /> event
        </span>
        <span className="try">Tap a client or Automation to run a flow. Hover to trace connections.</span>
      </figcaption>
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
            <p className="kicker">
              <Scramble text="Skills" />
            </p>
          </Reveal>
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
