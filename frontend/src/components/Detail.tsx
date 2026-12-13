"use client";
import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ArrowLeft,
  CalendarDays,
  Clock3,
  Users,
  Play,
  Pause,
  Search,
  Pencil,
  Trash2,
  Download,
  ChevronUp,
  ChevronDown,
  X,
  FileText,
  Sparkles,
} from "lucide-react";
import { api } from "@/lib/api";
import { MeetingDetail, timestamp } from "@/lib/types";
import MeetingForm from "./MeetingForm";
import useTranscriptSpeech from "./useTranscriptSpeech";
import ActionItems from "./ActionItems";
export default function Detail({ id }: { id: string }) {
  const [meeting, setMeeting] = useState<MeetingDetail | null>(null);
  const [error, setError] = useState("");
  const [summaryConfirm, setSummaryConfirm] = useState(false);
  const summaryDialog = useRef<HTMLDialogElement>(null);
  const [generating, setGenerating] = useState(false);
  const [edit, setEdit] = useState(false);
  const [confirm, setConfirm] = useState(false);
  const [busy, setBusy] = useState(false);
  const {
    time,
    playing,
    error: voiceError,
    voices,
    speakers,
    voiceFor,
    chooseVoice,
    seek,
    toggle,
  } = useTranscriptSpeech(
    meeting?.segments ?? [],
    meeting?.duration_seconds ?? 0,
  );
  const [query, setQuery] = useState("");
  const [match, setMatch] = useState(0);
  const [notice, setNotice] = useState("");
  const [retry, setRetry] = useState(0);
  const router = useRouter();
  const transcript = useRef<HTMLDivElement>(null);
  const deleteDialog = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    let active = true;
    api<MeetingDetail>(`/api/meetings/${id}`)
      .then((m) => {
        if (active) {
          setMeeting(m);
          setError("");
        }
      })
      .catch((e) => {
        if (active) setError(e.message);
      });
    return () => {
      active = false;
    };
  }, [id, retry]);
  const activeSegment = meeting?.segments.find(
    (s) => time >= s.start_seconds && time < s.end_seconds,
  );
  const matches =
    meeting?.segments.filter(
      (s) =>
        query.trim() &&
        s.text.toLowerCase().includes(query.trim().toLowerCase()),
    ) || [];
  useEffect(() => {
    if (playing && activeSegment)
      transcript.current
        ?.querySelector(`[data-segment="${activeSegment.id}"]`)
        ?.scrollIntoView({ block: "nearest", behavior: "smooth" });
  }, [activeSegment, playing]);
  useEffect(() => {
    if (confirm) deleteDialog.current?.showModal();
  }, [confirm]);
  useEffect(() => {
    if (summaryConfirm) summaryDialog.current?.showModal();
  }, [summaryConfirm]);
  async function generateSummary() {
    if (generating) return;
    setSummaryConfirm(false);
    setGenerating(true);
    try {
      const updated = await api<MeetingDetail>(`/api/meetings/${id}/summary`, {
        method: "POST",
      });
      setMeeting((current) =>
        current ? { ...current, summary: updated.summary } : current,
      );
      setNotice("AI summary saved.");
    } catch (error) {
      setNotice((error as Error).message);
    } finally {
      setGenerating(false);
    }
  }
  function nextMatch(direction: number) {
    if (!matches.length) return;
    const index = (match + direction + matches.length) % matches.length;
    setMatch(index);
    seek(matches[index].start_seconds);
    transcript.current
      ?.querySelector(`[data-segment="${matches[index].id}"]`)
      ?.scrollIntoView({ block: "center", behavior: "smooth" });
  }
  function highlighted(text: string) {
    const q = query.trim();
    if (!q) return text;
    const parts = text.split(
      new RegExp("(" + q.replace(/[.*+?^${}()|[\]\\]/g, "\\$&") + ")", "gi"),
    );
    return parts.map((part, i) =>
      part.toLowerCase() === q.toLowerCase() ? (
        <mark key={i}>{part}</mark>
      ) : (
        part
      ),
    );
  }
  async function remove() {
    setBusy(true);
    try {
      await api(`/api/meetings/${id}`, { method: "DELETE" });
      router.push("/meetings");
    } catch (e) {
      setNotice((e as Error).message);
      setConfirm(false);
    } finally {
      setBusy(false);
    }
  }
  function download() {
    if (!meeting) return;
    const text =
      `# ${meeting.title}\n\n${meeting.summary.overview}\n\n## Transcript\n\n` +
      meeting.segments
        .map((s) => `[${timestamp(s.start_seconds)}] ${s.speaker}: ${s.text}`)
        .join("\n\n");
    const url = URL.createObjectURL(
      new Blob([text], { type: "text/markdown" }),
    );
    const a = document.createElement("a");
    a.href = url;
    a.download = meeting.title.replace(/[^a-z0-9]/gi, "_") + ".md";
    a.click();
    URL.revokeObjectURL(url);
  }
  if (error)
    return (
      <div className="page empty">
        <h2>Unable to open this meeting</h2>
        <p>{error}</p>
        <button className="secondary" onClick={() => setRetry((n) => n + 1)}>
          Try again
        </button>
        <Link href="/meetings">Back to meetings</Link>
      </div>
    );
  if (!meeting) return <div className="page empty">Loading meeting…</div>;
  return (
    <>
      <div className="nb-detail-scroll">
        <div className="page detail">
          <Link className="nb-back-link" href="/meetings">
            <ArrowLeft size={15} />
            My meetings
          </Link>
          <div className="detail-heading">
            <div>
              <h1>{meeting.title}</h1>
              <div className="detail-meta">
                <span>
                  <CalendarDays size={15} />
                  {meeting.meeting_date}
                </span>
                <span>
                  <Clock3 size={15} />
                  {timestamp(meeting.duration_seconds)}
                </span>
                <span>
                  <Users size={15} />
                  {meeting.participants.join(", ")}
                </span>
              </div>
            </div>
            <div className="heading-actions">
              <button className="secondary" onClick={download}>
                <Download size={15} /> Export
              </button>
              <button className="secondary" onClick={() => setEdit(true)}>
                <Pencil size={15} /> Edit
              </button>
              <button
                className="secondary danger"
                aria-label="Delete meeting"
                onClick={() => setConfirm(true)}
              >
                <Trash2 size={16} />
              </button>
            </div>
          </div>
          <div className="player">
            <div className="player-art">
              <FileText size={24} />
              <div>
                <strong>Transcript playback</strong>
                <small>Read aloud · Speaker voices</small>
              </div>
              <div
                className={`player-wave ${playing ? "playing" : ""}`}
                aria-hidden="true"
              >
                ▂ ▅ ▃ ▇ ▄ ▆ ▃ ▅ ▇ ▄ ▂ ▅ ▃ ▆ ▄ ▂ ▅ ▃ ▇ ▄
              </div>
            </div>
            <div className="player-controls">
              <button
                className="play-button"
                aria-label={playing ? "Pause" : "Play"}
                onClick={toggle}
              >
                {playing ? <Pause size={18} /> : <Play size={18} />}
              </button>
              <span>{timestamp(time)}</span>
              <input
                aria-label="Seek meeting playback"
                type="range"
                min={0}
                max={meeting.duration_seconds}
                step={0.1}
                value={time}
                onChange={(e) => seek(Number(e.target.value))}
              />
              <span>{timestamp(meeting.duration_seconds)}</span>
              <span className="speed">1×</span>
            </div>
          </div>
          {voiceError && (
            <p className="error" role="alert">
              {voiceError}
            </p>
          )}
          <details className="speaker-voice-settings">
            <summary>Speaker voices</summary>
            <p>
              Choose a clear voice for each speaker. Enhanced and natural voices
              appear first.
            </p>
            {speakers.map((speaker) => (
              <label key={speaker}>
                {speaker}
                <select
                  aria-label={"Voice for " + speaker}
                  value={voiceFor(speaker)?.voiceURI || ""}
                  onChange={(event) => chooseVoice(speaker, event.target.value)}
                >
                  {!voices.length && (
                    <option value="">Default browser voice</option>
                  )}
                  {voices.map((voice) => (
                    <option key={voice.voiceURI} value={voice.voiceURI}>
                      {voice.name} · {voice.lang}
                    </option>
                  ))}
                </select>
              </label>
            ))}
            {voices.length < speakers.length && (
              <p>
                Your browser has fewer natural English voices than speakers.
                Install additional system voices for more distinct narration.
              </p>
            )}
          </details>
          <div className="notebook-grid">
            <section className="panel summary-panel">
              <div className="panel-header">
                <span>
                  <Sparkles size={18} /> Summary
                </span>
                <button
                  className="secondary small"
                  disabled={generating}
                  onClick={() => setSummaryConfirm(true)}
                >
                  {generating ? "Generating…" : "Generate AI summary"}
                </button>
              </div>
              <div className="panel-content">
                <div className="panel-section-title">
                  <h3>Overview</h3>
                  <span className="mock-label">
                    {meeting.summary.source === "ai"
                      ? "AI generated"
                      : "Local preview"}
                  </span>
                </div>
                <p className="overview">{meeting.summary.overview}</p>
                <h3>Key topics</h3>
                <div className="topics">
                  {meeting.summary.topics.map((t) => (
                    <span key={t}>{t}</span>
                  ))}
                </div>
                <h3>Meeting outline</h3>
                <div className="chapters">
                  {meeting.summary.chapters.map((c, i) => (
                    <button key={i} onClick={() => seek(c.start_seconds)}>
                      <span>{timestamp(c.start_seconds)}</span>
                      {c.title}
                      <Play size={12} />
                    </button>
                  ))}
                </div>
                <ActionItems
                  meetingId={meeting.id}
                  tasks={meeting.action_items}
                  onChange={(tasks) =>
                    setMeeting({ ...meeting, action_items: tasks })
                  }
                  onError={setNotice}
                  onSuccess={setNotice}
                />
              </div>
            </section>
            <section className="panel transcript-panel">
              <div className="panel-header">
                <span>
                  <FileText size={18} /> Transcript
                </span>
                <span className="subtle">
                  {meeting.segments.length} segments
                </span>
              </div>
              <div className="transcript-search">
                <Search size={16} />
                <input
                  aria-label="Search transcript"
                  value={query}
                  placeholder="Search in transcript"
                  onChange={(e) => {
                    const value = e.target.value;
                    setQuery(value);
                    setMatch(0);
                    const first =
                      value.trim() &&
                      meeting.segments.find((segment) =>
                        segment.text
                          .toLowerCase()
                          .includes(value.trim().toLowerCase()),
                      );
                    if (first) {
                      seek(first.start_seconds);
                      transcript.current
                        ?.querySelector(`[data-segment="${first.id}"]`)
                        ?.scrollIntoView({
                          block: "center",
                          behavior: "smooth",
                        });
                    }
                  }}
                />
                {query && (
                  <>
                    <span className="subtle">
                      {matches.length ? match + 1 : 0}/{matches.length}
                    </span>
                    <button
                      aria-label="Previous match"
                      onClick={() => nextMatch(-1)}
                    >
                      <ChevronUp size={14} />
                    </button>
                    <button
                      aria-label="Next match"
                      onClick={() => nextMatch(1)}
                    >
                      <ChevronDown size={14} />
                    </button>
                  </>
                )}
              </div>
              <div className="transcript-lines" ref={transcript}>
                {meeting.segments.map((s) => (
                  <button
                    data-segment={s.id}
                    key={s.id}
                    className={`segment ${activeSegment?.id === s.id ? "active-segment" : ""}`}
                    onClick={() => seek(s.start_seconds)}
                  >
                    <span
                      className={`avatar color-${meeting.participants.indexOf(s.speaker) % 3}`}
                    >
                      {s.speaker
                        .split(" ")
                        .map((n) => n[0])
                        .slice(0, 2)
                        .join("")}
                    </span>
                    <span className="segment-content">
                      <span className="segment-header">
                        <strong>{s.speaker}</strong>
                        <time>{timestamp(s.start_seconds)}</time>
                      </span>
                      <span className="segment-text">
                        {highlighted(s.text)}
                      </span>
                    </span>
                  </button>
                ))}
              </div>
            </section>
          </div>
        </div>
      </div>
      {edit && (
        <MeetingForm
          meeting={meeting}
          onClose={() => setEdit(false)}
          onSaved={(m) => {
            setMeeting(m);
            setEdit(false);
            setNotice("Meeting details saved.");
          }}
        />
      )}
      {summaryConfirm && (
        <dialog
          ref={summaryDialog}
          className="modal ai-summary-confirm"
          aria-labelledby="ai-summary-title"
          aria-describedby="ai-summary-description"
          onCancel={() => setSummaryConfirm(false)}
        >
          <div className="modal-title">
            <span className="icon-tile">
              <Sparkles size={24} />
            </span>
            <button
              aria-label="Close summary confirmation"
              onClick={() => setSummaryConfirm(false)}
            >
              <X size={18} />
            </button>
          </div>
          <h2 id="ai-summary-title">Generate an AI summary?</h2>
          <p id="ai-summary-description">
            Send this meeting’s transcript to OpenAI to generate an overview and
            key topics.
          </p>
          <div className="ai-summary-note">
            <FileText size={18} />
            <span>{meeting.title}</span>
          </div>
          <p className="hint">
            Your saved overview and topics will be replaced after successful
            generation.
          </p>
          <div className="modal-actions">
            <button
              autoFocus
              className="secondary"
              onClick={() => setSummaryConfirm(false)}
            >
              Cancel
            </button>
            <button
              className="primary"
              disabled={generating}
              onClick={generateSummary}
            >
              <Sparkles size={16} />
              Generate summary
            </button>
          </div>
        </dialog>
      )}
      {confirm && (
        <dialog
          ref={deleteDialog}
          onCancel={() => setConfirm(false)}
          className="modal confirm"
        >
          <h2>Delete this meeting?</h2>
          <p>
            The transcript, summary, and action items will also be permanently
            deleted.
          </p>
          <div className="modal-actions">
            <button className="secondary" onClick={() => setConfirm(false)}>
              Keep meeting
            </button>
            <button className="primary delete" disabled={busy} onClick={remove}>
              {busy ? "Deleting…" : "Delete meeting"}
            </button>
          </div>
        </dialog>
      )}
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
    </>
  );
}
