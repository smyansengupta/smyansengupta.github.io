import { describe, expect, it } from "vitest";
import { projects } from "@/data/projects";
import { experience, leadership } from "@/data/experience";

describe("projects", () => {
  it("has 8 entries, Bananasplit first", () => {
    expect(projects).toHaveLength(8);
    expect(projects[0].title).toBe("Bananasplit");
  });

  it("every peak lies within radius 5.2 of the origin", () => {
    for (const p of projects) {
      expect(Math.hypot(p.peak.x, p.peak.z)).toBeLessThanOrEqual(5.2);
    }
  });

  it("peaks are at least 2.0 apart in xz", () => {
    for (let i = 0; i < projects.length; i++) {
      for (let j = i + 1; j < projects.length; j++) {
        const a = projects[i].peak;
        const b = projects[j].peak;
        expect(Math.hypot(a.x - b.x, a.z - b.z)).toBeGreaterThanOrEqual(2.0);
      }
    }
  });

  it("peak heights a are in [1.2, 3.0]", () => {
    for (const p of projects) {
      expect(p.peak.a).toBeGreaterThanOrEqual(1.2);
      expect(p.peak.a).toBeLessThanOrEqual(3.0);
    }
  });
});

describe("experience", () => {
  it("companies are in the expected order", () => {
    expect(experience.map((r) => r.company)).toEqual([
      "FuzionX",
      "Pfizer",
      "Khoury College of Computer Sciences",
    ]);
  });

  it("leadership roles are in the expected order", () => {
    expect(leadership.map((r) => r.company)).toEqual([
      "Northeastern Claude Builder Club",
      "Northeastern Association for Computing Machinery",
    ]);
  });

  it("no entry has empty responsibilities", () => {
    for (const r of [...experience, ...leadership]) expect(r.responsibilities.length).toBeGreaterThan(0);
  });
});
