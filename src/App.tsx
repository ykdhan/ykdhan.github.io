import { useEffect, useRef, useState, type CSSProperties, type MouseEvent, type ReactNode } from "react";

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

/** Cycles through a list of words with a typewriter effect. */
function Typer({ words }: { words: string[] }) {
  const [i, setI] = useState(0);
  const [n, setN] = useState(0);
  const [del, setDel] = useState(false);
  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      setN(words[0].length);
      return;
    }
    const w = words[i];
    const t = setTimeout(
      () => {
        if (!del && n === w.length) return setDel(true);
        if (del && n === 0) {
          setDel(false);
          return setI((i + 1) % words.length);
        }
        setN(n + (del ? -1 : 1));
      },
      !del && n === w.length ? 1400 : del ? 40 : 90
    );
    return () => clearTimeout(t);
  }, [n, del, i, words]);
  return (
    <span className="accent">
      {words[i].slice(0, n)}
      <span className="caret" />
    </span>
  );
}

/** Makes an element drift slightly toward the cursor. */
function useMagnet<T extends HTMLElement>() {
  const ref = useRef<T>(null);
  const move = (e: MouseEvent) => {
    const el = ref.current;
    if (!el) return;
    const r = el.getBoundingClientRect();
    el.style.transform = `translate(${(e.clientX - r.left - r.width / 2) * 0.2}px, ${(e.clientY - r.top - r.height / 2) * 0.3}px)`;
  };
  const leave = () => ref.current && (ref.current.style.transform = "");
  return { ref, onMouseMove: move, onMouseLeave: leave };
}

/** Sets --mx/--my so CSS can paint a spotlight under the cursor. */
function spotlight(e: MouseEvent<HTMLElement>) {
  const r = e.currentTarget.getBoundingClientRect();
  e.currentTarget.style.setProperty("--mx", `${e.clientX - r.left}px`);
  e.currentTarget.style.setProperty("--my", `${e.clientY - r.top}px`);
}


/** Animated sketch of a full-stack system: clients talk to a backend that runs on infrastructure. */
function Node({ kind, title, sub }: { kind: string; title: string; sub: string }) {
  return (
    <div className="node" onMouseMove={spotlight}>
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
        <Node kind="browser" title="Frontend" sub="Web" />
        <Node kind="phone" title="Mobile" sub="iOS · Android" />
      </div>
      <span className="link" />
      <div className="infra">
        <span className="infra-label">
          <span className="pulse" /> Infra
        </span>
        <Node kind="server" title="Backend" sub="APIs" />
        <span className="link" />
        <Node kind="db" title="Database" sub="Data" />
      </div>
    </div>
  );
}

export default function App() {
  const [scrolled, setScrolled] = useState(false);
  const [copied, setCopied] = useState(false);
  const bar = useRef<HTMLDivElement>(null);
  const magnet = useMagnet<HTMLAnchorElement>();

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

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(EMAIL);
      setCopied(true);
      setTimeout(() => setCopied(false), 1600);
    } catch {
      location.href = `mailto:${EMAIL}`;
    }
  };

  return (
    <>
      <div className="progress" ref={bar} aria-hidden="true" />
      <header className={`nav${scrolled ? " solid" : ""}`}>
        <div className="wrap nav-inner">
          <a href="#top" className="logo" aria-label="YK, home">
            YK<span className="dot">.</span>
          </a>
          <nav aria-label="Sections">
            <a href="#skills">Skills</a>
            <a href="#contact" className="nav-cta">
              Contact
            </a>
          </nav>
        </div>
      </header>

      <main id="top">
        <section className="hero wrap">
          <p className="eyebrow rise" style={{ "--d": "0ms" } as CSSProperties}>
            <span className="pulse" aria-hidden="true" /> YK · AI Software Engineer
          </p>
          <h1 className="rise" style={{ "--d": "100ms" } as CSSProperties}>
            I build <Typer words={WORDS} />
            <br />
            Zero to one.
          </h1>
          <p className="lede rise" style={{ "--d": "220ms" } as CSSProperties}>
            <span>One engineer, whole product.</span> <span>Add AI to services that already exist.</span>
          </p>
          <div className="hero-actions rise" style={{ "--d": "340ms" } as CSSProperties}>
            <a className="btn primary" href="#contact" {...magnet}>
              Start a project <span className="arrow">→</span>
            </a>
          </div>
        </section>

        <section className="wrap section pillars">
          {PILLARS.map(([no, title, body], i) => (
            <Reveal key={no} delay={i * 90}>
              <article className="pillar" onMouseMove={spotlight}>
                <span className="no">{no}</span>
                <h2>{title}</h2>
                <p>{body}</p>
              </article>
            </Reveal>
          ))}
        </section>

        <section id="skills" className="wrap section">
          <Reveal>
            <p className="kicker">Skills</p>
          </Reveal>
          <Reveal>
            <div className="skill ai" onMouseMove={spotlight}>
              <h3>AI &amp; LLM</h3>
              <ul>
                {AI_SKILLS.map((it, j) => (
                  <li key={it} style={{ "--i": j } as CSSProperties}>
                    {it}
                  </li>
                ))}
              </ul>
            </div>
          </Reveal>
        </section>

        <section className="wrap section">
          <Reveal>
            <p className="kicker">Full-stack</p>
            <h2 className="big">
              The whole system.
              <br />
              <span className="muted">Built by one person.</span>
            </h2>
          </Reveal>
          <Reveal delay={120}>
            <System />
          </Reveal>
        </section>

        <section id="contact" className="wrap section contact">
          <Reveal>
            <h2>
              Got an idea, or a product that needs AI?
              <br />
              <span className="accent">Let's build it.</span>
            </h2>
            <button className="mail" onClick={copy} aria-label={`Copy email ${EMAIL}`}>
              {EMAIL}
              <span className={`copied${copied ? " on" : ""}`}>{copied ? "Copied ✓" : "Click to copy"}</span>
            </button>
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
        <span>AI Software Engineer</span>
      </footer>
    </>
  );
}
