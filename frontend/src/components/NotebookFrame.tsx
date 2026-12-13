"use client";
import Link from "next/link";
import { createPortal } from "react-dom";
import { usePathname } from "next/navigation";
import { useState, useId, type ReactNode } from "react";
import {
  House,
  UserRound,
  Video,
  Search,
  Plus,
  Menu,
  X,
  Hash,
  Upload,
  Bot,
  Mic,
  Layers,
  Users,
  ShieldCheck,
  ChevronDown,
} from "lucide-react";

const upcoming = [
  { label: "Live meeting bot", Icon: Bot },
  { label: "Speech-to-text", Icon: Mic },
  { label: "Integrations", Icon: Layers },
  { label: "Team & sharing", Icon: Users },
  { label: "Authentication", Icon: ShieldCheck },
];
export default function NotebookFrame({
  children,
  capture,
  search,
  user,
  notify,
}: {
  children: ReactNode;
  capture: () => void;
  search: () => void;
  user: { name: string };
  notify: (message: string) => void;
}) {
  const tooltipId = useId();
  const [tooltip, setTooltip] = useState<{
    label: string;
    left: number;
    top: number;
  } | null>(null);
  function showTooltip(target: EventTarget | null) {
    const element = (target as Element | null)?.closest<HTMLElement>(
      "[data-tooltip]",
    );
    if (!element) {
      setTooltip(null);
      return;
    }
    const rect = element.getBoundingClientRect();
    setTooltip({
      label: element.dataset.tooltip || "",
      left: rect.right + 10,
      top: Math.min(
        window.innerHeight - 28,
        Math.max(24, rect.top + rect.height / 2),
      ),
    });
  }
  const pathname = usePathname();
  const [drawer, setDrawer] = useState(false);
  const profile = pathname === "/meetings/profile";
  const showMeetingSidebar =
    pathname === "/meetings" || /^\/meetings\/\d+$/.test(pathname);
  const initials = user.name
    .split(" ")
    .map((word) => word[0])
    .slice(0, 2)
    .join("");
  function comingSoon(label: string) {
    setDrawer(false);
    notify(label + " — Coming Soon");
  }
  function importTranscript() {
    setDrawer(false);
    capture();
  }
  return (
    <div className="nb">
      {tooltip &&
        createPortal(
          <div
            id={tooltipId}
            role="tooltip"
            className="rail-tooltip"
            style={{ left: tooltip.left, top: tooltip.top }}
          >
            {tooltip.label}
          </div>,
          document.body,
        )}
      <div className="nb-body">
        <aside
          className="nb-rail"
          aria-label="Workspace navigation"
          onMouseOver={(e) => showTooltip(e.target)}
          onMouseLeave={() => setTooltip(null)}
          onFocus={(e) => showTooltip(e.target)}
          onBlur={() => setTooltip(null)}
          onScroll={() => setTooltip(null)}
          onClick={() => setTooltip(null)}
          onKeyDown={(e) => {
            if (e.key === "Escape") setTooltip(null);
          }}
        >
          <Link
            className={"nb-avatar " + (profile ? "current" : "")}
            aria-current={profile ? "page" : undefined}
            data-tooltip={user.name + " · Profile"}
            aria-label={user.name + " · Profile"}
            href="/meetings/profile"
          >
            {initials}
          </Link>
          <Link data-tooltip="Home" aria-label="Home" href="/">
            <House />
          </Link>
          <Link
            data-tooltip="Meetings"
            aria-label="Meetings"
            className={!profile ? "current" : ""}
            href="/meetings"
          >
            <Video />
          </Link>
          <div className="nb-rail-divider" />
          {upcoming.map(({ label, Icon }) => (
            <button
              key={label}
              data-tooltip={label + " — Coming Soon"}
              aria-label={label + " — Coming Soon"}
              onClick={() => comingSoon(label)}
            >
              <Icon />
            </button>
          ))}
          <Link
            className={"nb-rail-profile " + (profile ? "current" : "")}
            href="/meetings/profile"
            data-tooltip="Profile"
            aria-label="Profile"
            aria-current={profile ? "page" : undefined}
          >
            <UserRound />
          </Link>
        </aside>
        {showMeetingSidebar && drawer && (
          <button
            className="nb-backdrop"
            aria-label="Close navigation"
            onClick={() => setDrawer(false)}
          />
        )}
        {showMeetingSidebar && (
          <aside
            className={"nb-channels " + (drawer ? "shown" : "")}
            aria-label="Workspace sidebar"
          >
            <div className="nb-workspace-heading">
              <span>Personal workspace</span>
              <button
                title="Close sidebar"
                className="nb-close-sidebar"
                onClick={() => setDrawer(false)}
              >
                <X size={16} />
              </button>
            </div>
            <div className="nb-links">
              <button className="nb-sidebar-capture" onClick={importTranscript}>
                <Plus />
                Add meeting
              </button>
              <Link
                href="/meetings"
                aria-current={!profile ? "page" : undefined}
                className={!profile ? "active" : ""}
                onClick={() => setDrawer(false)}
              >
                <Hash />
                My Meetings
              </Link>
              <button
                onClick={() => {
                  setDrawer(false);
                  search();
                }}
              >
                <Search />
                Search meetings
              </button>
              <button onClick={importTranscript}>
                <Upload />
                Import transcript
              </button>
            </div>
            <div className="nb-sidebar-bottom">
              <p>Demo workspace</p>
            </div>
          </aside>
        )}
        <main className="nb-main">
          <header className="nb-header">
            {showMeetingSidebar && (
              <button
                className="nb-menu"
                aria-label="Open navigation"
                onClick={() => setDrawer(true)}
              >
                <Menu />
              </button>
            )}
            <h1>{profile ? "Profile" : "Meetings"}</h1>
            <button aria-label="Find meetings" onClick={search}>
              <Search />
            </button>
            <button className="nb-capture" onClick={capture}>
              <Video />
              Capture
              <ChevronDown size={14} />
            </button>
          </header>
          {children}
        </main>
      </div>
    </div>
  );
}
