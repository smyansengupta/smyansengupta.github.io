import Image from "next/image";
import ExperienceItem from "@/components/ExperienceItem";
import ProjectItem from "@/components/ProjectItem";
import ToolsSection from "@/components/ToolsSection";
import BackToTopButton from "@/components/BackToTopButton";
import ScrollDownButton from "@/components/ScrollDownButton";
import ContactForm from "@/components/ContactForm";
import MobileNavigation from "@/components/MobileNavigation";
import SectionHeading from "@/components/SectionHeading";
import PosteriorFigure from "@/components/PosteriorFigure";

const projects = [
  {
    title: "Bananasplit",
    description: "Built a multi-tenant workspace app for student clubs (tasks, polls/RSVPs, collaborative notes, budget, org chart) spanning 76 data models and 71 migrations; deployed on Supabase and Vercel. Designed tenant isolation in Postgres with three row-level-security-scoped roles, backed by RLS integration tests in CI, and added real-time collaborative editing, Auth.js sign-in with Google OAuth, and Calendar Sync.",
    technologies: ["Next.js", "TypeScript", "Postgres", "Yjs", "Playwright", "Supabase"],
    links: [
      { label: "Code available upon request", url: "#contact" }
    ],
  },
  {
    title: "NewsFactChecker",
    description: "Designed a probabilistic NLP fact-checking model on 10K+ statements from the LIAR dataset using a 6-class Bayesian softmax classifier, applying Hamiltonian Monte Carlo with JAX to sample 5,000 posterior weight estimates. Benchmarked posterior-averaged credibility scores against logistic regression baselines using AUC and threshold-optimized F1.",
    technologies: ["Python", "JAX", "NumPy", "Scikit-learn", "SentenceTransformer"],
    links: [
      { label: "Code available upon request", url: "#contact" },
      { label: "Paper", url: "/ClaimCheckerAiReport.pdf" }
    ],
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
  },
  {
    title: "HealthSync",
    description: "Developed a mobile application that analyzes user health data and health-related journal entries to provide users with AI-powered health analysis and recommendations.",
    technologies: ["Flutter", "Python", "MongoDB Atlas", "Gemini API"],
    links: [
      { label: "GitHub", url: "https://github.com/KooshaPari/hoohacks" },
      { label: "Devpost", url: "https://devpost.com/software/healthsync-vrdtb3" }
    ],
  },
  {
    title: "Second Sight",
    description: "Developed an AI-powered journaling application where users can log their mood for the day, create journal entries, and view entries over time. Leveraged Gemini AI to analyze entries and mood trends to assist users in understanding themselves better.",
    technologies: ["Flutter", "Kotlin", "Gemini API"],
    links: [
      { label: "GitHub", url: "https://github.com/SecondSightapp/mobile" },
      { label: "Demo", url: "https://www.youtube.com/watch?v=C807C74Hv2k" }
    ],
  },
  {
    title: "Hoo Wants A Degree",
    description: "Developed a degree planner web application to aid University of Virginia School of Engineering students in creating AI-generated four-year degree plans.",
    technologies: ["React", "Perplexity AI API"],
    links: [
      { label: "GitHub", url: "https://github.com/shawnmalik1/HooWantsADegree" },
      { label: "Devpost", url: "https://devpost.com/software/hoo-wants-a-degree" }
    ],
  },
  {
    title: "Stocks Simulator",
    description: "Developed a full-stack Java application using MVC architecture for users to create, update, and maintain stock portfolios. Incorporated algorithms to calculate stock gain/loss, moving averages, and portfolio rebalancing with real-time data for 1000+ stocks.",
    technologies: ["Java", "RESTful APIs", "MVC Architecture", "Swing", "Alpha Vantage API"],
    links: [
      { label: "Code available upon request", url: "#contact" }
    ],
  },
];

