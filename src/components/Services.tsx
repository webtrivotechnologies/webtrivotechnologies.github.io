import {
  ArrowUpRight, Blocks, Bot, Check, Cloud, CreditCard, Database, Globe, Layers, LifeBuoy, PenTool, Plug, Rocket, ShieldCheck, ShoppingCart, Smartphone, Workflow,
} from "lucide-react";
import type { ComponentType } from "react";
import { type ServiceIconName, services } from "../data/site";
import { Reveal } from "../lib/hooks";
import { goToSection } from "../lib/nav";
import { selectService } from "../lib/inquiry";

const icons: Record<ServiceIconName, ComponentType<{ size?: number; "aria-hidden"?: boolean }>> = {
  globe: Globe, layers: Layers, smartphone: Smartphone, rocket: Rocket, cart: ShoppingCart,
  wordpress: Blocks, workflow: Workflow, bot: Bot, plug: Plug, scraper: Database,
  payments: CreditCard, cloud: Cloud, design: PenTool, support: LifeBuoy, qa: ShieldCheck,
};

export default function Services() {
  return (
    <section id="services" className="section" aria-labelledby="services-title">
      <div className="container">
        <Reveal className="section-head">
          <span className="eyebrow">Services</span>
          <h2 id="services-title">Everything you need to design, build and run your product</h2>
          <p>From a first website to a multi-system platform, we cover the full stack so you can work with one accountable team.</p>
        </Reveal>
        <div className="svc-grid">
          {services.map((service, index) => {
            const Icon = icons[service.icon];
            return (
              <Reveal as="article" key={service.id} index={index % 3} className="svc-card">
                <span className="svc-card__icon"><Icon size={24} aria-hidden /></span>
                <h3>{service.title}</h3>
                <p>{service.description}</p>
                <ul>
                  {service.features.map((feature) => (
                    <li key={feature}><Check size={15} aria-hidden="true" />{feature}</li>
                  ))}
                </ul>
                <a
                  className="svc-card__cta"
                  href="#contact"
                  onClick={(event) => {
                    event.preventDefault();
                    selectService(service.title);
                    goToSection("contact");
                  }}
                  aria-label={`Discuss ${service.title}`}
                >
                  Discuss this service <ArrowUpRight size={16} aria-hidden="true" />
                </a>
              </Reveal>
            );
          })}
        </div>
      </div>
    </section>
  );
}
