"use client";
import Link from "next/link";
import { House, Video, Search, Plus, UserRound, LogOut } from "lucide-react";
import type { ReactNode } from "react";
export default function NotebookFrame({
  children,
  capture,
  search,
  user,
  signout,
}: {
  children: ReactNode;
  capture: () => void;
  search: () => void;
  user: { name: string };
  signout: () => void;
}) {
  return (
    <div className="nb">
      <div className="nb-body">
        <aside className="nb-rail" aria-label="Workspace navigation">
          <Link title="Home" href="/">
            <House />
          </Link>
          <Link title="Meetings" href="/meetings">
            <Video />
          </Link>
          <Link title="Profile" href="/meetings/profile">
            <UserRound />
          </Link>
          <button title="Sign out" onClick={signout}>
            <LogOut />
          </button>
        </aside>
        <aside className="nb-channels">
          <div className="nb-channel-search">{user.name}</div>
          <div className="nb-links">
            <Link href="/meetings" className="active">
              My Meetings
            </Link>
            <button onClick={capture}>
              <Plus />
              Import transcript
            </button>
            <Link href="/meetings/profile">
              <UserRound />
              Profile
            </Link>
          </div>
        </aside>
        <main className="nb-main">
          <header className="nb-header">
            <h1>Meetings</h1>
            <button aria-label="Find meetings" onClick={search}>
              <Search />
            </button>
            <Link title="Profile" href="/meetings/profile">
              <UserRound />
            </Link>
            <button className="nb-capture" onClick={capture}>
              <Plus />
              Add meeting
            </button>
          </header>
          {children}
        </main>
      </div>
    </div>
  );
}