const experience = [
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

const delay = (seconds: number) => ({ "--d": `${seconds}s` }) as React.CSSProperties;

export default function Home() {
  const year = new Date().getFullYear();

  return (
    <div className="page">
      <MobileNavigation />

      <main className="wrap">
        <header className="hero">
          <div className="hero-meta">
            <span>Working Paper Nº 04</span>
            <span>Northeastern University</span>
            <span className="hide-sm">Boston, MA</span>
            <span>Available May 2027</span>
            <span>Rev. {year}</span>
          </div>

          <h1 className="hero-name" aria-label="Smyan Sengupta">
            <span className="line first" aria-hidden="true">
              {"Smyan".split("").map((char, i) => (
                <span key={i} className="ch" style={{ "--i": i } as React.CSSProperties}>
                  {char}
                </span>
              ))}
            </span>
            <span className="line last" aria-hidden="true">
              Sengupta<span className="name-dot">.</span>
            </span>
          </h1>

          <div className="hero-grid">
            <p className="kicker hero-kicker load-in" style={delay(0.85)}>
              Abstract
            </p>
            <div className="abstract">
              <p className="lede load-in" style={delay(0.9)}>
                <strong>Full stack developer</strong>, <strong>AI engineer</strong>, and 4th year Computer Science
                student at Northeastern University. Currently a software engineer co-op at FuzionX, building real-time AI for ICU clinical documentation.
              </p>
              <p className="keywords load-in" style={delay(1.05)}>
                <span>Keywords</span> machine learning · LLM systems · Bayesian inference · full-stack · formal verification
              </p>
              <div className="cta-row load-in" style={delay(1.15)}>
                <a href="#projects" className="btn btn-solid">
                  Read the projects <span className="arrow">↓</span>
                </a>
                <a
                  href="/Smyan_Sengupta_Resume_2026.pdf"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="btn btn-ghost"
                >
                  Resume (PDF) <span className="arrow">↗</span>
                </a>
              </div>
            </div>
            <figure className="portrait">
              <div className="portrait-frame">
                <Image
                  src="/pfp.jpeg"
                  alt="Smyan Sengupta"
                  width={320}
                  height={320}
                  priority
                />
              </div>
              <figcaption>
                <span className="fig-tag">Fig. 1</span> The author, Boston, MA.
              </figcaption>
            </figure>
          </div>

          <PosteriorFigure />
        </header>

        <section id="about" className="section">
          <SectionHeading number="01" title="About" emphasis="the author" />
          <div className="about-grid">
            <div className="prose">
              <p className="dropcap">
                I&apos;m a 4th year Computer Science student at{" "}
                <a
                  href="https://www.northeastern.edu/"
                  className="ink-link"
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  Northeastern University
                </a>
                . I&apos;m highly driven by the applications of AI and ML to make a real-world impact, and I&apos;m passionate about using software and AI solutions to help early-stage startups grow.
              </p>
              <p>
                I have comprehensive experience with Python, including NumPy, Pandas, Scikit-learn, XGBoost, Keras, and PyTorch. I have also worked extensively with Java, React/Next.js, Flutter, and SQL. I&apos;m currently exploring areas of ML including deep learning and Bayesian models. Check out some of my <a href="#projects" className="ink-link">projects</a> below!
              </p>
              <p>
                In my free time, I enjoy traveling, plane spotting, hitting the gym, and going for bike rides. Feel free to <a href="#contact" className="ink-link">reach out</a> if you&apos;d like to connect or collaborate!
              </p>
            </div>
            <aside className="sidenote reveal" aria-label="At a glance">
              <dl>
                <div>
                  <dt>Based in</dt>
                  <dd>Boston, MA</dd>
                </div>
                <div>
                  <dt>Exploring</dt>
                  <dd>Deep learning &amp; Bayesian models</dd>
                </div>
                <div>
                  <dt>Off the clock</dt>
                  <dd>Travel, plane spotting, the gym &amp; long bike rides</dd>
                </div>
              </dl>
            </aside>
          </div>
        </section>

        <section id="projects" className="section">
          <SectionHeading
            number="02"
            title="Selected"
            emphasis="work"
            aside={`${String(projects.length).padStart(2, "0")} entries`}
          />
          <div className="entries">
            {projects.map((project, index) => (
              <ProjectItem key={project.title} index={index + 1} {...project} />
            ))}
          </div>
        </section>

        <section id="experience" className="section">
          <SectionHeading number="03" title="Experience" emphasis="so far" />
          <div className="roles">
            {experience.map((role) => (
              <ExperienceItem key={`${role.company}-${role.title}`} {...role} />
            ))}
          </div>
        </section>

        <ToolsSection />

        <section id="contact" className="section">
          <SectionHeading number="05" title="Get in" emphasis="touch" />
          <div className="section-body">
            <div className="col-main">
              <p className="contact-intro">
                Feel free to reach out if you&apos;d like to connect or collaborate!
              </p>
              <ContactForm />
            </div>
          </div>
        </section>
      </main>

      <footer className="colophon">
        <div className="wrap">
          <p className="fin">
            Thanks for reading<span className="qed" aria-hidden="true">∎</span>
          </p>
          <div className="colophon-grid">
            <div>
              <span className="colophon-label">Colophon</span>
              Set in Fraunces &amp; IBM Plex Mono. Built with Next.js.
            </div>
            <nav className="colophon-links" aria-label="Elsewhere">
              <a href="/Smyan_Sengupta_Resume_2026.pdf" target="_blank" rel="noopener noreferrer">
                Resume ↗
              </a>
              <a href="https://github.com/smyansengupta" target="_blank" rel="noopener noreferrer">
                GitHub ↗
              </a>
              <a href="https://www.linkedin.com/in/smyan-sengupta" target="_blank" rel="noopener noreferrer">
                LinkedIn ↗
              </a>
            </nav>
            <p className="colophon-copy">
              © {year} Smyan Sengupta. All rights reserved.
            </p>
          </div>
        </div>
      </footer>
      <BackToTopButton />
      <ScrollDownButton />
    </div>
  );
}
