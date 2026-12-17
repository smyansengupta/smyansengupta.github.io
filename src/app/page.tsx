import Image from "next/image";
import ExperienceItem from "@/components/ExperienceItem";
import ProjectItem from "@/components/ProjectItem";
import ToolsSection from "@/components/ToolsSection";
import BackToTopButton from "@/components/BackToTopButton";
import ScrollDownButton from "@/components/ScrollDownButton";
import ContactForm from "@/components/ContactForm";
import MobileNavigation from "@/components/MobileNavigation";
import FieldBackground from "@/components/field/FieldCanvasLazy";
import FieldScroll from "@/components/field/FieldScroll";
import SectionHeading from "@/components/SectionHeading";
import PosteriorFigure from "@/components/PosteriorFigure";
import { projects } from "@/data/projects";
import { experience } from "@/data/experience";

const delay = (seconds: number) => ({ "--d": `${seconds}s` }) as React.CSSProperties;

export default function Home() {
  const year = new Date().getFullYear();

  return (
    <div className="page">
      <FieldBackground />
      <FieldScroll />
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

        <section id="fall" style={{ minHeight: "150vh" }}>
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
