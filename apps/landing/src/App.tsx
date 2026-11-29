import { useEffect, useRef, useState, type FormEvent } from "react";
import type { ChatMessage } from "@yk/shared";
import { streamChat } from "./lib/api";

const EMAIL = "ykdhan@gmail.com";
const LINKS = [
  { label: "GitHub", url: "https://github.com/ykdhan" },
  { label: "LinkedIn", url: "https://www.linkedin.com/in/ykdhan" }
];

const PILLARS = [
  {
    no: "01",
    title: "Zero to 100, solo",
    body: "Idea, product design, architecture, frontend, backend, data, deployment, and operations. One person, the whole stack, start to launch and beyond."
  },
  {
    no: "02",
    title: "App or web, no boundary",
    body: "iOS, Android, and the web. Cross-platform or native, whatever the product needs, sharing one backend and one design language."
  },
  {
    no: "03",
    title: "AI into what you already have",
    body: "Take an existing service and make it smarter: assistants, search that understands, automation, and agents that work inside your product."
  }
];

const SKILLS: { group: string; items: string[] }[] = [
  {
    group: "AI & LLM",
    items: [
      "LLM integration",
      "Claude / OpenAI APIs",
      "RAG & vector search",
      "Agents & tool use",
      "MCP",
      "Embeddings",
      "Prompt engineering",
      "Streaming UX",
      "Voice & TTS",
      "Agentic coding"
    ]
  },
  {
    group: "Frontend",
    items: ["TypeScript", "React", "Next.js", "Vue / Nuxt", "Vite", "Three.js", "Motion & interaction", "Design systems"]
  },
  {
    group: "Mobile",
    items: ["React Native", "Flutter", "iOS & Android", "Push & deep links", "Store release"]
  },
  {
    group: "Backend & Data",
    items: ["Node.js", "Hono / Express", "GraphQL", "REST & SSE", "PostgreSQL", "pgvector", "Firebase", "Ruby on Rails"]
  },
  {
    group: "Infra & Delivery",
    items: ["Vercel", "Railway", "Docker", "GitHub Actions", "CI/CD", "Monitoring", "Linux"]
  },
  {
    group: "Product",
    items: ["UX / UI design", "Prototyping", "Architecture", "Rapid iteration", "End-to-end ownership"]
  }
];

const AI_UPGRADES = [
  { title: "Assistants", body: "A chat or voice assistant that knows your product, your docs, and your users." },
  { title: "Smart search", body: "Semantic search and RAG over your own data, instead of keyword guessing." },
  { title: "Automation", body: "Turn manual workflows into pipelines that classify, summarize, and act." },
  { title: "Agents", body: "Tool-using agents wired into your APIs, with guardrails and logs." }
];

const STEPS = ["Audit", "Prototype", "Integrate", "Ship"];

const SUGGESTIONS = ["What can YK build?", "How would you add AI to my app?", "Which stack do you use?"];

