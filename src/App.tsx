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


/** Animated sketch of a full-stack system: clients talk to a backend that runs on infrastructure. */
function Node({ kind, title, sub, n }: { kind: string; title: string; sub: string; n: number }) {
  return (
    <div className="node" onMouseMove={spotlight} style={{ "--n": n } as CSSProperties}>
      <div className={`vis ${kind}`} aria-hidden="true">
        {kind === "browser" && (
          <>
            <i className="bar" />
            <i className="l l1" />
            <i className="l l2" />
            <i className="l l3" />
          </>
        )}
        {kind === "phone" && (
          <>
            <i className="notch" />
            <i className="l l1" />
            <i className="l l2" />
            <i className="l l3" />
          </>
        )}
        {kind === "server" && (
          <>
            <i className="rack r1" />
            <i className="rack r2" />
            <i className="rack r3" />
          </>
        )}
        {kind === "db" && (
          <>
            <i className="disc d1" />
            <i className="disc d2" />
            <i className="disc d3" />
          </>
        )}
      </div>
      <h3>{title}</h3>
      <p>{sub}</p>
    </div>
  );
}

function System() {
  return (
    <div className="system" role="img" aria-label="Frontend and mobile apps connect to a backend and database, running on infrastructure.">
      <div className="clients">
        <Node kind="browser" title="Frontend" sub="Web" n={0} />
        <Node kind="phone" title="Mobile" sub="iOS · Android" n={1} />
      </div>
      <span className="link" style={{ "--n": 1.5 } as CSSProperties} />
      <div className="infra">
        <span className="infra-label">
          <span className="pulse" /> Infra
        </span>
        <Node kind="server" title="Backend" sub="APIs" n={2} />
        <span className="link" style={{ "--n": 2.5 } as CSSProperties} />
        <Node kind="db" title="Database" sub="Data" n={3} />
      </div>
    </div>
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
          <a href="#skills" className="scroll-cue rise" style={{ "--d": "900ms" } as CSSProperties} aria-label="Scroll to skills">
            <span />
          </a>
        </section>

        <section className="wrap section pillars">
          {PILLARS.map(([no, title, body], i) => (
            <Reveal key={no} delay={i * 90}>
              <article className="pillar" onMouseMove={tilt} onMouseLeave={untilt}>
                <span className="no">
                  <Scramble text={no} trigger=".pillar" />
                </span>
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
              <h3>AI &amp; LLM</h3>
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
