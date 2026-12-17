"use client";

import { useEffect, useState } from "react";
import ThemeToggle from "./ThemeToggle";
import { GITHUB_URL, LINKEDIN_URL, RESUME_URL } from "@/data/links";
import Arrow from "@/components/Arrow";
import SMark from "@/components/SMark";

const sections = [
  { href: "#about", label: "About" },
  { href: "#projects", label: "Projects" },
  { href: "#experience", label: "Experience" },
  { href: "#leadership", label: "Leadership" },
  { href: "#tools", label: "Tools" },
  { href: "#contact", label: "Contact" },
];

const externalLinks = [
  { href: RESUME_URL, label: "Resume" },
  { href: GITHUB_URL, label: "GitHub" },
  { href: LINKEDIN_URL, label: "LinkedIn" },
];

/** Top bar: section links + external links on wide screens, a kebab menu toggle with a full-width sheet below 1080px. */
export default function MobileNavigation() {
  const [isOpen, setIsOpen] = useState(false);
  const closeMenu = () => setIsOpen(false);

  useEffect(() => {
    document.body.style.overflow = isOpen ? "hidden" : "";
    return () => {
      document.body.style.overflow = "";
    };
  }, [isOpen]);

  useEffect(() => {
    if (!isOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setIsOpen(false);
    };
    addEventListener("keydown", onKey);
    return () => removeEventListener("keydown", onKey);
  }, [isOpen]);

  return (
    <>
      <nav className="topbar" aria-label="Main">
        <div className="wrap topbar-inner">
          <a href="#" className="brand" onClick={closeMenu}>
            <SMark className="brand-mark" />
            Smyan Sengupta
          </a>

          <div className="topbar-actions">
            <div className="nav-links">
              {sections.map((section) => (
                <a key={section.href} href={section.href} className="nav-link">
                  {section.label}
                </a>
              ))}
              <span className="nav-sep" aria-hidden="true" />
              {externalLinks.map((link) => (
                <a key={link.href} href={link.href} className="nav-link" target="_blank" rel="noopener noreferrer">
                  {link.label}
                  {" "}
                  <Arrow />
                </a>
              ))}
            </div>

            <ThemeToggle />

            <button
              type="button"
              onClick={() => setIsOpen((o) => !o)}
              className="menu-btn"
              aria-expanded={isOpen}
              aria-controls="mobile-menu"
              aria-label={isOpen ? "Close menu" : "Open menu"}
            >
              {/* Kebab that morphs into an X via a plus: the top and bottom dots become the ends of a vertical
                  stroke that fills in between them, the middle dot splits and stretches into a horizontal stroke,
                  and the whole cross turns 45deg. Symmetric at every frame; all CSS transitions keyed off
                  aria-expanded, so a quick re-tap retargets mid-morph. Every piece scales about an explicit
                  view-box point (no fill-box, no mask), which Safari and Chromium agree on; the colour is opaque,
                  so overlapping pieces don't darken. The 26-unit viewBox leaves a margin so nothing clips. */}
              <svg viewBox="-1 -1 26 26" aria-hidden="true">
                <g className="menu-icon" fill="currentColor">
                  <rect className="menu-icon-span-v" x="10.2" y="5" width="3.6" height="14" />
                  <rect className="menu-icon-span-h" x="5" y="10.2" width="14" height="3.6" />
                  <circle className="menu-icon-cap menu-icon-cap-t" cx="12" cy="5" r="1.8" />
                  <circle className="menu-icon-cap menu-icon-cap-b" cx="12" cy="19" r="1.8" />
                  <circle className="menu-icon-cap menu-icon-cap-l" cx="12" cy="12" r="1.8" />
                  <circle className="menu-icon-cap menu-icon-cap-r" cx="12" cy="12" r="1.8" />
                </g>
              </svg>
            </button>
          </div>
        </div>
      </nav>

      {/* Always mounted so the sheet can animate both ways; `inert` takes it out of focus and the a11y tree while
          closed, and the CSS hides it once the closing transition ends. */}
      <div id="mobile-menu" className={`mobile-menu${isOpen ? " is-open" : ""}`} inert={!isOpen}>
        <div className="wrap">
          <ul className="mobile-menu-sections">
            {sections.map((section) => (
              <li key={section.href}>
                <a href={section.href} onClick={closeMenu}>
                  {section.label}
                </a>
              </li>
            ))}
          </ul>
          <div className="mobile-menu-external">
            {externalLinks.map((link) => (
              <a key={link.href} href={link.href} target="_blank" rel="noopener noreferrer">
                {link.label} <Arrow />
              </a>
            ))}
          </div>
        </div>
      </div>
    </>
  );
}
