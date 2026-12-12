"use client";
import {
  createContext,
  useContext,
  useEffect,
  useState,
  type ReactNode,
} from "react";
import { usePathname, useRouter } from "next/navigation";
import { X } from "lucide-react";
import NotebookFrame from "./NotebookFrame";
import { api } from "@/lib/api";
import MeetingForm from "./MeetingForm";

type Workspace = {
  section: string;
  searchOpen: boolean;
  setSearchOpen: (value: boolean) => void;
  capture: () => void;
  notify: (message: string) => void;
};
const WorkspaceContext = createContext<Workspace | null>(null);
export function useWorkspace() {
  const workspace = useContext(WorkspaceContext);
  if (!workspace) throw new Error("Missing meetings layout");
  return workspace;
}
export default function Shell({ children }: { children: ReactNode }) {
  const router = useRouter();
  const pathname = usePathname();
  const section = "My Meetings";
  const [user, setUser] = useState<{ name: string } | null>(null);
  const [authError, setAuthError] = useState("");
  useEffect(() => {
    api<{ name: string }>("/api/auth/me")
      .then(setUser)
      .catch((e) => {
        setAuthError(e.message);
        router.replace("/signin");
      });
  }, [router]);
  const selection = 0;
  const [searchOpen, setSearchOpen] = useState(false);
  const [create, setCreate] = useState(false);
  const [notice, notify] = useState("");
  function library() {
    if (pathname !== "/meetings") router.push("/meetings");
  }
  function capture() {
    setCreate(true);
  }
  if (!user)
    return (
      <div className="nb">
        <p>{authError || "Loading your workspace…"}</p>
      </div>
    );
  return (
    <NotebookFrame
      user={user}
      signout={async () => {
        await api("/api/auth/signout", { method: "POST" });
        router.replace("/signin");
        router.refresh();
      }}
      capture={capture}
      search={() => {
        setSearchOpen(true);
        library();
        document.getElementById("meeting-search")?.focus();
      }}
    >
      <WorkspaceContext.Provider
        key={selection}
        value={{ section, searchOpen, setSearchOpen, capture, notify }}
      >
        {children}
      </WorkspaceContext.Provider>
      {notice && (
        <div className="toast" role="status">
          {notice}
          <button aria-label="Dismiss notification" onClick={() => notify("")}>
            <X size={16} />
          </button>
        </div>
      )}
      {create && (
        <MeetingForm
          onClose={() => setCreate(false)}
          onSaved={(meeting) => {
            setCreate(false);
            router.push(`/meetings/${meeting.id}`);
          }}
        />
      )}
    </NotebookFrame>
  );
}
