"use client";
import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  Search,
  Plus,
  CalendarDays,
  Clock3,
  ArrowUpRight,
  ChevronRight,
  Video,
  SlidersHorizontal,
  NotebookText,
  Users,
} from "lucide-react";
import { api } from "@/lib/api";
import { Meeting } from "@/lib/types";
import MeetingForm from "./MeetingForm";
export default function Library() {
  const [meetings, setMeetings] = useState<Meeting[]>([]);
  const [people, setPeople] = useState<string[]>([]);
  const [query, setQuery] = useState("");
  const [participant, setParticipant] = useState("");
  const [from, setFrom] = useState("");
  const [to, setTo] = useState("");
  const [sort, setSort] = useState("recent");
  const [filters, setFilters] = useState(false);
  const [create, setCreate] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [retry, setRetry] = useState(0);
  const input = useRef<HTMLInputElement>(null);
  const router = useRouter();
  useEffect(() => {
    api<Meeting[]>("/api/meetings")
      .then((data) =>
        setPeople([...new Set(data.flatMap((m) => m.participants))].sort()),
      )
      .catch(() => {});
    if (new URLSearchParams(window.location.search).has("focus"))
      input.current?.focus();
  }, []);
  useEffect(() => {
    let active = true;
    const timer = setTimeout(() => {
      setLoading(true);
      const qs = new URLSearchParams({
        q: query,
        participant,
        sort,
        ...(from ? { date_from: from } : {}),
        ...(to ? { date_to: to } : {}),
      });
      api<Meeting[]>("/api/meetings?" + qs)
        .then((data) => {
          if (active) {
            setMeetings(data);
            setError("");
          }
        })
        .catch((err) => {
          if (active) setError(err.message);
        })
        .finally(() => {
          if (active) setLoading(false);
        });
    }, 200);
    return () => {
      active = false;
      clearTimeout(timer);
    };
  }, [query, participant, from, to, sort, retry]);
  return (
    <>
      <header className="topbar">
        <span>
          Workspace <ChevronRight size={14} /> <strong>My meetings</strong>
        </span>
        <span className="demo-badge">
          <span /> Personal workspace
        </span>
      </header>
      <div className="page library">
        <div className="page-heading">
          <div>
            <div className="eyebrow">YOUR MEETING WORKSPACE</div>
            <h1>
              My meetings<span className="heading-dot">.</span>
            </h1>
            <p className="muted">
              Less note-taking. More being in the conversation.
            </p>
          </div>
          <button className="primary" onClick={() => setCreate(true)}>
            <Plus size={18} /> Add meeting
          </button>
        </div>
        <section className="welcome">
          <div>
            <span className="pill">A SPACE FOR EVERY CONVERSATION</span>
            <h2>
              Your conversations.
              <br />
              Remembered.
            </h2>
            <p>
              Find the big ideas, the small details, and everything
              <br className="desktop-break" /> you need to move forward. All in
              one place.
            </p>
            <button onClick={() => setCreate(true)}>
              Bring in a transcript <ArrowUpRight size={16} />
            </button>
          </div>
          <div className="welcome-art" aria-hidden="true">
            <div className="orbit one" />
            <div className="orbit two" />
            <div className="art-card">
              <span className="art-label">✳ Meeting captured</span>
              <div className="wave">▂ ▅ ▃ ▇ ▄ ▆ ▃ ▅ ▇ ▄ ▂ ▅ ▃ ▆ ▄ ▂</div>
              <div className="art-line" />
              <div className="art-line short" />
              <div className="art-check">✓ &nbsp; Next steps, sorted</div>
            </div>
            <span className="floating-star">✦</span>
          </div>
        </section>
        <div className="section-row">
          <div className="tabs">
            <span className="active-tab">
              All meetings <span>{meetings.length}</span>
            </span>
          </div>
          <span className="subtle">
            <NotebookText size={15} /> Your meeting library
          </span>
        </div>
        <div className="toolbar">
          <div className="search-input">
            <Search size={18} />
            <input
              id="meeting-search"
              ref={input}
              aria-label="Search meetings"
              placeholder="Search by meeting title or participant"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
            />
            {query && (
              <button aria-label="Clear search" onClick={() => setQuery("")}>
                ×
              </button>
            )}
          </div>
          <button
            className={`secondary ${filters ? "filter-active" : ""}`}
            onClick={() => setFilters(!filters)}
          >
            <SlidersHorizontal size={16} /> Filters
            {(participant || from || to) && " •"}
          </button>
          <select
            aria-label="Sort meetings"
            value={sort}
            onChange={(e) => setSort(e.target.value)}
          >
            <option value="recent">Newest first</option>
            <option value="oldest">Oldest first</option>
          </select>
        </div>
        {filters && (
          <div className="filter-panel">
            <label>
              Participant
              <select
                value={participant}
                onChange={(e) => setParticipant(e.target.value)}
              >
                <option value="">All participants</option>
                {people.map((p) => (
                  <option key={p}>{p}</option>
                ))}
              </select>
            </label>
            <label>
              From
              <input
                type="date"
                value={from}
                max={to || undefined}
                onChange={(e) => setFrom(e.target.value)}
              />
            </label>
            <label>
              To
              <input
                type="date"
                value={to}
                min={from || undefined}
                onChange={(e) => setTo(e.target.value)}
              />
            </label>
            <button
              className="text-button"
              onClick={() => {
                setParticipant("");
                setFrom("");
                setTo("");
              }}
            >
              Reset filters
            </button>
          </div>
        )}
        <div aria-live="polite">
          {loading ? (
            <div className="empty">Loading your meetings…</div>
          ) : error ? (
            <div className="empty error">
              <h3>Couldn’t load your meetings</h3>
              <p>{error}</p>
              <button
                className="secondary"
                onClick={() => setRetry((x) => x + 1)}
              >
                Try again
              </button>
            </div>
          ) : meetings.length === 0 ? (
            <div className="empty">
              <NotebookText size={32} />
              <h3>No meetings found</h3>
              <p className="muted">
                Try another search or add your first conversation.
              </p>
              <button className="primary" onClick={() => setCreate(true)}>
                Add meeting
              </button>
            </div>
          ) : (
            <div className="meeting-grid">
              {meetings.map((m, i) => (
                <Link
                  href={`/meetings/${m.id}`}
                  key={m.id}
                  className="meeting-card"
                >
                  <div className="card-top">
                    <div className={`meeting-icon tone-${i % 3}`}>
                      <Video size={22} />
                    </div>
                    <span className="transcribed">
                      <span /> Transcribed
                    </span>
                    <ChevronRight size={17} className="card-arrow" />
                  </div>
                  <h3>{m.title}</h3>
                  <div className="meeting-meta">
                    <span>
                      <CalendarDays size={14} />
                      {new Date(
                        m.meeting_date + "T12:00:00",
                      ).toLocaleDateString("en-US", {
                        month: "short",
                        day: "numeric",
                        year: "numeric",
                      })}
                    </span>
                    <span>
                      <Clock3 size={14} />
                      {Math.ceil(m.duration_seconds / 60)} min
                    </span>
                  </div>
                  <div className="card-divider" />
                  <div className="card-bottom">
                    <div className="avatars">
                      {m.participants.slice(0, 3).map((p, j) => (
                        <span key={p} className={`avatar color-${j}`} title={p}>
                          {p
                            .split(" ")
                            .map((s) => s[0])
                            .slice(0, 2)
                            .join("")}
                        </span>
                      ))}
                    </div>
                    <span>{m.participants.length} participants</span>
                    <span className="view-notes">
                      View notes <ArrowUpRight size={14} />
                    </span>
                  </div>
                </Link>
              ))}
            </div>
          )}
        </div>
        <div className="library-footer">
          <Users size={14} /> Every conversation is a chance to move something
          forward.
        </div>
      </div>
      {create && (
        <MeetingForm
          onClose={() => setCreate(false)}
          onSaved={(m) => router.push(`/meetings/${m.id}`)}
        />
      )}
    </>
  );
}
