import type { CSSProperties } from "react";
import { ArrowRight, ArrowUpRight, ExternalLink, Lock, X } from "lucide-react";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { type Project, projects } from "../data/portfolioProjects";
import { CountUp, Reveal, useDialogFocus, useScrollLock } from "../lib/hooks";
import { goToSection } from "../lib/nav";

const filters = ["All", "Websites", "Platforms", "Mobile App", "Open Source"] as const;
type Filter = (typeof filters)[number];
const PAGE_SIZE = 9;
const HASH_PREFIX = "#work/";

const displayHost = (url: string) => {
  try {
    const { hostname, pathname } = new URL(url);
    const host = hostname.replace(/^www\./, "");
    return host === "github.com" ? `github.com${pathname.replace(/\/$/, "")}` : host;
  } catch {
    return url;
  }
};

function Thumb({ project, large = false, priority = false }: { project: Project; large?: boolean; priority?: boolean }) {
  const [loaded, setLoaded] = useState(false);
  const imgRef = useRef<HTMLImageElement>(null);
  useEffect(() => {
    if (imgRef.current?.complete) setLoaded(true);
  }, []);
  if (!project.imageBase) {
    return (
      <div className="pf-thumb pf-thumb--fallback" aria-hidden="true">
        <b>{project.title.trim().charAt(0).toUpperCase()}</b>
      </div>
    );
  }
  const base = project.imageBase;
  return (
    <div className={`pf-thumb${loaded ? " is-loaded" : " skeleton"}`}>
      <img
        ref={imgRef}
        src={`${base}-960.webp`}
        srcSet={`${base}-480.webp 480w, ${base}-960.webp 960w`}
        sizes={large ? "(min-width: 900px) 860px, 100vw" : "(min-width: 1100px) 400px, (min-width: 640px) 45vw, 92vw"}
        width={960}
        height={480}
        alt={`Screenshot of ${project.title}`}
        loading={priority ? "eager" : "lazy"}
        decoding="async"
        onLoad={() => setLoaded(true)}
        onError={() => setLoaded(true)}
      />
    </div>
  );
}

function ProjectModal({ project, onClose }: { project: Project; onClose: () => void }) {
  const ref = useRef<HTMLDivElement>(null);
  useScrollLock(true);
  useDialogFocus(true, ref, onClose);
  return (
    <div className="modal" role="presentation">
      <div className="modal__backdrop" onClick={onClose} />
      <div className="modal__panel pf-modal" ref={ref} role="dialog" aria-modal="true" aria-labelledby="pf-modal-title" tabIndex={-1}>
        <button type="button" className="icon-btn modal__close" onClick={onClose} aria-label="Close project details"><X size={20} aria-hidden="true" /></button>
        <Thumb project={project} large priority />
        <div className="pf-modal__body">
          <span className="chip">{project.category}</span>
          <h3 id="pf-modal-title">{project.title}</h3>
          <p>{project.description}</p>
          {project.tags.length > 0 && (
            <ul className="pf-tags" aria-label="Technologies mentioned">
              {project.tags.map((tag) => <li key={tag}>{tag}</li>)}
            </ul>
          )}
          <div className="pf-modal__actions">
            {project.url ? (
              <a className="btn btn--primary" href={project.url} target="_blank" rel="noopener noreferrer">
                {project.url.includes("github.com") ? "View repository" : "Visit live project"} <ExternalLink size={17} aria-hidden="true" />
              </a>
            ) : (
              <span className="pf-private"><Lock size={16} aria-hidden="true" /> Private project – no public link. Ask us for details under NDA.</span>
            )}
            <a className="btn btn--ghost" href="#contact" onClick={(event) => { event.preventDefault(); onClose(); setTimeout(() => goToSection("contact"), 60); }}>
              Build something similar <ArrowRight size={17} aria-hidden="true" />
            </a>
          </div>
        </div>
      </div>
    </div>
  );
}

