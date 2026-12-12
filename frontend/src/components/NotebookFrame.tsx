"use client";
import { useState, type ReactNode } from "react";
import Link from "next/link";
import {
  House,
  Video,
  CalendarPlus,
  Sparkles,
  ChartNoAxesColumn,
  Bot,
  Zap,
  UserPlus,
  Download,
  Layers,
  Settings,
  Search,
  Hash,
  Folders,
  Upload,
  Plus,
  Bell,
  ChevronDown,
  X,
  Menu,
  ArrowRight,
} from "lucide-react";

type Props = {
  children: ReactNode;
  capture: () => void;
  search: () => void;
  section: string;
  select: (section: string) => void;
  notify: (message: string) => void;
};
export default function NotebookFrame({
  children,
  capture,
  search,
  section,
  select,
  notify,
}: Props) {
  const [banner, setBanner] = useState(true);
  const [drawer, setDrawer] = useState(false);
  const [filter, setFilter] = useState("");
  const channels = [
    { name: "My Meetings", Icon: Hash },
    { name: "All Meetings", Icon: Folders },
    { name: "Voice Agent Meetings", Icon: Bot },
    { name: "Uploads", Icon: Upload },
  ];
  const rail = [
    { label: "Scheduler", Icon: CalendarPlus },
    { label: "AI skills", Icon: Sparkles },
    { label: "Analytics", Icon: ChartNoAxesColumn },
    { label: "Voice agents", Icon: Bot },
    { label: "Integrations", Icon: Zap },
    { label: "Invite teammates", Icon: UserPlus },
    { label: "Downloads", Icon: Download },
    { label: "Apps", Icon: Layers },
    { label: "Settings", Icon: Settings },
  ];
  function choose(name: string) {
    setDrawer(false);
    if (name === "Uploads") capture();
    else select(name);
  }
  return (
    <div className="nb">
      {banner && (
        <div className="nb-sale">
          <Bot size={20} /> <strong>BLACK FRIDAY</strong>
          <span>Your all-in-one AI teammate</span>
          <em>FLAT 30% OFF</em>
          <button
            onClick={() =>
              notify("Subscriptions are unavailable in this local workspace.")
            }
          >
            Subscribe Now <ArrowRight size={16} />
          </button>
          <button
            className="nb-dismiss"
            aria-label="Dismiss banner"
            onClick={() => setBanner(false)}
          >
            <X />
          </button>
        </div>
      )}
      <div className="nb-body">
        <aside className="nb-rail" aria-label="Workspace navigation">
          <button
            className="nb-avatar"
            title="Personal workspace"
            onClick={() => notify("Kushal’s personal workspace")}
          >
            K
          </button>
          <Link title="Home" href="/">
            <House />
          </Link>
          <button
            className="current"
            title="Meetings"
            onClick={() => choose("My Meetings")}
          >
            <Video />
          </button>
          {rail.map(({ label, Icon }) => (
            <button
              key={label}
              title={label}
              onClick={() =>
                notify(label + " is unavailable in this local workspace.")
              }
            >
              <Icon />
            </button>
          ))}
        </aside>
        {drawer && (
          <button
            className="nb-backdrop"
            aria-label="Close navigation"
            onClick={() => setDrawer(false)}
          />
        )}
        <aside
          aria-label="Meeting channels"
          className={"nb-channels " + (drawer ? "shown" : "")}
        >
          <div className="nb-channel-search">
            <label>
              <Search />
              <input
                placeholder="Search channels"
                aria-label="Search channels"
                value={filter}
                onChange={(e) => setFilter(e.target.value)}
              />
            </label>
          </div>
          <div className="nb-links">
            {channels
              .filter((c) =>
                c.name.toLowerCase().includes(filter.toLowerCase()),
              )
              .map(({ name, Icon }) => (
                <button
                  key={name}
                  className={section === name ? "active" : ""}
                  onClick={() => choose(name)}
                >
                  <Icon />
                  {name}
                  {name === "Uploads" && <small>NEW</small>}
                </button>
              ))}
          </div>
          <div className="nb-channel-info">
            All channels
            <div>
              <Hash size={21} />
              <p>Create channels to organize your conversations</p>
              <button
                className="nb-btn"
                onClick={() =>
                  notify(
                    "Channel creation is unavailable in this personal workspace.",
                  )
                }
              >
                <Plus />
                Channel
              </button>
            </div>
          </div>
        </aside>
        <main className="nb-main">
          <header className="nb-header">
            <button
              className="nb-menu"
              aria-label="Open channels"
              onClick={() => setDrawer(true)}
            >
              <Menu />
            </button>
            <h1>Meetings</h1>
            <button aria-label="Find meetings" onClick={search}>
              <Search />
            </button>
            <span className="nb-quota">
              <b>3</b> Free meetings
            </span>
            <button
              className="nb-upgrade"
              onClick={() =>
                notify("Subscriptions are unavailable in this local workspace.")
              }
            >
              Upgrade
            </button>
            <button
              className="nb-bell"
              title="Notifications"
              onClick={() => notify("No new notifications.")}
            >
              <Bell />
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
