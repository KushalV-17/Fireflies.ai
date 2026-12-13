"use client";

import Link from "next/link";
import { useState } from "react";
import {
  ArrowRight,
  Check,
  ChevronDown,
  FileText,
  ListChecks,
  Menu,
  MessageSquare,
  Mic,
  Play,
  Search,
  Sparkles,
  X,
} from "lucide-react";
import Brand from "./Brand";
import LandingNavigation from "./LandingNavigation";
import FredAnimation from "./FredAnimation";

const capabilities = [
  {
    icon: Mic,
    title: "Every word, captured.",
    description:
      "Explore speaker-labeled transcripts with timestamps. Jump straight to the moment that matters.",
  },
  {
    icon: FileText,
    title: "The big picture. Instantly.",
    description:
      "Keep the overview, key topics, and meeting chapters together in one clear notebook.",
  },
  {
    icon: ListChecks,
    title: "Next steps, sorted.",
    description:
      "Turn a conversation into action. Assign, edit, and complete tasks without losing the context.",
  },
];

function Fred({ small = false }: { small?: boolean }) {
  return (
    <span className={`fred ${small ? "fred-small" : ""}`} aria-hidden="true">
      <span className="fred-antenna" />
      <span className="fred-body">
        <span className="fred-face">
          <i />
          <i />
          <b />
        </span>
      </span>
      <span className="fred-hand" />
    </span>
  );
}

