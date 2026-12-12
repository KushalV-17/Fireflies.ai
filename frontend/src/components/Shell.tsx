"use client";
import Link from "next/link";
import Brand from "./Brand";
import { usePathname } from "next/navigation";
import { useState } from "react";
import {
  NotebookText,
  Search,
  Settings,
  Plug,
  Users,
  ChevronDown,
  Sparkles,
  CircleHelp,
  Menu,
  X,
} from "lucide-react";
export default function Shell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const [notice, setNotice] = useState("");
  const [open, setOpen] = useState(false);
  if (pathname === "/" || pathname === "/meetings") return <>{children}</>;
  return (
    <>
      <aside className={`sidebar ${open ? "open" : ""}`}>
        <div className="brand">
          <Brand />
        </div>
        <button
          className="workspace"
          onClick={() =>
            setNotice("You are in the default personal workspace.")
          }
        >
          <span className="workspace-avatar">K</span>
          <span>
            My workspace<small>Personal workspace</small>
          </span>
          <ChevronDown size={15} />
        </button>
        <div className="nav-caption">WORKSPACE</div>
        <nav>
          <Link
            href="/meetings"
            className={pathname.startsWith("/meetings") ? "selected" : ""}
            onClick={() => setOpen(false)}
          >
            <NotebookText size={18} /> My meetings
          </Link>
          <Link
            href="/meetings?focus=search"
            onClick={(event) => {
              setOpen(false);
              if (pathname === "/meetings") {
                event.preventDefault();
                document.getElementById("meeting-search")?.focus();
              }
            }}
          >
            <Search size={18} /> Search meetings
          </Link>
          <button
            onClick={() => setNotice("Team collaboration is coming soon.")}
          >
            <Users size={18} /> Team
          </button>
          <button
            onClick={() =>
              setNotice("Calendar and call integrations are coming soon.")
            }
          >
            <Plug size={18} /> Integrations
          </button>
          <button
            onClick={() => setNotice("Workspace settings are coming soon.")}
          >
            <Settings size={18} /> Settings
          </button>
        </nav>
        <div className="sidebar-bottom">
          <div className="workspace-note">
            <Sparkles size={20} />
            <strong>A little clarity goes a long way</strong>
            <p>Turn every conversation into a clear next step.</p>
            <span>YOUR MEETING WORKSPACE</span>
          </div>
          <button
            onClick={() =>
              setNotice(
                "Create a meeting with a pasted transcript, then explore the summary and transcript.",
              )
            }
            className="help"
          >
            <CircleHelp size={17} /> Help & getting started
          </button>
          <button
            className="profile"
            onClick={() =>
              setNotice(
                "Signed in as the default demo user. Authentication is coming soon.",
              )
            }
          >
            <span className="avatar purple">K</span>
            <span>
              Kushal<small>Personal account</small>
            </span>
            <ChevronDown size={15} />
          </button>
        </div>
      </aside>
      <div className="mobile-bar">
        <button aria-label="Toggle navigation" onClick={() => setOpen(!open)}>
          <Menu />
        </button>
        <strong>✳ fireflies.ai</strong>
      </div>
      <main className="main">{children}</main>
      {notice && (
        <div className="toast" role="status">
          <span>{notice}</span>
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
