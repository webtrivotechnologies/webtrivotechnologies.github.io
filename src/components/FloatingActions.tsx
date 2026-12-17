import type { CSSProperties } from "react";
import { ArrowUp } from "lucide-react";
import { useEffect, useState } from "react";
import { whatsappLink } from "../data/site";
import WhatsAppIcon from "./WhatsAppIcon";

export default function FloatingActions() {
  const [showTop, setShowTop] = useState(false);
  const [progress, setProgress] = useState(0);

  useEffect(() => {
    let frame = 0;
    const update = () => {
      frame = 0;
      const max = document.documentElement.scrollHeight - window.innerHeight;
      setProgress(max > 0 ? Math.min(1, window.scrollY / max) : 0);
      setShowTop(window.scrollY > window.innerHeight * 0.9);
    };
    const onScroll = () => {
      if (!frame) frame = requestAnimationFrame(update);
    };
    update();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
      cancelAnimationFrame(frame);
    };
  }, []);

  return (
    <>
      <div className="progress" role="presentation"><i style={{ "--p": progress } as CSSProperties} /></div>
      <div className="fab-stack">
        <button
          type="button"
          className={`fab fab--top${showTop ? " is-visible" : ""}`}
          aria-label="Back to top"
          tabIndex={showTop ? 0 : -1}
          onClick={() => window.scrollTo({ top: 0, behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth" })}
        >
          <ArrowUp size={20} aria-hidden="true" />
        </button>
        <a className="fab fab--wa" href={whatsappLink()} target="_blank" rel="noopener noreferrer" aria-label="Chat with Webtrivo Technologies on WhatsApp (opens in a new tab)">
          <WhatsAppIcon size={26} />
        </a>
      </div>
    </>
  );
}
