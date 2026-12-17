import type { MouseEventHandler } from "react";

export default function Brand({ onClick }: { onClick?: MouseEventHandler<HTMLAnchorElement> }) {
  return (
    <a className="brand" href="#home" onClick={onClick}>
      <span className="brand__mark" aria-hidden="true">W</span>
      <span className="brand__text">
        <strong>Webtrivo</strong>{" "}
        <small>Technologies</small>
      </span>
    </a>
  );
}
