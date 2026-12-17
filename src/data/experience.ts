export type Role = {
  title: string;
  company: string;
  location: string;
  duration: string;
  responsibilities: string[];
};

export const experience: Role[] = [
  {
    title: "Software Engineer Co-op",
    company: "FuzionX",
    location: "Boston, MA",
    duration: "July 2026 - Present",
    responsibilities: [
      "Architected and lead a real-time streaming pipeline (Python/FastAPI, streaming speech-to-text, LLMs on AWS) for an AI-powered ICU clinical documentation platform, targeting an 85% cut in clinician wait after recording via live transcription and incremental fact extraction",
      "Designed a staged, HIPAA-compliant rollout gated on blinded quality evals, so each stage ships against measured quality",
      "Built the team's CI/CD pipeline and device-testing foundation while leading the web-to-iOS app conversion",
      "Introduced the backend's first mutation-testing setup to measure test-suite effectiveness and raise code quality",
      "Turned two ambiguous problem spaces into decision-ready epics: tabled VAD to avoid premature investment; scoped live note generation into 11 gated stories"
    ],
  },
  {
    title: "Machine Learning Engineer Co-op",
    company: "Pfizer",
    location: "Andover, MA",
    duration: "July - December 2025",
    responsibilities: [
      "Developed and automated a data-cleaning and predictive-modeling pipeline (XGBoost, Random Forest, SVR) across 9+ time-series lab datasets (1,000+ datapoints each) for an $11 billion polysaccharide analysis project",
      "Applied SHAP explainability and EconML causal inference to identify the highest-impact factors across datasets, ensuring model interpretability and consistency",
      "Engineered a spaCy NLP chat assistant with a custom NER pipeline for 5 manufacturing processes",
      "Implemented MLflow experiment tracking and DVC for reproducible workflows; presented the proof-of-concept to modeling teams across 4 sites"
    ],
  },
  {
    title: "Director of Technology",
    company: "Northeastern Claude Builder Club",
    location: "Boston, MA",
    duration: "August 2025 - Present",
    responsibilities: [
      "Lead organizer of HACK1984, a 24-hour hackathon that drew 250+ applications for 100 spots and $40K+ in sponsorships ($18K+ cash), coordinating 11 workshops, 9 judges, and 15 student organizations across 3 universities",
      "Ran demos and workshops with Claude Student Ambassadors to drive adoption of AI development tools on campus"
    ],
  },
  {
    title: "Vice Chair",
    company: "Northeastern Association for Computing Machinery",
    location: "Boston, MA",
    duration: "September 2024 - Present",
    responsibilities: [
      "Grew the software branch 200% and secured 3 clients, facilitating communication between clients and student engineers",
      "Directed two 24-hour hackathons (40+ attendees), coordinating budgeting, sponsorships, and judging across 6+ student organizations and 3 local startups"
    ],
  },
  {
    title: "Co-Founder and Vice President",
    company: "MedCS Lab",
    location: "Boston, MA",
    duration: "May 2025 - Present",
    responsibilities: [
      "MedCS Lab is Northeastern's first student-run interdisciplinary lab at the intersection of computer science, data science, and the life sciences. As undergraduates, we noticed that it's often difficult to find research opportunities. Our mission is to conduct transformative research at this intersection, while making opportunities more accessible to all undergraduate students. Currently operating under the Undergraduate Research Club with two projects soon to launch."
    ],
  },
  {
    title: "Teaching Assistant – Foundations of Data Science",
    company: "Khoury College of Computer Sciences",
    location: "Boston, MA",
    duration: "September 2024 - April 2025",
    responsibilities: [
      "Facilitated 6+ office hours per week, directed project meetings, and proctored labs/exams to assist students with assignments and aid them in understanding data analysis, linear algebra, statistics, and machine learning concepts",
      "Graded 90+ assignments per week, providing useful feedback"
    ],
  },
];
