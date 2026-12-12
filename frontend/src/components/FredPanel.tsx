"use client";
import { useState } from "react";
import {
  Bot,
  CalendarPlus,
  MessageSquare,
  Plus,
  X,
  ArrowUp,
  Sparkles,
  Layers,
  Mic,
} from "lucide-react";
export default function FredPanel({
  section,
  mobileOpen,
  close,
  notify,
}: {
  mobileOpen: boolean;
  section: string;
  close: () => void;
  notify: (message: string) => void;
}) {
  const [connect, setConnect] = useState(true);
  const [scheduler, setScheduler] = useState(true);
  const [question, setQuestion] = useState("");
  const hint = () =>
    notify(
      "Open a meeting to read its summary and action items. Live AI chat is unavailable in this clone.",
    );
  return (
    <aside
      className={"nb-fred " + (mobileOpen ? "mobile-open" : "")}
      aria-label="Ask Fred"
    >
      <header>
        <Bot /> Ask Fred{" "}
        <button title="Close Ask Fred" onClick={close}>
          <MessageSquare />
        </button>
        <button title="Clear draft" onClick={() => setQuestion("")}>
          <Plus />
        </button>
      </header>
      <div className="nb-fred-scroll">
        {connect && (
          <div className="nb-connect">
            <div className="nb-brands" aria-hidden="true">
              <b>✣</b>
              <b>M</b>
            </div>
            <span>
              <strong>Connect Slack and Gmail</strong> — get answers with full
              context.
            </span>
            <button
              title="Dismiss integration suggestion"
              onClick={() => setConnect(false)}
            >
              <X size={15} />
            </button>
            <button
              className="nb-connect-link"
              onClick={() =>
                notify(
                  "Slack and Gmail connections are unavailable in this clone.",
                )
              }
            >
              Connect
            </button>
          </div>
        )}
        {scheduler && (
          <div className="nb-scheduler">
            <CalendarPlus />
            <span>
              Fireflies Scheduler
              <br />
              <small>
                Claim your free booking link,{" "}
                <button
                  onClick={() =>
                    notify("Calendar scheduling is unavailable in this clone.")
                  }
                >
                  Try Now
                </button>
              </small>
            </span>
            <button
              title="Dismiss scheduler"
              onClick={() => setScheduler(false)}
            >
              <X size={15} />
            </button>
          </div>
        )}
        <div className="nb-greeting">
          <Sparkles />
          <h2>
            Hi Kushal!
            <br />
            Get ready for your meeting
          </h2>
          <button onClick={hint}>✅　My action items</button>
          <button onClick={hint}>🎯　Key decisions</button>
        </div>
      </div>
      <form
        className="nb-compose"
        onSubmit={(e) => {
          e.preventDefault();
          hint();
        }}
      >
        <div>
          <span>#　{section}</span>
          <input
            aria-label="Ask Fred a question"
            placeholder="Ask anything. Type / to run AI skills."
            value={question}
            onChange={(e) => setQuestion(e.target.value)}
          />
          <footer>
            <button type="button" title="Attachments" onClick={hint}>
              <Plus />
            </button>
            <button type="button" title="AI skills" onClick={hint}>
              <Layers />
            </button>
            <button type="button" title="Microphone" onClick={hint}>
              <Mic />
            </button>
            <button title="Send question" disabled={!question.trim()}>
              <ArrowUp />
            </button>
          </footer>
        </div>
      </form>
    </aside>
  );
}
