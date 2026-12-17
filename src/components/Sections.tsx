import { Check, ChevronDown, Cloud, Database, Bot, Monitor, Phone, Plug, Server, ShoppingCart, Globe2, Code2 } from "lucide-react";
import { useId, useState } from "react";
import { engagementModels, faqs, industries, process, reasons, techGroups } from "../data/site";
import { Reveal } from "../lib/hooks";
import { goToSection } from "../lib/nav";

const techIcons = { monitor: Monitor, server: Server, phone: Phone, database: Database, cloud: Cloud, bot: Bot, cart: ShoppingCart, plug: Plug } as const;

export function WhyUs() {
  return (
    <section id="why-us" className="section section--alt" aria-labelledby="why-title">
      <div className="container">
        <Reveal className="section-head">
          <span className="eyebrow">Why choose us</span>
          <h2 id="why-title">A dependable engineering partner, wherever you are</h2>
          <p>Working with an overseas team should feel simple. This is how we make it so.</p>
        </Reveal>
        <div className="reason-grid">
          {reasons.map((reason, index) => (
            <Reveal as="article" key={reason.title} index={index % 3} className="reason">
              <span className="reason__tick"><Check size={18} aria-hidden="true" /></span>
              <h3>{reason.title}</h3>
              <p>{reason.description}</p>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}

export function Technology() {
  return (
    <section id="technology" className="section" aria-labelledby="tech-title">
      <div className="container">
        <Reveal className="section-head">
          <span className="eyebrow">Technology stack</span>
          <h2 id="tech-title">Proven tools, chosen for your product – not the other way round</h2>
          <p>We pick the stack that fits your team, budget and roadmap, and we are comfortable working inside the one you already have.</p>
        </Reveal>
        <div className="tech-grid">
          {techGroups.map((group, index) => {
            const Icon = techIcons[group.icon as keyof typeof techIcons] ?? Code2;
            return (
              <Reveal as="article" key={group.title} index={index % 4} className="tech-card">
                <h3><span className="tech-card__icon"><Icon size={18} aria-hidden="true" /></span>{group.title}</h3>
                <ul>
                  {group.items.map((item) => (
                    <li key={item}><span aria-hidden="true">{item.charAt(0)}</span>{item}</li>
                  ))}
                </ul>
              </Reveal>
            );
          })}
        </div>
      </div>
    </section>
  );
}

export function Industries() {
  return (
    <section id="industries" className="section section--alt" aria-labelledby="ind-title">
      <div className="container">
        <Reveal className="section-head">
          <span className="eyebrow">Industries</span>
          <h2 id="ind-title">Experience across the sectors we have built for</h2>
          <p>Our portfolio spans these areas, so we already understand the workflows, compliance questions and customer expectations.</p>
        </Reveal>
        <div className="ind-grid">
          {industries.map((industry, index) => (
            <Reveal as="article" key={industry.title} index={index % 4} className="ind">
              <h3>{industry.title}</h3>
              <p>{industry.text}</p>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}

export function Process() {
  return (
    <section id="process" className="section" aria-labelledby="process-title">
      <div className="container">
        <Reveal className="section-head section-head--center">
          <span className="eyebrow">Development process</span>
          <h2 id="process-title">A clear path from first call to live product</h2>
          <p>Six predictable stages with something concrete for you to review at the end of each one.</p>
        </Reveal>
        <ol className="steps">
          {process.map((step, index) => (
            <Reveal as="li" key={step.title} index={index % 3} className="step">
              <span className="step__no" aria-hidden="true">{String(index + 1).padStart(2, "0")}</span>
              <h3>{step.title}</h3>
              <p>{step.text}</p>
            </Reveal>
          ))}
        </ol>
      </div>
    </section>
  );
}

export function Engagement() {
  return (
    <section id="engagement" className="section section--alt" aria-labelledby="eng-title">
      <div className="container">
        <Reveal className="section-head section-head--center">
          <span className="eyebrow">Engagement models</span>
          <h2 id="eng-title">Work with us the way that suits your stage</h2>
          <p>Costs depend on scope, so we quote each engagement individually after a short discovery conversation.</p>
        </Reveal>
        <div className="eng-grid">
          {engagementModels.map((model, index) => (
            <Reveal as="article" key={model.title} index={index} className={`eng${model.featured ? " eng--featured" : ""}`}>
              <span className="chip">{model.tag}</span>
              <h3>{model.title}</h3>
              <p>{model.text}</p>
              <ul>
                {model.points.map((point) => (
                  <li key={point}><Check size={16} aria-hidden="true" />{point}</li>
                ))}
              </ul>
              <a className={`btn btn--sm ${model.featured ? "btn--primary" : "btn--ghost"}`} href="#contact" onClick={(e) => { e.preventDefault(); goToSection("contact"); }}>
                Discuss this model
              </a>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}

export function About() {
  return (
    <section id="about" className="section" aria-labelledby="about-title">
      <div className="container about">
        <Reveal>
          <span className="eyebrow">About us</span>
          <h2 id="about-title">Software built around your business, not a template</h2>
        </Reveal>
        <Reveal className="about__copy" index={1}>
          <p>
            Webtrivo Technologies is a remote software development company serving businesses across the USA, UK, Canada, Australia, Europe and beyond.
            We design and build websites, mobile apps, SaaS platforms, CRM and ERP systems, e-commerce stores and automation tools.
          </p>
          <p>
            Every engagement starts with understanding the process your software needs to support. We then agree a scope in writing, build in visible
            increments and stay available after launch. You always know what is being built, why, and what comes next.
          </p>
          <p className="about__note"><Globe2 size={18} aria-hidden="true" /> Remote collaboration by default – email, WhatsApp, video calls and your project tools.</p>
        </Reveal>
      </div>
    </section>
  );
}

export function FAQ() {
  const [open, setOpen] = useState<number>(0);
  const base = useId();
  return (
    <section id="faq" className="section section--alt" aria-labelledby="faq-title">
      <div className="container faq-layout">
        <Reveal className="section-head">
          <span className="eyebrow">FAQ</span>
          <h2 id="faq-title">Questions teams ask before starting</h2>
          <p>Cannot find your answer? Send us a message and we will reply by email or WhatsApp.</p>
        </Reveal>
        <div className="faq">
          {faqs.map((item, index) => {
            const isOpen = open === index;
            return (
              <Reveal key={item.question} index={index % 4} className={`faq__item${isOpen ? " is-open" : ""}`}>
                <h3>
                  <button type="button" aria-expanded={isOpen} aria-controls={`${base}-${index}`} id={`${base}-h-${index}`} onClick={() => setOpen(isOpen ? -1 : index)}>
                    <span>{item.question}</span>
                    <ChevronDown size={20} aria-hidden="true" />
                  </button>
                </h3>
                <div className="faq__panel" id={`${base}-${index}`} role="region" aria-labelledby={`${base}-h-${index}`}>
                  <div><p>{item.answer}</p></div>
                </div>
              </Reveal>
            );
          })}
        </div>
      </div>
    </section>
  );
}
