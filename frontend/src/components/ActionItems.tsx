"use client";
import { useState } from "react";
import { Plus, Pencil, Trash2, Check, X } from "lucide-react";
import { api } from "@/lib/api";
import { Task } from "@/lib/types";
export default function ActionItems({
  meetingId,
  tasks,
  onChange,
  onError,
  onSuccess,
}: {
  meetingId: number;
  tasks: Task[];
  onChange: (tasks: Task[]) => void;
  onError: (message: string) => void;
  onSuccess: (message: string) => void;
}) {
  const [editing, setEditing] = useState<number | null>(null);
  const [text, setText] = useState("");
  const [assignee, setAssignee] = useState("");
  const [busy, setBusy] = useState(false);
  async function save(task?: Task) {
    setBusy(true);
    try {
      const saved = await api<Task>(
        task
          ? `/api/action-items/${task.id}`
          : `/api/meetings/${meetingId}/action-items`,
        {
          method: task ? "PATCH" : "POST",
          body: JSON.stringify({
            text,
            assignee,
            is_complete: task?.is_complete || false,
          }),
        },
      );
      onChange(
        task
          ? tasks.map((t) => (t.id === task.id ? saved : t))
          : [...tasks, saved],
      );
      onSuccess(task ? "Action item updated." : "Action item added.");
      setEditing(null);
      setText("");
    } catch (e) {
      onError((e as Error).message);
    } finally {
      setBusy(false);
    }
  }
  async function toggle(task: Task) {
    setBusy(true);
    try {
      const saved = await api<Task>(`/api/action-items/${task.id}`, {
        method: "PATCH",
        body: JSON.stringify({ ...task, is_complete: !task.is_complete }),
      });
      onChange(tasks.map((t) => (t.id === task.id ? saved : t)));
      onSuccess(
        saved.is_complete ? "Action item completed." : "Action item reopened.",
      );
    } catch (e) {
      onError((e as Error).message);
    } finally {
      setBusy(false);
    }
  }
  async function remove(id: number) {
    setBusy(true);
    try {
      await api(`/api/action-items/${id}`, { method: "DELETE" });
      onChange(tasks.filter((t) => t.id !== id));
      onSuccess("Action item deleted.");
    } catch (e) {
      onError((e as Error).message);
    } finally {
      setBusy(false);
    }
  }
  function editor(task?: Task) {
    return (
      <form
        className="task-editor"
        onSubmit={(e) => {
          e.preventDefault();
          save(task);
        }}
      >
        <input
          required
          maxLength={1000}
          aria-label="Action item text"
          placeholder="What needs to happen?"
          value={text}
          onChange={(e) => setText(e.target.value)}
          autoFocus
        />
        <input
          maxLength={100}
          aria-label="Assignee"
          placeholder="Assignee (optional)"
          value={assignee}
          onChange={(e) => setAssignee(e.target.value)}
        />
        <button className="primary small" disabled={busy}>
          <Check size={14} /> Save
        </button>
        <button
          type="button"
          className="secondary small"
          onClick={() => setEditing(null)}
        >
          <X size={14} /> Cancel
        </button>
      </form>
    );
  }
  return (
    <>
      <div className="panel-section-title">
        <h3>Action items</h3>
        <span>
          {tasks.filter((t) => t.is_complete).length}/{tasks.length} complete
        </span>
      </div>
      <div className="tasks">
        {tasks.map((task) =>
          editing === task.id ? (
            <div key={task.id}>{editor(task)}</div>
          ) : (
            <div key={task.id} className="task">
              <input
                type="checkbox"
                aria-label={`Complete ${task.text}`}
                checked={task.is_complete}
                disabled={busy}
                onChange={() => toggle(task)}
              />
              <div>
                <p className={task.is_complete ? "completed" : ""}>
                  {task.text}
                </p>
                {task.assignee && (
                  <span className="task-assignee">{task.assignee}</span>
                )}
              </div>
              <button
                aria-label="Edit action item"
                disabled={busy}
                onClick={() => {
                  setEditing(task.id);
                  setText(task.text);
                  setAssignee(task.assignee);
                }}
              >
                <Pencil size={13} />
              </button>
              <button
                aria-label="Delete action item"
                disabled={busy}
                onClick={() => remove(task.id)}
              >
                <Trash2 size={13} />
              </button>
            </div>
          ),
        )}
      </div>
      {editing === 0 ? (
        editor()
      ) : (
        <button
          className="text-button add-task"
          onClick={() => {
            setEditing(0);
            setText("");
            setAssignee("");
          }}
        >
          <Plus size={15} /> Add action item
        </button>
      )}
    </>
  );
}
