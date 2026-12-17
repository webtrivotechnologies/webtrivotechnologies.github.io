import type { MouseEvent as ReactMouseEvent } from "react";
import { ArrowRight, ArrowUp, Mail } from "lucide-react";
import { company, mailtoLink, navItems, services, whatsappLink } from "../data/site";
import { goToSection } from "../lib/nav";
import Brand from "./Brand";
import WhatsAppIcon from "./WhatsAppIcon";

const footerServices = services.slice(0, 8);

export function CtaBand() {
  return (
    <section className="cta tone-dark" aria-labelledby="cta-title">
      <div className="container cta__inner">
        <div>
          <h2 id="cta-title">Have a project in mind? Let’s scope it together.</h2>
          <p>Tell us what you want to build. We will respond with clear next steps and an honest estimate.</p>
        </div>
        <div className="cta__actions">
          <a className="btn btn--light" href="#contact" onClick={(e) => { e.preventDefault(); goToSection("contact"); }}>
            Start Your Project <ArrowRight size={18} className="arrow" aria-hidden="true" />
          </a>
          <a className="btn btn--ghost" href={whatsappLink()} target="_blank" rel="noopener noreferrer"><WhatsAppIcon size={18} /> WhatsApp us</a>
        </div>
      </div>
    </section>
  );
}

export default function Footer() {
  const go = (id: string) => (event: ReactMouseEvent) => { event.preventDefault(); goToSection(id); };
  return (
    <footer className="footer tone-dark">
      <div className="container footer__grid">
        <div className="footer__about">
          <Brand onClick={go("home")} />
          <p>Remote software development company building web, mobile, SaaS, e-commerce, CRM/ERP and AI automation solutions for international clients.</p>
          <div className="footer__contact">
            <a href={mailtoLink("Project enquiry")}><Mail size={16} aria-hidden="true" /> {company.email}</a>
            <a href={whatsappLink()} target="_blank" rel="noopener noreferrer"><WhatsAppIcon size={16} /> WhatsApp: +91 74638 67570</a>
          </div>
        </div>
        <nav aria-label="Footer quick links">
          <h3>Quick links</h3>
          <ul>
            {navItems.map((item) => <li key={item.id}><a href={`#${item.id}`} onClick={go(item.id)}>{item.label}</a></li>)}
            <li><a href="#contact" onClick={go("contact")}>Contact</a></li>
          </ul>
        </nav>
        <nav aria-label="Footer services">
          <h3>Services</h3>
          <ul>
            {footerServices.map((service) => <li key={service.id}><a href="#services" onClick={go("services")}>{service.title}</a></li>)}
          </ul>
        </nav>
      </div>
      <div className="container footer__bottom">
        <p>© {new Date().getFullYear()} {company.name}. All rights reserved.</p>
        <button type="button" className="footer__top" onClick={() => window.scrollTo({ top: 0, behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth" })}>
          Back to top <ArrowUp size={16} aria-hidden="true" />
        </button>
      </div>
    </footer>
  );
}