export default function Projects() {
  const [active, setActive] = useState<Filter>("All");
  const [limit, setLimit] = useState(PAGE_SIZE);
  const [openSlug, setOpenSlug] = useState<string | null>(() => (location.hash.startsWith(HASH_PREFIX) ? location.hash.slice(HASH_PREFIX.length) : null));
  const pushed = useRef(false);

  const counts = useMemo(() => {
    const map: Record<string, number> = { All: projects.length };
    projects.forEach((project) => { map[project.category] = (map[project.category] ?? 0) + 1; });
    return map;
  }, []);
  const filtered = useMemo(() => (active === "All" ? projects : projects.filter((project) => project.category === active)), [active]);
  const visible = filtered.slice(0, limit);
  const liveCount = projects.filter((project) => project.url).length;
  const current = openSlug ? projects.find((project) => project.slug === openSlug) ?? null : null;

  // Keep the modal in sync with the URL so Back / Forward / direct links work.
  useEffect(() => {
    const sync = () => setOpenSlug(location.hash.startsWith(HASH_PREFIX) ? location.hash.slice(HASH_PREFIX.length) : null);
    window.addEventListener("hashchange", sync);
    window.addEventListener("popstate", sync);
    return () => {
      window.removeEventListener("hashchange", sync);
      window.removeEventListener("popstate", sync);
    };
  }, []);
  const open = (project: Project) => {
    pushed.current = true;
    history.pushState(null, "", `${HASH_PREFIX}${project.slug}`);
    setOpenSlug(project.slug);
  };
  const close = useCallback(() => {
    if (pushed.current) {
      pushed.current = false;
      history.back();
    } else {
      history.replaceState(null, "", "#projects");
      setOpenSlug(null);
    }
  }, []);

  return (
    <section id="projects" className="section section--alt pf" aria-labelledby="pf-title">
      <div className="container">
        <Reveal className="section-head">
          <span className="eyebrow">Selected work</span>
          <h2 id="pf-title">Products and websites we have built</h2>
          <p>Live websites, platforms, mobile apps and open-source work. Open any project for details and a link to the real thing.</p>
        </Reveal>

        <Reveal className="pf-stats" index={1}>
          <div><strong><CountUp to={projects.length} /></strong><span>Projects</span></div>
          <div><strong><CountUp to={liveCount} /></strong><span>Public links</span></div>
          <div><strong><CountUp to={filters.length - 1} /></strong><span>Categories</span></div>
        </Reveal>

        <div className="pf-filters" role="group" aria-label="Filter projects by category">
          {filters.map((filter) => (
            <button key={filter} type="button" aria-pressed={active === filter} onClick={() => { setActive(filter); setLimit(PAGE_SIZE); }}>
              {filter} <small>{counts[filter] ?? 0}</small>
            </button>
          ))}
        </div>

        <div className="pf-grid" key={active}>
          {visible.map((project, index) => (
            <article className="pf-card" key={project.slug} style={{ "--i": index % PAGE_SIZE } as CSSProperties}>
              <div className="pf-card__inner">
                <Thumb project={project} />
                <div className="pf-card__body">
                  <div className="pf-card__meta"><span className="chip">{project.category}</span><span className="pf-host">{project.url ? displayHost(project.url) : "Private project"}</span></div>
                  <h3 className="pf-card__title">
                    <button type="button" className="pf-card__btn" onClick={() => open(project)} aria-haspopup="dialog">{project.title}</button>
                  </h3>
                  <p className="pf-card__desc">{project.description}</p>
                  {project.tags.length > 0 && (
                    <ul className="pf-tags" aria-label="Technologies mentioned">{project.tags.slice(0, 4).map((tag) => <li key={tag}>{tag}</li>)}</ul>
                  )}
                  <span className="pf-card__more" aria-hidden="true">View details <ArrowUpRight size={16} /></span>
                </div>
              </div>
            </article>
          ))}
        </div>

        <div className="pf-more">
          <p role="status">Showing {visible.length} of {filtered.length} projects</p>
          {limit < filtered.length && (
            <button className="btn btn--ghost" type="button" onClick={() => setLimit((value) => value + PAGE_SIZE)}>
              Load more projects
            </button>
          )}
        </div>
      </div>
      {current && <ProjectModal project={current} onClose={close} />}
    </section>
  );
}
