import type { CSSProperties, MouseEvent as ReactMouseEvent } from "react";
import { ArrowRight, Bot, Cloud, Code2, Handshake, MessageCircle, ShieldCheck, Smartphone } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { portfolioProjects } from "../data/portfolioProjects";
import { CountUp, usePrefersReducedMotion } from "../lib/hooks";
import { goToSection } from "../lib/nav";

const words = ["web platforms", "mobile apps", "SaaS products", "online stores", "AI automation"];

function Rotator() {
  const [index, setIndex] = useState(0);
  const reduced = usePrefersReducedMotion();
  useEffect(() => {
    if (reduced) return;
    const timer = window.setInterval(() => setIndex((value) => (value + 1) % words.length), 2800);
    return () => window.clearInterval(timer);
  }, [reduced]);
  return (
    <span className="rotator" aria-hidden="true">
      {words.map((word, i) => (
        <span key={word} className={i === index ? "is-active" : ""}>{word}</span>
      ))}
    </span>
  );
}

export default function Hero() {
  const visualRef = useRef<HTMLDivElement>(null);
  const sectionRef = useRef<HTMLElement>(null);

  // Pause the decorative infinite animations while the hero is off-screen.
  useEffect(() => {
    const node = sectionRef.current;
    if (!node || !("IntersectionObserver" in window)) return;
    const observer = new IntersectionObserver(([entry]) => {
      node.dataset.paused = entry.isIntersecting ? "false" : "true";
    });
    observer.observe(node);
    return () => observer.disconnect();
  }, []);

  // Gentle desktop-only parallax (transform only, rAF-throttled).
  useEffect(() => {
    const visual = visualRef.current;
    const wide = window.matchMedia("(min-width: 980px) and (prefers-reduced-motion: no-preference)");
    if (!visual) return;
    let frame = 0;
    const update = () => {
      frame = 0;
      visual.style.setProperty("--py", `${Math.min(window.scrollY * 0.06, 40).toFixed(1)}px`);
    };
    const onScroll = () => {
      if (wide.matches && !frame) frame = requestAnimationFrame(update);
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      window.removeEventListener("scroll", onScroll);
      cancelAnimationFrame(frame);
    };
  }, []);

  const go = (id: string) => (event: ReactMouseEvent) => {
    event.preventDefault();
    goToSection(id);
  };

  return (
    <section id="home" ref={sectionRef} className="hero tone-dark" aria-labelledby="hero-title">
      <div className="hero__bg" aria-hidden="true">
        <span className="blob blob--a" />
        <span className="blob blob--b" />
        <span className="blob blob--c" />
        <span className="hero__grid-lines" />
      </div>

      <div className="container hero__inner">
        <div className="hero__copy">
          <p className="hero__badge"><span className="pulse" aria-hidden="true" /> Remote software development company</p>
          <h1 id="hero-title">
            <span className="sr-only">We build web platforms, mobile apps, SaaS products, online stores and AI automation for international businesses.</span>
            <span aria-hidden="true">We build </span>
            <Rotator />
            <span aria-hidden="true"> your business can grow on.</span>
          </h1>
          <p className="hero__lead">
            Webtrivo Technologies is a remote-first engineering team for startups and growing companies in the USA, UK, Canada, Australia and Europe.
            Clear scope, transparent communication and software built to be maintained.
          </p>
          <div className="hero__cta">
            <a className="btn btn--primary" href="#contact" onClick={go("contact")}>
              Start Your Project <ArrowRight size={18} className="arrow" aria-hidden="true" />
            </a>
            <a className="btn btn--ghost" href="#projects" onClick={go("projects")}>View Our Work</a>
          </div>
          <ul className="trust" aria-label="Why teams work with us">
            <li><Code2 size={18} aria-hidden="true" /><span><strong><CountUp to={portfolioProjects.length} /></strong> projects in our portfolio</span></li>
            <li><ShieldCheck size={18} aria-hidden="true" /><span>NDA available on request</span></li>
            <li><Handshake size={18} aria-hidden="true" /><span>Fixed-scope or dedicated team</span></li>
            <li><MessageCircle size={18} aria-hidden="true" /><span>Email &amp; WhatsApp support</span></li>
          </ul>
        </div>

        <div className="hero__visual" ref={visualRef} aria-hidden="true">
          <div className="device">
            <div className="device__bar"><i /><i /><i /><span>app.yourproduct.com</span></div>
            <div className="device__body">
              <div className="device__side"><i /><i /><i /><i /></div>
              <div className="device__main">
                <div className="device__row">
                  <div className="kpi"><b /><span /></div>
                  <div className="kpi"><b /><span /></div>
                  <div className="kpi"><b /><span /></div>
                </div>
                <div className="chart">
                  {[38, 62, 48, 78, 58, 88, 70].map((h, i) => <i key={i} style={{ "--h": `${h}%`, "--d": `${i * 90}ms` } as CSSProperties} />)}
                </div>
                <div className="code">
                  <p><em>const</em> <u>launch</u> = <s>async</s> () =&gt; {"{"}</p>
                  <p className="indent"><em>await</em> <u>build</u>(<s>"your idea"</s>);</p>
                  <p className="indent"><em>return</em> <s>"live"</s>;</p>
                  <p>{"}"}</p>
                </div>
              </div>
            </div>
          </div>
          <div className="phone"><i /><b /><span /><span /><span className="short" /></div>
          <span className="float-chip fc-1"><Smartphone size={16} /> Mobile</span>
          <span className="float-chip fc-2"><Cloud size={16} /> Cloud</span>
          <span className="float-chip fc-3"><Bot size={16} /> AI</span>
          <span className="float-chip fc-4"><Code2 size={16} /> API</span>
        </div>
      </div>
    </section>
  );
}
