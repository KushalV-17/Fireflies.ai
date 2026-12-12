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
  const [announcement, setAnnouncement] = useState(true);
  return (
    <div className="landing">
      {announcement && (
        <div className="announcement">
          <span className="new-label">NEW</span>
          <span>
            Your conversations, now all in one place.{" "}
            <Link href="/meetings">
              Explore your workspace <ArrowRight size={14} />
            </Link>
          </span>
          <button
            aria-label="Dismiss announcement"
            onClick={() => setAnnouncement(false)}
          >
            <X size={17} />
          </button>
        </div>
      )}
      <header className="landing-nav">
        <Brand />
        <nav
          aria-label="Main navigation"
          className={menu ? "landing-links expanded" : "landing-links"}
        >
          <a href="#product" onClick={() => setMenu(false)}>
            Product <ChevronDown size={13} />
          </a>
          <a href="#workflow" onClick={() => setMenu(false)}>
            How it works <ChevronDown size={13} />
          </a>
          <a href="#features" onClick={() => setMenu(false)}>
            Features <ChevronDown size={13} />
          </a>
          <a href="#questions" onClick={() => setMenu(false)}>
            Resources <ChevronDown size={13} />
          </a>
        </nav>
        <div className="landing-nav-actions">
          <Link href="/meetings" className="login-link">
            Open workspace
          </Link>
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
        <div className="hero-glow" />
        <div className="hero-label">
          <span /> BE PRESENT. WE’LL KEEP THE NOTES.
        </div>
        <h1>
          <span className="meet-fred">
            Meet Fred <Fred small />
          </span>
          Your AI teammate
          <br className="hero-desktop-break" /> for{" "}
          <span className="gradient-word">meetings.</span>
        </h1>
        <p>
          Good conversations move work forward.
          <br />
          Keep every insight, decision, and next step in one place.
        </p>
        <div className="hero-actions">
          <Link href="/meetings" className="glow-button">
            Get started for free <ArrowRight size={19} />
          </Link>
          <a href="#workspace-preview" className="glass-button">
            <Play size={16} fill="currentColor" /> Explore the workspace
          </a>
        </div>
        <div className="hero-footnote">
          <span>
            <Check size={13} /> No credit card needed
          </span>
          <span>
            <Check size={13} /> Ready-to-explore demo
          </span>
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
        <div className="section-eyebrow">A LITTLE MORE CONTEXT</div>
        <h2>Frequently asked questions</h2>
        {[
          {
            q: "What can I do in this workspace?",
            a: "Browse meetings, search transcripts, explore summaries and chapters, manage meeting details, and track action items. The demo includes fictional meetings so you can explore immediately.",
          },
          {
            q: "Do I need an account?",
            a: "This assignment demo uses one default user. Open the workspace to get started without signing up.",
          },
          {
            q: "Does it transcribe real meetings?",
            a: "This demo accepts existing transcripts. Summaries are local mock previews, and the player simulates playback. Live transcription and external AI services are not connected.",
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
      <footer className="landing-footer">
        <Brand />
        <span>Meeting workspace · Full stack assignment</span>
        <Link href="/meetings">
          Open workspace <ArrowRight size={14} />
        </Link>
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
