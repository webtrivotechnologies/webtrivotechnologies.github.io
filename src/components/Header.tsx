import type { CSSProperties, MouseEvent as ReactMouseEvent } from "react";
import { ArrowRight, X } from "lucide-react";
import { useCallback, useEffect, useLayoutEffect, useRef, useState } from "react";
import { navItems } from "../data/site";
import { useDialogFocus, useScrollLock } from "../lib/hooks";
import { goToSection } from "../lib/nav";
import Brand from "./Brand";
import ThemeToggle from "./ThemeToggle";
import WhatsAppIcon from "./WhatsAppIcon";
import { whatsappLink } from "../data/site";

const sectionIds = ["home", ...navItems.map((item) => item.id), "contact"];

export default function Header() {
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState("");
  const [scrolled, setScrolled] = useState(false);
  const navRef = useRef<HTMLElement>(null);
  const panelRef = useRef<HTMLDivElement>(null);
  const toggleRef = useRef<HTMLButtonElement>(null);

  const close = useCallback(() => setOpen(false), []);
  useScrollLock(open);
  useDialogFocus(open, panelRef, close);

  // Header surface + active section tracking.
  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });

    const visible = new Map<string, number>();
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) visible.set(entry.target.id, entry.intersectionRatio);
          else visible.delete(entry.target.id);
        }
        const current = sectionIds.find((id) => visible.has(id)) ?? "";
        setActive(current === "home" || current === "contact" ? (current === "contact" ? "contact" : "") : current);
      },
      { rootMargin: "-45% 0px -50% 0px" },
    );
    sectionIds.forEach((id) => {
      const el = document.getElementById(id);
      if (el) observer.observe(el);
    });
    return () => {
      window.removeEventListener("scroll", onScroll);
      observer.disconnect();
    };
  }, []);

  // Animated underline follows the active link.
  useLayoutEffect(() => {
    const nav = navRef.current;
    if (!nav) return;
    const place = () => {
      const link = nav.querySelector<HTMLElement>('[aria-current="true"]');
      if (!link) return nav.style.setProperty("--o", "0");
      nav.style.setProperty("--x", `${link.offsetLeft + 14}px`);
      nav.style.setProperty("--w", `${link.offsetWidth - 28}px`);
      nav.style.setProperty("--o", "1");
    };
    place();
    window.addEventListener("resize", place);
    return () => window.removeEventListener("resize", place);
  }, [active]);

  // Close the drawer when the viewport grows to desktop width or on outside interaction.
  useEffect(() => {
    if (!open) return;
    const media = window.matchMedia("(min-width: 980px)");
    const onChange = () => media.matches && setOpen(false);
    media.addEventListener("change", onChange);
    return () => media.removeEventListener("change", onChange);
  }, [open]);

  const navigate = (id: string) => (event: ReactMouseEvent) => {
    event.preventDefault();
    setOpen(false);
    // Wait for the scroll lock to release so the browser can scroll the page.
    requestAnimationFrame(() => goToSection(id));
  };

  return (
    <>
      <header className={`site-header ${scrolled ? "is-scrolled" : "is-top"}`}>
        <div className="container site-header__inner">
          <Brand onClick={navigate("home")} />
          <nav className="nav" ref={navRef} aria-label="Primary">
            {navItems.map((item) => (
              <a key={item.id} className="nav__link" href={`#${item.id}`} aria-current={active === item.id ? "true" : undefined} onClick={navigate(item.id)}>
                {item.label}
              </a>
            ))}
            <span className="nav__indicator" aria-hidden="true" />
          </nav>
          <div className="site-header__actions">
            <ThemeToggle />
            <a className="btn btn--primary btn--sm header-cta" href="#contact" onClick={navigate("contact")}>
              Get a Quote <ArrowRight size={16} className="arrow" aria-hidden="true" />
            </a>
            <button
              ref={toggleRef}
              type="button"
              className="icon-btn menu-btn"
              aria-label={open ? "Close menu" : "Open menu"}
              aria-expanded={open}
              aria-controls="mobile-drawer"
              onClick={() => setOpen((value) => !value)}
            >
              <span className="bars" aria-hidden="true"><i /><i /><i /></span>
            </button>
          </div>
        </div>
      </header>

      <div id="mobile-drawer" className={`drawer${open ? " is-open" : ""}`} aria-hidden={!open} {...(!open ? { inert: true } : {})}>
        <div className="drawer__backdrop" onClick={close} />
        <div className="drawer__panel" ref={panelRef} role="dialog" aria-modal="true" aria-label="Site menu" tabIndex={-1}>
          <div className="drawer__top">
            <Brand onClick={navigate("home")} />
            <button type="button" className="icon-btn" onClick={close} aria-label="Close menu"><X size={20} aria-hidden="true" /></button>
          </div>
          <nav className="drawer__nav" aria-label="Mobile">
            {navItems.map((item, index) => (
              <a key={item.id} className="drawer__link" style={{ "--i": index } as CSSProperties} href={`#${item.id}`} aria-current={active === item.id ? "true" : undefined} onClick={navigate(item.id)}>
                {item.label} <ArrowRight size={18} aria-hidden="true" />
              </a>
            ))}
          </nav>
          <div className="drawer__foot">
            <a className="btn btn--primary btn--block" href="#contact" onClick={navigate("contact")}>
              Start Your Project <ArrowRight size={18} aria-hidden="true" />
            </a>
            <a className="btn btn--ghost btn--block" href={whatsappLink()} target="_blank" rel="noopener noreferrer">
              <WhatsAppIcon size={18} /> Chat on WhatsApp
            </a>
          </div>
        </div>
      </div>
    </>
  );
}
