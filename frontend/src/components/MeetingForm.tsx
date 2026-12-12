"use client";
import { FormEvent, useEffect, useRef, useState } from "react";
import { X, Upload, FileText } from "lucide-react";
import { api } from "@/lib/api";
import { Meeting, MeetingDetail } from "@/lib/types";
export default function MeetingForm({
  meeting,
  onClose,
  onSaved,
}: {
  meeting?: Meeting;
  onClose: () => void;
  onSaved: (m: MeetingDetail) => void;
}) {
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const [transcript, setTranscript] = useState("");
  const dialog = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    dialog.current?.showModal();
  }, []);
  async function submit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const data = new FormData(e.currentTarget);
    setBusy(true);
    setError("");
    try {
      const payload = {
        title: data.get("title"),
        meeting_date: data.get("date"),
        participants: String(data.get("participants"))
          .split(",")
          .map((s) => s.trim())
          .filter(Boolean),
        ...(!meeting ? { transcript } : {}),
      };
      const result = await api<MeetingDetail>(
        meeting ? `/api/meetings/${meeting.id}` : "/api/meetings",
        { method: meeting ? "PATCH" : "POST", body: JSON.stringify(payload) },
      );
      onSaved(result);
    } catch (err) {
      setError((err as Error).message);
    } finally {
      setBusy(false);
    }
  }
  return (
    <dialog ref={dialog} onCancel={onClose} className="modal">
      <form onSubmit={submit}>
        <div className="modal-title">
          <div className="icon-tile">
            <FileText size={22} />
          </div>
          <button type="button" aria-label="Close dialog" onClick={onClose}>
            <X size={20} />
          </button>
        </div>
        <h2>{meeting ? "Edit meeting" : "Add a new meeting"}</h2>
        <p className="muted">
          {meeting
            ? "Keep your meeting details up to date."
            : "Bring your conversation into your workspace."}
        </p>
        <label>
          Meeting title
          <input
            autoFocus
            name="title"
            required
            maxLength={200}
            defaultValue={meeting?.title}
            placeholder="e.g. Product design weekly"
          />
        </label>
        <div className="form-grid">
          <label>
            Date
            <input
              name="date"
              type="date"
              required
              defaultValue={
                meeting?.meeting_date || new Date().toLocaleDateString("en-CA")
              }
            />
          </label>
          <label>
            Participants
            <input
              name="participants"
              required
              defaultValue={meeting?.participants.join(", ")}
              placeholder="Sarah, Alex"
            />
            <small>Separate names with commas</small>
          </label>
        </div>
        {!meeting && (
          <>
            <label>
              Transcript
              <textarea
                required
                maxLength={200000}
                value={transcript}
                onChange={(e) => setTranscript(e.target.value)}
                placeholder={
                  "Sarah: Welcome to our weekly review.\nAlex: I will share the updated designs tomorrow."
                }
                rows={7}
              />
            </label>
            <label className="upload">
              <Upload size={17} /> Or import a TXT or VTT file
              <input
                type="file"
                accept=".txt,.vtt,text/plain,text/vtt"
                onChange={async (e) => {
                  const file = e.target.files?.[0];
                  if (file) {
                    if (file.size > 1000000) {
                      setError("Choose a file smaller than 1 MB.");
                      return;
                    }
                    setTranscript(await file.text());
                  }
                }}
              />
            </label>
            <p className="hint">
              Plain text receives estimated timestamps. Summaries are generated
              locally as a mock preview. No audio is uploaded.
            </p>
          </>
        )}
        {error && (
          <p className="error" role="alert">
            {error}
          </p>
        )}
        <div className="modal-actions">
          <button type="button" className="secondary" onClick={onClose}>
            Cancel
          </button>
          <button className="primary" disabled={busy}>
            {busy ? "Saving…" : meeting ? "Save changes" : "Create meeting"}
          </button>
        </div>
      </form>
    </dialog>
  );
}
