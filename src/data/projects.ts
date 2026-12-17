export type Peak = { x: number; z: number; a: number; g: number };

export type ProjectLink = { label: string; url: string };

export type Project = {
  title: string;
  description: string;
  technologies: string[];
  links: ProjectLink[];
  achievement?: string;
  dates?: string;
  peak: Peak;
};

export const projects: Project[] = [
  {
    title: "Bananasplit",
    description: "Built a multi-tenant workspace app for student clubs (tasks, polls/RSVPs, collaborative notes, budget, org chart) spanning 76 data models and 71 migrations; deployed on Supabase and Vercel. Designed tenant isolation in Postgres with three row-level-security-scoped roles, backed by RLS integration tests in CI, and added real-time collaborative editing, Auth.js sign-in with Google OAuth, and Calendar Sync.",
    technologies: ["Next.js", "TypeScript", "Postgres", "Yjs", "Playwright", "Supabase"],
    links: [
      { label: "Website", url: "https://www.bananasplit.fyi/" },
      { label: "Code available upon request", url: "#contact" }
    ],
    dates: "Aug 2026 – now",
    peak: { x: 0.5, z: -3.7, a: 2.7, g: 1.1 },
  },
  {
    title: "NewsFactChecker",
    description: "Designed a probabilistic NLP fact-checking model on 10K+ statements from the LIAR dataset using a 6-class Bayesian softmax classifier, applying Hamiltonian Monte Carlo with JAX to sample 5,000 posterior weight estimates. Benchmarked posterior-averaged credibility scores against logistic regression baselines using AUC and threshold-optimized F1.",
    technologies: ["Python", "JAX", "NumPy", "Scikit-learn", "SentenceTransformer"],
    links: [
      { label: "Code available upon request", url: "#contact" },
      { label: "Paper", url: "/ClaimCheckerAiReport.pdf" }
    ],
    dates: "Feb – Apr 2025",
    peak: { x: -3.9, z: -2.3, a: 2.3, g: 1.05 },
  },
  {
    title: "Guardrails: Atomic",
    description: "Built a full-stack platform that iteratively generates code from natural language and formally verifies it, winning 1st place at the AI Agent Hackathon. Engineered a YAML-to-Z3 pipeline with automated counterexample generation to surface failing cases and drive regeneration.",
    technologies: ["TypeScript", "Next.js", "Z3 Prover", "MongoDB", "OpenRouter"],
    links: [
      { label: "GitHub", url: "https://github.com/smyansengupta/guardrails-atomic" },
      { label: "Devpost", url: "https://devpost.com/software/ai-llm-chatgpt-blockchain-machine-learning" }
    ],
    achievement: "1st Place - 2025 AI Agent Hackathon",
    dates: "Oct 2025",
    peak: { x: 3.7, z: -2.5, a: 2.6, g: 1.1 },
  },
  {
    title: "OpenLegislation",
    description: "Built a web application that simplifies congressional legislation for general audiences, enabling users to search, read, and understand active bills without legal expertise, winning 1st place at the HackHarvard 2024 on the Open Data Track. Implemented semantic search using OpenAI embeddings to surface relevant bills from natural language queries, and integrated GPT-based summarization to translate legal language into plain English.",
    technologies: ["React", "TailwindCSS", "OpenAI API"],
    links: [
      { label: "GitHub", url: "https://github.com/ryankamiri/OpenLegislation" },
      { label: "Devpost", url: "https://devpost.com/software/openlegislation" }
    ],
    achievement: "1st Place - HackHarvard 2024 Open Data Track",
    peak: { x: -4.2, z: 1.4, a: 1.9, g: 1.0 },
  },
  {
    title: "HealthSync",
    description: "Developed a mobile application that analyzes user health data and health-related journal entries to provide users with AI-powered health analysis and recommendations.",
    technologies: ["Flutter", "Python", "MongoDB Atlas", "Gemini API"],
    links: [
      { label: "GitHub", url: "https://github.com/KooshaPari/hoohacks" },
      { label: "Devpost", url: "https://devpost.com/software/healthsync-vrdtb3" }
    ],
    peak: { x: -1.1, z: 3.3, a: 1.7, g: 1.0 },
  },
  {
    title: "Second Sight",
    description: "Developed an AI-powered journaling application where users can log their mood for the day, create journal entries, and view entries over time. Leveraged Gemini AI to analyze entries and mood trends to assist users in understanding themselves better.",
    technologies: ["Flutter", "Kotlin", "Gemini API"],
    links: [
      { label: "GitHub", url: "https://github.com/SecondSightapp/mobile" },
      { label: "Demo", url: "https://www.youtube.com/watch?v=C807C74Hv2k" }
    ],
    peak: { x: 3.9, z: 2.6, a: 1.5, g: 0.95 },
  },
  {
    title: "Hoo Wants A Degree",
    description: "Developed a degree planner web application to aid University of Virginia School of Engineering students in creating AI-generated four-year degree plans.",
    technologies: ["React", "Perplexity AI API"],
    links: [
      { label: "GitHub", url: "https://github.com/shawnmalik1/HooWantsADegree" },
      { label: "Devpost", url: "https://devpost.com/software/hoo-wants-a-degree" }
    ],
    peak: { x: 1.6, z: 0.4, a: 1.4, g: 0.95 },
  },
  {
    title: "Stocks Simulator",
    description: "Developed a full-stack Java application using MVC architecture for users to create, update, and maintain stock portfolios. Incorporated algorithms to calculate stock gain/loss, moving averages, and portfolio rebalancing with real-time data for 1000+ stocks.",
    technologies: ["Java", "RESTful APIs", "MVC Architecture", "Swing", "Alpha Vantage API"],
    links: [
      { label: "Code available upon request", url: "#contact" }
    ],
    peak: { x: -1.0, z: -0.6, a: 1.3, g: 0.9 },
  },
];