export default function App() {
  return (
    <>
      <header className="nav">
        <div className="wrap nav-inner">
          <a href="#top" className="logo" aria-label="YK, home">
            YK<span className="dot">.</span>
          </a>
          <nav aria-label="Sections">
            <a href="#skills">Skills</a>
            <a href="#ai">AI</a>
            <a href="#ask">Ask</a>
            <a href={`mailto:${EMAIL}`} className="nav-cta">
              Contact
            </a>
          </nav>
        </div>
      </header>

      <main id="top">
        <section className="hero wrap">
          <p className="eyebrow">
            <span className="pulse" aria-hidden="true" /> YK · AI Software Engineer
          </p>
          <h1>
            Zero to <span className="accent">100.</span>
            <br />
            One engineer.
          </h1>
          <p className="lede">
            I build complete products on my own, app or web, from the first sketch to production. And I breathe AI
            into existing services to make them do far more than they do today.
          </p>
          <div className="hero-actions">
            <a className="btn primary" href={`mailto:${EMAIL}`}>
              Start a project <span aria-hidden="true">→</span>
            </a>
            <a className="btn ghost" href="#skills">
              See skills
            </a>
          </div>
          <dl className="stats">
            <div>
              <dt>Scope</dt>
              <dd>0 → 100</dd>
            </div>
            <div>
              <dt>Platforms</dt>
              <dd>App + Web</dd>
            </div>
            <div>
              <dt>Specialty</dt>
              <dd>AI-native</dd>
            </div>
          </dl>
        </section>

        <section className="wrap section pillars" aria-label="What I do">
          {PILLARS.map((p) => (
            <article key={p.no} className="pillar">
              <span className="no">{p.no}</span>
              <h2>{p.title}</h2>
              <p>{p.body}</p>
            </article>
          ))}
        </section>

        <section id="skills" className="wrap section">
          <div className="section-head">
            <p className="kicker">Skills</p>
            <h2>The whole stack, in one pair of hands.</h2>
          </div>
          <div className="skills">
            {SKILLS.map((s, i) => (
              <div key={s.group} className={`skill${i === 0 ? " featured" : ""}`}>
                <h3>{s.group}</h3>
                <ul>
                  {s.items.map((it) => (
                    <li key={it}>{it}</li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </section>

        <section id="ai" className="wrap section">
          <div className="section-head">
            <p className="kicker">AI upgrade</p>
            <h2>
              Already have a service? <span className="muted">Let's make it brilliant.</span>
            </h2>
          </div>
          <div className="upgrades">
            {AI_UPGRADES.map((u) => (
              <article key={u.title} className="upgrade">
                <h3>{u.title}</h3>
                <p>{u.body}</p>
              </article>
            ))}
          </div>
          <ol className="steps" aria-label="How it works">
            {STEPS.map((s, i) => (
              <li key={s}>
                <span>{String(i + 1).padStart(2, "0")}</span>
                {s}
              </li>
            ))}
          </ol>
        </section>

        <Ask />

        <section id="contact" className="wrap section contact">
          <p className="kicker">Contact</p>
          <h2>
            Have an idea, or a product that needs AI?
            <br />
            <span className="accent">Let's build it.</span>
          </h2>
          <a className="mail" href={`mailto:${EMAIL}`}>
            {EMAIL}
          </a>
          <div className="links">
            {LINKS.map((l) => (
              <a key={l.url} href={l.url} target="_blank" rel="noreferrer">
                {l.label} <span aria-hidden="true">↗</span>
              </a>
            ))}
          </div>
        </section>
      </main>

      <footer className="wrap footer">
        <span>© {new Date().getFullYear()} YK</span>
        <span>AI Software Engineer · Seoul</span>
      </footer>
    </>
  );
}

/** A live AI chat, answering from YK's own data. Doubles as a demo of the work. */
function Ask() {
  const [input, setInput] = useState("");
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState(false);
  const abort = useRef<AbortController | null>(null);
  const logRef = useRef<HTMLDivElement>(null);

  useEffect(() => () => abort.current?.abort(), []);
  useEffect(() => {
    const el = logRef.current;
    if (el) el.scrollTop = el.scrollHeight;
  }, [messages]);

  const ask = async (text: string) => {
    const q = text.trim().slice(0, 1500);
    if (!q || busy) return;
    const history: ChatMessage[] = [...messages, { role: "user" as const, content: q }].slice(-12);
    setMessages([...history, { role: "assistant" as const, content: "" }]);
    setBusy(true);
    setError(false);
    const ctrl = new AbortController();
    abort.current = ctrl;
    let answer = "";
    let failed = false;
    try {
      for await (const ev of streamChat({ messages: history, locale: "en" }, ctrl.signal)) {
        if (ev.type === "text") {
          answer += ev.delta;
          setMessages([...history, { role: "assistant" as const, content: answer }]);
        } else if (ev.type === "error") failed = true;
      }
    } catch {
      if (ctrl.signal.aborted) return;
      failed = true;
    }
    if (failed && !answer) {
      setMessages(history.slice(0, -1));
      setError(true);
    }
    setBusy(false);
  };

  const submit = (e: FormEvent) => {
    e.preventDefault();
    ask(input);
    setInput("");
  };

  return (
    <section id="ask" className="wrap section">
      <div className="section-head">
        <p className="kicker">Live demo</p>
        <h2>
          Ask my AI. <span className="muted">Built by me, the same way I'd build yours.</span>
        </h2>
      </div>
      <div className="chat">
        <div className="chat-log" ref={logRef} aria-live="polite">
          {messages.length === 0 && !error && (
            <p className="chat-empty">Ask anything about my work, skills, or how I'd approach your project.</p>
          )}
          {messages.map((m, i) => (
            <p key={i} className={`msg ${m.role}`}>
              {m.content || <span className="typing" aria-label="Thinking" />}
            </p>
          ))}
          {error && (
            <p className="msg error">
              The assistant is offline right now. Reach me directly at <a href={`mailto:${EMAIL}`}>{EMAIL}</a>.
            </p>
          )}
        </div>
        <div className="chips">
          {SUGGESTIONS.map((s) => (
            <button key={s} type="button" onClick={() => ask(s)} disabled={busy}>
              {s}
            </button>
          ))}
        </div>
        <form className="chat-form" onSubmit={submit}>
          <label htmlFor="q" className="sr-only">
            Your question
          </label>
          <input
            id="q"
            value={input}
            maxLength={1500}
            autoComplete="off"
            placeholder="Type a question…"
            onChange={(e) => setInput(e.target.value)}
          />
          <button type="submit" disabled={busy || !input.trim()} aria-label="Send">
            →
          </button>
        </form>
      </div>
    </section>
  );
}
