"use client";
import { useRef, useState } from "react";
import {
  ChevronDown,
  FileText,
  Mic,
  Video,
  Sparkles,
  ListChecks,
  Bot,
  Users,
  Search,
  Plug,
  CalendarDays,
  BookOpen,
  Code,
  ShieldCheck,
} from "lucide-react";
import type { LucideIcon } from "lucide-react";
type Entry = { label: string; Icon: LucideIcon; href?: string };
type Group = { title: string; items: Entry[] };
const menus: Record<string, Group[]> = {
  Product: [
    {
      title: "CAPTURE",
      items: [
        { label: "Meeting library", Icon: Video, href: "/meetings" },
        { label: "Import transcript", Icon: FileText, href: "/meetings" },
        { label: "Speech-to-text", Icon: Mic },
      ],
    },
    {
      title: "MEETING NOTES",
      items: [
        { label: "Summaries", Icon: Sparkles, href: "#features" },
        {
          label: "Transcript search",
          Icon: Search,
          href: "/meetings?focus=search",
        },
        { label: "Action items", Icon: ListChecks, href: "#workflow" },
      ],
    },
    {
      title: "AUTOMATION",
      items: [
        { label: "Live meeting bot", Icon: Bot },
        { label: "Integrations", Icon: Plug },
        { label: "Calendar", Icon: CalendarDays },
      ],
    },
    {
      title: "WORKSPACE",
      items: [
        { label: "Demo profile", Icon: Users, href: "/meetings/profile" },
        { label: "Team & sharing", Icon: Users },
        { label: "Authentication", Icon: ShieldCheck },
      ],
    },
  ],
  Solutions: [
    {
      title: "MEETINGS",
      items: [
        { label: "Organize conversations", Icon: Video, href: "/meetings" },
        { label: "Find key moments", Icon: Search, href: "#workflow" },
      ],
    },
    {
      title: "FOLLOW UP",
      items: [
        { label: "Track action items", Icon: ListChecks, href: "#features" },
        {
          label: "Review summaries",
          Icon: FileText,
          href: "#workspace-preview",
        },
      ],
    },
    {
      title: "COLLABORATION",
      items: [
        { label: "Team workspaces", Icon: Users },
        { label: "Shared meetings", Icon: Users },
      ],
    },
  ],
  Integration: [
    {
      title: "VIDEO CONFERENCING",
      items: [
        { label: "Zoom", Icon: Video },
        { label: "Google Meet", Icon: Video },
      ],
    },
    {
      title: "PLANNING",
      items: [
        { label: "Calendar", Icon: CalendarDays },
        { label: "CRM", Icon: Plug },
      ],
    },
    {
      title: "AVAILABLE NOW",
      items: [{ label: "TXT & VTT import", Icon: FileText, href: "/meetings" }],
    },
  ],
  Resources: [
    {
      title: "LEARN",
      items: [
        {
          label: "Frequently asked questions",
          Icon: BookOpen,
          href: "#questions",
        },
        { label: "How it works", Icon: ListChecks, href: "#workflow" },
      ],
    },
    {
      title: "PROJECT",
      items: [
        {
          label: "Source code",
          Icon: Code,
          href: "https://github.com/KushalV-17/Fireflies.ai",
        },
        {
          label: "Setup guide",
          Icon: BookOpen,
          href: "https://github.com/KushalV-17/Fireflies.ai#readme",
        },
      ],
    },
  ],
};
export default function LandingNavigation({
  mobileOpen,
  closeMobile,
}: {
  mobileOpen: boolean;
  closeMobile: () => void;
}) {
  const [open, setOpen] = useState<string | null>(null);
  const [notice, setNotice] = useState("");
  const triggers = useRef<Record<string, HTMLButtonElement | null>>({});
  function close() {
    setOpen(null);
    setNotice("");
  }
  return (
    <nav
      className={
        "landing-links mega-navigation " + (mobileOpen ? "expanded" : "")
      }
      aria-label="Main navigation"
      onMouseLeave={close}
      onBlur={(e) => {
        if (!e.currentTarget.contains(e.relatedTarget as Node)) close();
      }}
      onKeyDown={(e) => {
        if (e.key === "Escape") {
          const previous = open;
          close();
          if (previous) triggers.current[previous]?.focus();
        }
      }}
    >
      {Object.keys(menus).map((label) => (
        <button
          ref={(el) => {
            triggers.current[label] = el;
          }}
          className="mega-trigger"
          key={label}
          aria-expanded={open === label}
          aria-controls={"mega-" + label.toLowerCase()}
          onMouseEnter={() => {
            if (window.matchMedia("(hover: hover)").matches) {
              setOpen(label);
              setNotice("");
            }
          }}
          onClick={() => {
            setOpen(open === label ? null : label);
            setNotice("");
          }}
        >
          {label}
          <ChevronDown size={13} />
        </button>
      ))}
      {open && (
        <div className="mega-panel" id={"mega-" + open.toLowerCase()}>
          <div className="mega-columns">
            {menus[open].map((group) => (
              <section key={group.title}>
                <h2>{group.title}</h2>
                {group.items.map(({ label, Icon, href }) =>
                  href ? (
                    <a
                      key={label}
                      href={href}
                      onClick={() => {
                        close();
                        closeMobile();
                      }}
                    >
                      <span className="mega-icon">
                        <Icon />
                      </span>
                      <span>{label}</span>
                    </a>
                  ) : (
                    <button
                      key={label}
                      onClick={() => setNotice(label + " — Coming Soon")}
                    >
                      <span className="mega-icon">
                        <Icon />
                      </span>
                      <span>
                        {label}
                        <small>Coming Soon</small>
                      </span>
                    </button>
                  ),
                )}
              </section>
            ))}
          </div>
          {notice && (
            <div role="status" className="mega-notice">
              {notice}
              <button
                aria-label="Dismiss menu notice"
                onClick={() => setNotice("")}
              >
                ×
              </button>
            </div>
          )}
        </div>
      )}
    </nav>
  );
}