export default function Landing() {
  const [menu, setMenu] = useState(false);
  const [footerNotice, setFooterNotice] = useState("");

  return (
    <div className="landing">
      <div className="reference-sky" aria-hidden="true">
        {Array.from({ length: 65 }, (_, i) => (
          <i
            key={i}
            style={{
              left: ((i * 37) % 100) + "%",
              top: ((i * 19) % 100) + "%",
              animationDelay: -(i % 8) + "s",
            }}
          />
        ))}
      </div>
      <header className="landing-nav">
        <Brand />
        <LandingNavigation
          mobileOpen={menu}
          closeMobile={() => setMenu(false)}
        />
        <div className="landing-nav-actions">
          <Link href="/meetings" className="login-link">
            Open workspace
          </Link>
          <a href="#workspace-preview" className="reference-demo">
            Request Demo
          </a>
          <Link href="/meetings" className="glow-button nav-cta">
            Get started <ArrowRight size={15} />
          </Link>
          <button
            className="landing-menu"
            aria-expanded={menu}
            aria-label="Toggle menu"
            onClick={() => setMenu(!menu)}
          >
            {menu ? <X /> : <Menu />}
          </button>
        </div>
      </header>
      <section className="landing-hero" id="product">
        <h1>
          <span className="meet-fred">
            Meet Fred <FredAnimation small />
          </span>
          <span>
            Your AI Teammate For <span className="gradient-word">Meetings</span>
          </span>
        </h1>
        <div className="hero-actions">
          <Link href="/meetings" className="glow-button">
            Get started for free <ArrowRight size={19} />
          </Link>
          <a href="#workspace-preview" className="glass-button">
            Request Demo
          </a>
        </div>
        <div className="reference-animation">
          <FredAnimation />
        </div>
        <div className="product-frame" id="workspace-preview">
          <div className="preview-chrome">
            <div>
              <i />
              <i />
              <i />
            </div>
            <span>YOUR MEETING WORKSPACE</span>
            <span className="preview-live">
              <span /> All caught up
            </span>
          </div>
          <div className="product-preview">
            <aside>
              <Brand href="/meetings" />
              <div className="preview-workspace">
                K{" "}
                <span>
                  My workspace <ChevronDown size={11} />
                </span>
              </div>
              <span className="preview-nav active">
                <FileText size={14} /> My meetings
              </span>
              <span className="preview-nav">
                <Search size={14} /> Search
              </span>
              <span className="preview-nav">
                <ListChecks size={14} /> Action items
              </span>
              <div className="preview-fred">
                <Fred />
                <span>
                  A little more clarity.
                  <br />A lot less busywork.
                </span>
              </div>
            </aside>
            <div className="preview-content">
              <div className="preview-breadcrumb">
                My meetings <span>/</span> Product design weekly
              </div>
              <div className="preview-heading">
                <div>
                  <h3>Product design weekly</h3>
                  <p>
                    Today, 10:00 AM <span>•</span> Sarah, Alex + 1
                  </p>
                </div>
                <span className="preview-complete">
                  <Check size={11} /> Transcribed
                </span>
              </div>
              <div className="preview-player">
                <Link
                  href="/meetings"
                  className="preview-play"
                  aria-label="Open meeting demo"
                >
                  <Play size={15} fill="currentColor" />
                </Link>
                <span>00:24</span>
                <div className="preview-wave">
                  ▂ ▅ ▃ ▇ ▄ ▆ ▃ ▅ ▇ ▄ ▂ ▅ ▃ ▆ ▄ ▂ ▅ ▃ ▇ ▄ ▆ ▂ ▅ ▃ ▆ ▄
                </div>
                <span>02:00</span>
              </div>
              <div className="preview-panels">
                <div>
                  <h4>
                    <Sparkles size={14} /> Meeting summary
                  </h4>
                  <span className="preview-kicker">OVERVIEW</span>
                  <p>
                    The team aligned on the new onboarding experience, reviewed
                    customer feedback, and agreed on the next steps.
                  </p>
                  <span className="preview-kicker">KEY TOPICS</span>
                  <div className="preview-tags">
                    <span>Design system</span>
                    <span>Customer feedback</span>
                  </div>
                  <span className="preview-kicker">ACTION ITEMS</span>
                  <p className="preview-task">
                    <Check size={12} /> Share the updated design proposal
                  </p>
                  <p className="preview-task">
                    <span className="preview-checkbox" /> Prepare a prototype
                    for Thursday
                  </p>
                </div>
                <div>
                  <h4>
                    <MessageSquare size={14} /> Transcript{" "}
                    <span>12 segments</span>
                  </h4>
                  <div className="preview-search">
                    <Search size={12} /> Search in transcript
                  </div>
                  <div className="preview-utterance">
                    <span className="avatar color-0">SC</span>
                    <div>
                      <strong>
                        Sarah Chen <time>00:00</time>
                      </strong>
                      <p>
                        Thanks for joining, everyone. Let’s take a look at the
                        new onboarding experience.
                      </p>
                    </div>
                  </div>
                  <div className="preview-utterance highlighted">
                    <span className="avatar color-1">AM</span>
                    <div>
                      <strong>
                        Alex Morgan <time>00:24</time>
                      </strong>
                      <p>
                        The feedback is consistent. People want fewer steps and
                        a clearer view of what happens next.
                      </p>
                    </div>
                  </div>
                  <div className="preview-utterance">
                    <span className="avatar color-2">JL</span>
                    <div>
                      <strong>
                        Jordan Lee <time>00:41</time>
                      </strong>
                      <p>
                        I will share the updated proposal with the team
                        tomorrow.
                      </p>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>
      <section className="landing-value" id="features">
        <div className="section-eyebrow">LESS BUSYWORK. MORE MOMENTUM.</div>
        <h2>
          Your conversations.
          <br />
          <span>Remembered.</span>
        </h2>
        <p>
          From the first idea to the next action,
          <br />
          give every meeting a place to land.
        </p>
        <div className="capability-grid">
          {capabilities.map(({ icon: Icon, title, description }) => (
            <article key={title}>
              <span className="capability-icon">
                <Icon size={25} />
              </span>
              <h3>{title}</h3>
              <p>{description}</p>
              <Link href="/meetings">
                Explore meetings <ArrowRight size={15} />
              </Link>
            </article>
          ))}
        </div>
      </section>
      <section className="landing-workflow" id="workflow">
        <div>
          <div className="section-eyebrow">CONTEXT THAT STAYS WITH YOU</div>
          <h2>
            Less searching.
            <br />
            More moving forward.
          </h2>
          <p>
            Add your transcript. Find the details.
            <br />
            Leave with a clear next step.
          </p>
          <Link href="/meetings" className="glow-button">
            Open your workspace <ArrowRight size={17} />
          </Link>
        </div>
        <div className="workflow-steps">
          {[
            {
              n: "01",
              title: "Bring the conversation",
              text: "Paste a transcript or import a TXT or VTT file.",
            },
            {
              n: "02",
              title: "Find your moment",
              text: "Search, highlight, and jump through the transcript.",
            },
            {
              n: "03",
              title: "Make the next move",
              text: "Keep decisions and action items together.",
            },
          ].map((s) => (
            <div key={s.n}>
              <span>{s.n}</span>
              <div>
                <h3>{s.title}</h3>
                <p>{s.text}</p>
              </div>
              <Check size={17} />
            </div>
          ))}
        </div>
      </section>
      <section className="landing-faq" id="questions">
        <h2>Frequently Asked Questions</h2>
        <div className="reference-faq-list">
          {[
            {
              q: "What is Fireflies?",
              a: "This Fireflies-inspired workspace brings meeting transcripts, summaries, and action items together.",
            },
            {
              q: "What is an AI assistant for work?",
              a: "An assistant helps turn conversations into useful notes and next steps. This project supports optional AI summaries from saved transcripts.",
            },
            {
              q: "What products does this workspace offer?",
              a: "Browse and manage meetings, import TXT or VTT transcripts, search by speaker or text, explore summaries, and track action items.",
            },
            {
              q: "How can I explore this meeting workspace?",
              a: "Choose Get Started to open the demo as Aaditi Vithal. Sample meetings are included.",
            },
            {
              q: "What are AI Skills?",
              a: "The Generate AI summary action creates an overview and topics when the backend has an OpenAI API key. Additional AI skills are Coming Soon.",
            },
            {
              q: "What are Voice Agents?",
              a: "Voice agents and live meeting bots are Coming Soon.",
            },
            {
              q: "What tools does this workspace work with?",
              a: "TXT and VTT transcript imports work now. Zoom, Google Meet, calendar, and CRM integrations are Coming Soon.",
            },
            {
              q: "Does this workspace connect with other AI tools?",
              a: "Optional summary generation uses OpenAI. More AI provider integrations are Coming Soon.",
            },
            {
              q: "Where is my meeting data stored?",
              a: "The app stores meetings in its configured SQLite database. Generating an AI summary sends that transcript to OpenAI after confirmation.",
            },
          ].map((f) => (
            <details key={f.q}>
              <summary>
                {f.q}
                <PlusIcon />
              </summary>
              <p>{f.a}</p>
            </details>
          ))}
        </div>
      </section>
      <section className="landing-final">
        <Fred />
        <h2>
          Great conversations.
          <br />
          <span>Clear next steps.</span>
        </h2>
        <p>A little more presence. A lot more possibility.</p>
        <Link href="/meetings" className="glow-button">
          Get started for free <ArrowRight size={18} />
        </Link>
      </section>
      <footer className="landing-footer" aria-label="Site footer">
        <div className="footer-grid">
          <div className="footer-about">
            <Brand />
            <p>A place for your conversations, notes, and next steps.</p>
            <span>Educational Fireflies clone</span>
          </div>
          <nav aria-label="Footer workspace links">
            <h3>Workspace</h3>
            <Link href="/meetings">My meetings</Link>
            <Link href="/meetings/profile">Demo profile</Link>
            <a href="#features">Features</a>
            <a href="#workflow">How it works</a>
          </nav>
          <nav aria-label="Footer resources">
            <h3>Resources</h3>
            <a href="#questions">Frequently asked questions</a>
            <a
              href="https://github.com/KushalV-17/Fireflies.ai"
              target="_blank"
              rel="noopener noreferrer"
            >
              Source code <ArrowRight size={13} />
            </a>
            <a
              href="https://github.com/KushalV-17/Fireflies.ai#readme"
              target="_blank"
              rel="noopener noreferrer"
            >
              Setup guide <ArrowRight size={13} />
            </a>
          </nav>
          <div className="footer-upcoming">
            <h3>Coming Soon</h3>
            {[
              "Live meeting bot",
              "Speech-to-text",
              "Integrations",
              "Team & sharing",
              "Authentication",
            ].map((label) => (
              <button
                key={label}
                onClick={() => setFooterNotice(label + " — Coming Soon")}
              >
                {label}
              </button>
            ))}
          </div>
        </div>
        {footerNotice && (
          <div className="footer-status" role="status">
            {footerNotice}
            <button
              aria-label="Dismiss footer notice"
              onClick={() => setFooterNotice("")}
            >
              <X size={16} />
            </button>
          </div>
        )}
        <div className="footer-information">
          <details>
            <summary>Privacy & data</summary>
            <p>
              Meetings and transcripts are stored in the app’s configured
              database. The default demo workspace is shared. Choosing Generate
              AI summary sends the selected transcript to OpenAI after
              confirmation. Use fictional data when exploring this demo.
            </p>
          </details>
          <details>
            <summary>About this project</summary>
            <p>
              This is an educational clone built for a full stack assignment.
              Fireflies branding and animation assets belong to their respective
              owners. This project is independently developed and has no
              affiliation with Fireflies.ai.
            </p>
          </details>
        </div>
        <div className="footer-bottom">
          <span>
            © {new Date().getFullYear()} Meeting Workspace. Educational project.
          </span>
          <a href="#product">Back to top ↑</a>
        </div>
      </footer>
    </div>
  );
}
function PlusIcon() {
  return (
    <span aria-hidden="true" className="faq-plus">
      +
    </span>
  );
}
