"use client";

import ProjectItem from "@/components/ProjectItem";
import { projects } from "@/data/projects";
import { useFieldFailed } from "./fieldStore";

/**
 * The hero's h1. The particle cloud draws the visible name, so the h1 is visually hidden,
 * unless WebGL failed (or ?nogl): then it is the display name itself.
 */
export function HeroName() {
  const failed = useFieldFailed();
  return (
    <h1 className={failed ? "hero-name is-static" : "hero-name sr-only"}>
      <span>Smyan</span> <span>Sengupta</span>
    </h1>
  );
}

/** No-WebGL project list: the explorer's content as plain DOM entries. */
export function StaticProjects() {
  return (
    <div className="entries">
      {projects.map((p, i) => (
        <ProjectItem
          key={p.title}
          index={i + 1}
          title={p.title}
          description={p.description}
          technologies={p.technologies}
          links={p.links}
          achievement={p.achievement}
        />
      ))}
    </div>
  );
}
