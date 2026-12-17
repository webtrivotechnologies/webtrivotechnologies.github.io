import { Monitor, Moon, Sun } from "lucide-react";
import { useEffect, useState } from "react";

type Choice = "system" | "light" | "dark";
const order: Choice[] = ["system", "light", "dark"];

function apply(choice: Choice) {
  const dark = choice === "dark" || (choice === "system" && window.matchMedia("(prefers-color-scheme: dark)").matches);
  document.documentElement.dataset.themeChoice = choice;
  if (dark) document.documentElement.dataset.theme = "dark";
  else document.documentElement.removeAttribute("data-theme");
}

export default function ThemeToggle() {
  const [choice, setChoice] = useState<Choice>(() => {
    const stored = localStorage.getItem("webtrivo-theme");
    return stored === "light" || stored === "dark" ? stored : "system";
  });

  useEffect(() => {
    apply(choice);
    localStorage.setItem("webtrivo-theme", choice);
    if (choice !== "system") return;
    const media = window.matchMedia("(prefers-color-scheme: dark)");
    const onChange = () => apply("system");
    media.addEventListener("change", onChange);
    return () => media.removeEventListener("change", onChange);
  }, [choice]);

  const next = order[(order.indexOf(choice) + 1) % order.length];
  const Icon = choice === "light" ? Sun : choice === "dark" ? Moon : Monitor;
  return (
    <button type="button" className="icon-btn" onClick={() => setChoice(next)} aria-label={`Colour theme: ${choice}. Switch to ${next}.`} title={`Theme: ${choice}`}>
      <Icon size={18} aria-hidden="true" />
    </button>
  );
}
