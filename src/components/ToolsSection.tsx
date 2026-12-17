import Image from "next/image";
import SectionHeading from "@/components/SectionHeading";

interface Tool {
  name: string;
  icon: string;
  tone?: "dark";
}

interface ToolGroup {
  category: string;
  tools: Tool[];
}

const devicon = (path: string) => `https://cdn.jsdelivr.net/gh/devicons/devicon/icons/${path}`;

const toolGroups: ToolGroup[] = [
  {
    category: "Languages",
    tools: [
      { name: "Python", icon: devicon("python/python-original.svg") },
      { name: "Java", icon: devicon("java/java-original.svg") },
      { name: "JavaScript", icon: devicon("javascript/javascript-original.svg") },
      { name: "TypeScript", icon: devicon("typescript/typescript-original.svg") },
      { name: "C", icon: devicon("c/c-original.svg") },
      { name: "R", icon: devicon("r/r-original.svg") },
      { name: "Kotlin", icon: devicon("kotlin/kotlin-original.svg") },
    ],
  },
  {
    category: "Data & ML",
    tools: [
      { name: "PyTorch", icon: devicon("pytorch/pytorch-original.svg") },
      { name: "Scikit-learn", icon: devicon("scikitlearn/scikitlearn-original.svg") },
      { name: "NumPy", icon: devicon("numpy/numpy-original.svg") },
      { name: "Pandas", icon: devicon("pandas/pandas-original.svg"), tone: "dark" },
      { name: "Jupyter", icon: devicon("jupyter/jupyter-original.svg") },
    ],
  },
  {
    category: "Web & mobile",
    tools: [
      { name: "React", icon: devicon("react/react-original.svg") },
      { name: "Next.js", icon: devicon("nextjs/nextjs-original.svg"), tone: "dark" },
      { name: "TailwindCSS", icon: devicon("tailwindcss/tailwindcss-original.svg") },
      { name: "Node.js", icon: devicon("nodejs/nodejs-original.svg") },
      { name: "FastAPI", icon: devicon("fastapi/fastapi-original.svg") },
      { name: "Flutter", icon: devicon("flutter/flutter-original.svg") },
    ],
  },
  {
    category: "Data stores",
    tools: [
      { name: "Postgres", icon: devicon("postgresql/postgresql-original.svg") },
      { name: "Prisma", icon: devicon("prisma/prisma-original.svg"), tone: "dark" },
      { name: "Supabase", icon: devicon("supabase/supabase-original.svg") },
      { name: "MySQL", icon: devicon("mysql/mysql-original.svg"), tone: "dark" },
      { name: "MongoDB", icon: devicon("mongodb/mongodb-original.svg") },
      { name: "Firebase", icon: devicon("firebase/firebase-plain.svg") },
    ],
  },
  {
    category: "Cloud & testing",
    tools: [
      { name: "AWS", icon: devicon("amazonwebservices/amazonwebservices-original.svg"), tone: "dark" },
      { name: "Vercel", icon: devicon("vercel/vercel-original.svg"), tone: "dark" },
      { name: "Playwright", icon: devicon("playwright/playwright-original.svg") },
      { name: "Sentry", icon: devicon("sentry/sentry-original.svg"), tone: "dark" },
    ],
  },
  {
    category: "Workbench",
    tools: [
      { name: "Git", icon: devicon("git/git-original.svg") },
      { name: "GitHub", icon: devicon("github/github-original.svg"), tone: "dark" },
      { name: "VS Code", icon: devicon("vscode/vscode-original.svg") },
    ],
  },
];

export default function ToolsSection() {
  return (
    <section id="tools" className="section solid">
      <div className="wrap">
        <SectionHeading label="Tools" title="What I build with" />
        <div className="tool-groups">
          {toolGroups.map((group) => (
            <div key={group.category} className="tool-group">
              <h3 className="label">{group.category}</h3>
              <ul className="chip-list">
                {group.tools.map((tool) => (
                  <li key={tool.name} className="chip">
                    <Image src={tool.icon} alt="" width={18} height={18} data-tone={tool.tone} unoptimized />
                    {tool.name}
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
