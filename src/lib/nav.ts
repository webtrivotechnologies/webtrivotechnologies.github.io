/** Smooth-scroll to a section and keep the URL hash in sync (works with back/forward). */
export function goToSection(id: string, push = true) {
  const target = document.getElementById(id);
  if (!target) return;
  const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  target.scrollIntoView({ behavior: reduce ? "auto" : "smooth", block: "start" });
  if (push && location.hash !== `#${id}`) history.pushState(null, "", `#${id}`);
  // Move keyboard/screen-reader focus to the section without scrolling again.
  if (!target.hasAttribute("tabindex")) target.setAttribute("tabindex", "-1");
  target.focus({ preventScroll: true });
}
