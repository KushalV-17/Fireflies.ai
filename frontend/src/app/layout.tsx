import type { Metadata } from "next";
import "./globals.css";
import "./workspace-theme.css";
import "./landing.css";
import "./notebook.css";
import Shell from "@/components/Shell";
export const metadata: Metadata = {
  title: "Fireflies • Meeting workspace",
  description:
    "Your meetings, connected. Explore transcripts, decisions, and next steps.",
};
export default function Layout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>
        <Shell>{children}</Shell>
      </body>
    </html>
  );
}
