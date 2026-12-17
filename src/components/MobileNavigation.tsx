"use client";

import { useEffect, useState } from "react";
import ThemeToggle from "./ThemeToggle";
import { GITHUB_URL, LINKEDIN_URL, RESUME_URL } from "@/data/links";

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

/** Top bar: section links + external links on desktop, a Menu toggle with a full-width sheet below 768px. */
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
                  <span aria-hidden="true"> ↗</span>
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
            >
              {isOpen ? "Close" : "Menu"}
            </button>
          </div>
        </div>
      </nav>

      <div id="mobile-menu" className={`mobile-menu${isOpen ? " is-open" : ""}`} hidden={!isOpen}>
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
                {link.label} <span aria-hidden="true">↗</span>
              </a>
            ))}
          </div>
        </div>
      </div>
    </>
  );
}
