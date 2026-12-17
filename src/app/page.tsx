import Image from "next/image";
import ExperienceItem from "@/components/ExperienceItem";
import ToolsSection from "@/components/ToolsSection";
import BackToTopButton from "@/components/BackToTopButton";
import ContactForm from "@/components/ContactForm";
import MobileNavigation from "@/components/MobileNavigation";
import SectionHeading from "@/components/SectionHeading";
import FieldBackground from "@/components/field/FieldCanvasLazy";
import FieldScroll from "@/components/field/FieldScroll";
import ProjectExplorer from "@/components/field/ProjectExplorer";
import { HeroName } from "@/components/field/StaticFallback";
import { experience, leadership } from "@/data/experience";
import { GITHUB_URL, LINKEDIN_URL, RESUME_URL } from "@/data/links";

export default function Home() {
  const year = new Date().getFullYear();

  return (
    <div className="page">
      <FieldBackground />
      <FieldScroll />
      <MobileNavigation />

      <main>
        {/* Hero: the particle cloud draws the name; the DOM carries the h1 and the lower third. */}
        <header className="hero">
          <HeroName />
          <div className="hero-foot wrap">
            <div className="hero-text">
              <p className="label hero-meta">Boston, MA · Available May 2027</p>
              <p className="hero-lede">
                <strong>Full stack developer</strong>, <strong>AI engineer</strong>, and 4th year Computer Science
                student at Northeastern University. Currently a software engineer co-op at FuzionX, building
                real-time AI for ICU clinical documentation.
              </p>
              <p className="label hero-keywords">
                machine learning · LLM systems · Bayesian inference · full-stack · formal verification
              </p>
            </div>
            <div className="hero-ctas">
              <a href="#projects" className="btn btn-solid">
                Projects <span aria-hidden="true">↓</span>
              </a>
              <a href={RESUME_URL} target="_blank" rel="noopener noreferrer" className="btn">
                Resume <span aria-hidden="true">↗</span>
              </a>
              <a href={LINKEDIN_URL} target="_blank" rel="noopener noreferrer" className="btn">
                LinkedIn <span aria-hidden="true">↗</span>
              </a>
            </div>
          </div>
        </header>

        {/* The fall: About sits on the left; the right side stays open for the falling particles. */}
        <section id="fall" className="fall">
          <div id="about" className="wrap fall-inner">
            <div className="panel about">
              <div className="about-head">
                <Image src="/pfp.jpeg" alt="Portrait of Smyan Sengupta" width={160} height={160} className="about-portrait" />
                <SectionHeading label="About" title="Hi, I'm Smyan." />
              </div>
              <div className="prose">
                <p>
                  I&apos;m a 4th year Computer Science student at{" "}
                  <a href="https://www.northeastern.edu/" target="_blank" rel="noopener noreferrer">
                    Northeastern University
                  </a>
                  . I&apos;m highly driven by the applications of AI and ML to make a real-world impact, and I&apos;m
                  passionate about using software and AI solutions to help early-stage startups grow.
                </p>
                <p>
                  I have comprehensive experience with Python, including NumPy, Pandas, Scikit-learn, XGBoost, Keras,
                  and PyTorch. I have also worked extensively with Java, React/Next.js, Flutter, and SQL. I&apos;m
                  currently exploring areas of ML including deep learning and Bayesian models. Check out some of my{" "}
                  <a href="#projects">projects</a> below!
                </p>
                <p>
                  In my free time, I enjoy traveling, plane spotting, hitting the gym, and going for bike rides. Feel
                  free to <a href="#contact">reach out</a> if you&apos;d like to connect or collaborate!
                </p>
              </div>
              <dl className="facts">
                <div>
                  <dt className="label">Based in</dt>
                  <dd>Boston, MA</dd>
                </div>
                <div>
                  <dt className="label">Exploring</dt>
                  <dd>Deep learning &amp; Bayesian models</dd>
                </div>
                <div>
                  <dt className="label">Off the clock</dt>
                  <dd>Travel, plane spotting, the gym &amp; long bike rides</dd>
                </div>
              </dl>
            </div>
          </div>
        </section>

        <ProjectExplorer />

        <section id="experience" className="section solid">
          <div className="wrap">
            <SectionHeading label="Experience" title="Where I've worked" />
            <div className="roles">
              {experience.map((role) => (
                <ExperienceItem key={`${role.company}-${role.title}`} {...role} />
              ))}
            </div>
          </div>
        </section>

        <section id="leadership" className="section solid">
          <div className="wrap">
            <SectionHeading label="Leadership" title="Where I've led" />
            <div className="roles">
              {leadership.map((role) => (
                <ExperienceItem key={`${role.company}-${role.title}`} {...role} />
              ))}
            </div>
          </div>
        </section>

        <ToolsSection />

        <section id="contact" className="section solid">
          <div className="wrap contact">
            <div>
              <SectionHeading label="Contact" title="Get in touch" />
              <p className="contact-intro">Feel free to reach out if you&apos;d like to connect or collaborate!</p>
            </div>
            <ContactForm />
          </div>
        </section>
      </main>

      <footer className="footer">
        <div className="wrap footer-inner">
          <p className="footer-name">Smyan Sengupta</p>
          <nav className="footer-links" aria-label="Elsewhere">
            <a href={RESUME_URL} target="_blank" rel="noopener noreferrer">
              Resume ↗
            </a>
            <a href={GITHUB_URL} target="_blank" rel="noopener noreferrer">
              GitHub ↗
            </a>
            <a href={LINKEDIN_URL} target="_blank" rel="noopener noreferrer">
              LinkedIn ↗
            </a>
          </nav>
          <p className="footer-copy label">© {year} Smyan Sengupta</p>
        </div>
      </footer>
      <BackToTopButton />
    </div>
  );
}
