"use client";

import { useEffect, useState } from "react";
import { glideTo } from "@/lib/scrollTo";

export default function BackToTopButton() {
  const [isVisible, setIsVisible] = useState(false);

  useEffect(() => {
    const onScroll = () => {
      const y = window.scrollY || document.documentElement.scrollTop;
      setIsVisible(y > 300);
    };

    window.addEventListener("scroll", onScroll, { passive: true });
    onScroll();
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  const handleClick = () => glideTo(null);

  return (
    <button
      type="button"
      onClick={handleClick}
      aria-label="Back to top"
      className={`corner-btn ${isVisible ? "is-visible" : ""}`}
    >
      <span className="corner-arrow" aria-hidden="true">↑</span>
    </button>
  );
}


