"use client";
import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  Search,
  Plus,
  Video,
  ListFilter,
  X,
  Bot,
  ChevronRight,
} from "lucide-react";
import NotebookFrame from "./NotebookFrame";
import FredPanel from "./FredPanel";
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
  const [section, setSection] = useState("My Meetings");
  const [shared, setShared] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [mobileFred, setMobileFred] = useState(false);
  const [fred, setFred] = useState(true);
  const [notice, setNotice] = useState("");
  const router = useRouter();
  useEffect(() => {
    api<Meeting[]>("/api/meetings")
      .then((data) =>
        setPeople([...new Set(data.flatMap((m) => m.participants))].sort()),
      )
      .catch(() => {});
    if (new URLSearchParams(window.location.search).has("focus"))
      requestAnimationFrame(() => setSearchOpen(true));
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
  const noLocalRecords = shared || section === "Voice Agent Meetings";
  const filtered = Boolean(query || participant || from || to);
  function selectSection(name: string) {
    setSection(name);
    setShared(false);
    setQuery("");
    setParticipant("");
    setFrom("");
    setTo("");
  }
  function openSearch() {
    setSearchOpen(true);
    input.current?.focus();
  }
  return (
    <NotebookFrame
      section={section}
      select={selectSection}
      capture={() => setCreate(true)}
      search={openSearch}
      notify={setNotice}
    >
      <div className="nb-split">
        <section className="nb-library" aria-label={section}>
          <div className="nb-toolbar">
            <div className="nb-segment">
              <button aria-pressed={!shared} onClick={() => setShared(false)}>
                Hosted by me
              </button>
              <button aria-pressed={shared} onClick={() => setShared(true)}>
                Shared with me
              </button>
            </div>
            <i />
            <button
              className="nb-btn"
              aria-expanded={filters}
              onClick={() => setFilters(!filters)}
            >
              <ListFilter />
              Filters{(participant || from || to) && " •"}
            </button>
            <button
              className="nb-btn nb-search-toggle"
              title="Search meetings"
              onClick={() =>
                searchOpen ? (setSearchOpen(false), setQuery("")) : openSearch()
              }
            >
              <Search />
            </button>
            <button
              className={"nb-btn nb-fred-toggle " + (fred ? "" : "closed")}
              title="Open Ask Fred"
              onClick={() => {
                if (window.matchMedia("(max-width:730px)").matches) {
                  setFred(true);
                  setMobileFred(true);
                } else setFred(!fred);
              }}
            >
              <Bot />
            </button>
          </div>
          {searchOpen && (
            <label className="nb-find">
              <Search />
              <input
                autoFocus
                ref={input}
                id="meeting-search"
                aria-label="Search meetings"
                placeholder="Search by meeting title or participant"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
              />
              <button
                title="Clear and close search"
                onClick={() => {
                  setQuery("");
                  setSearchOpen(false);
                }}
              >
                <X />
              </button>
            </label>
          )}
          {filters && (
            <div className="filter-panel">
              <label>
                Sort meetings
                <select value={sort} onChange={(e) => setSort(e.target.value)}>
                  <option value="recent">Newest first</option>
                  <option value="oldest">Oldest first</option>
                </select>
              </label>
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
          <div className="nb-results" aria-live="polite">
            {loading ? (
              <p>Loading your meetings…</p>
            ) : error ? (
              <div>
                <p>{error}</p>
                <button className="nb-btn" onClick={() => setRetry(retry + 1)}>
                  Try again
                </button>
              </div>
            ) : noLocalRecords || !meetings.length ? (
              <div className="nb-empty">
                <div className="nb-ghost" aria-hidden="true">
                  {["K", "A", "R"].map((c) => (
                    <div key={c}>
                      <b>{c}</b>
                      <span />
                    </div>
                  ))}
                </div>
                <h2>
                  {shared
                    ? "No meetings shared with you yet"
                    : section === "Voice Agent Meetings"
                      ? "No voice agent meetings yet"
                      : filtered
                        ? "No meetings found"
                        : "Looks like you haven't recorded a meeting yet"}
                </h2>
                <p>
                  {shared
                    ? "Meetings shared with you will appear here."
                    : section === "Voice Agent Meetings"
                      ? "Voice agent meetings will appear here."
                      : filtered
                        ? "Try another search or adjust your filters."
                        : "Once you record your first meeting with Fireflies, it'll show up right here."}
                </p>
                <button className="nb-capture" onClick={() => setCreate(true)}>
                  <Plus /> Capture
                </button>
              </div>
            ) : (
              <div className="nb-list">
                {meetings.map((m) => (
                  <Link key={m.id} href={`/meetings/${m.id}`}>
                    <span className="nb-record">
                      <Video />
                    </span>
                    <span>
                      <strong>{m.title}</strong>
                      <small>{m.participants.join(", ")}</small>
                    </span>
                    <time dateTime={m.meeting_date}>
                      {m.meeting_date} · {Math.ceil(m.duration_seconds / 60)}{" "}
                      min
                    </time>
                    <ChevronRight size={15} />
                  </Link>
                ))}
              </div>
            )}
          </div>
        </section>
        {fred && (
          <FredPanel
            section={section}
            mobileOpen={mobileFred}
            close={() => {
              setFred(false);
              setMobileFred(false);
            }}
            notify={setNotice}
          />
        )}
      </div>
      {notice && (
        <div className="toast" role="status">
          {notice}
          <button
            aria-label="Dismiss notification"
            onClick={() => setNotice("")}
          >
            <X size={16} />
          </button>
        </div>
      )}
      {create && (
        <MeetingForm
          onClose={() => setCreate(false)}
          onSaved={(m) => router.push(`/meetings/${m.id}`)}
        />
      )}
    </NotebookFrame>
  );
}
