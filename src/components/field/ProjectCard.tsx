"use client";

import type { Ref } from "react";
import type { Project, ProjectLink as Link } from "@/data/projects";
import Arrow from "@/components/Arrow";

type Props = {
  project: Project;
  index: number;
  total: number;
  titleRef: Ref<HTMLHeadingElement>;
  onPrev: () => void;
  onNext: () => void;
  onClose: () => void;
};

/** In-page (#) links scroll normally; anything else opens in a new tab. */
export function ProjectLink({ link, arrow = false, tabIndex }: { link: Link; arrow?: boolean; tabIndex?: number }) {
  if (link.url.startsWith("#")) return <a href={link.url} tabIndex={tabIndex}>{link.label}</a>;
  return (
    <a href={link.url} target="_blank" rel="noopener noreferrer" tabIndex={tabIndex}>
      {link.label}
      {arrow && (
        <>
          {" "}
          <Arrow />
        </>
      )}
    </a>
  );
}

export const CARD_TITLE_ID = "project-card-title";

/** Non-modal dialog for the focused project (Task 6). Hash links scroll in-page; the rest open in a new tab. */
export default function ProjectCard({ project, index, total, titleRef, onPrev, onNext, onClose }: Props) {
  const { title, dates, achievement, description, technologies, links } = project;
  return (
    <div
      className="explorer-card"
      role="dialog"
      aria-modal="false"
      aria-labelledby={CARD_TITLE_ID}
      // Keep drags on the card from orbiting the terrain (FieldCanvas listens on window).
      onPointerDown={(e) => e.stopPropagation()}
    >
      <div className="explorer-card-meta">
        <span>
          {String(index + 1).padStart(2, "0")} / {String(total).padStart(2, "0")}
        </span>
        {dates && <span className="explorer-card-dates">{dates}</span>}
        <button type="button" className="explorer-card-close" onClick={onClose} aria-label="Close project">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" aria-hidden="true" focusable="false">
            <path d="M6 6l12 12M18 6 6 18" />
          </svg>
        </button>
      </div>
      <h3 id={CARD_TITLE_ID} ref={titleRef} tabIndex={-1} className="explorer-card-title">
        {title}
      </h3>
      {achievement && <p className="explorer-card-award">{achievement}</p>}
      <p className="explorer-card-desc">{description}</p>
      <ul className="explorer-card-tech" aria-label="Technologies">
        {technologies.map((t) => (
          <li key={t}>{t}</li>
        ))}
      </ul>
      {links.length > 0 && (
        <ul className="explorer-card-links">
          {links.map((l) => (
            <li key={l.label}>
              <ProjectLink link={l} arrow />
            </li>
          ))}
        </ul>
      )}
      <div className="explorer-card-nav">
        <button type="button" onClick={onPrev} aria-label="Previous project">
          ← prev
        </button>
        <button type="button" onClick={onNext} aria-label="Next project">
          next →
        </button>
      </div>
    </div>
  );
}
