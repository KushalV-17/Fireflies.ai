"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
import {
  UserRound,
  Mail,
  CalendarDays,
  ShieldCheck,
  ArrowLeft,
  Layers,
} from "lucide-react";
import { api } from "@/lib/api";

type ProfileData = { name: string; email: string; created_at: string };
export default function Profile() {
  const [user, setUser] = useState<ProfileData | null>(null);
  const [error, setError] = useState("");
  const [attempt, setAttempt] = useState(0);
  useEffect(() => {
    let active = true;
    api<ProfileData>("/api/auth/me")
      .then((data) => {
        if (active) {
          setUser(data);
          setError("");
        }
      })
      .catch((err) => {
        if (active) setError(err.message);
      });
    return () => {
      active = false;
    };
  }, [attempt]);
  return (
    <section className="profile-page">
      <div className="profile-container">
        <Link className="nb-back-link" href="/meetings">
          <ArrowLeft size={15} />
          Back to meetings
        </Link>
        <h1>Your profile</h1>
        <p className="profile-intro">Your account and workspace details.</p>
        {error ? (
          <div className="profile-card profile-message" role="alert">
            <p>{error}</p>
            <button
              className="secondary"
              onClick={() => setAttempt((value) => value + 1)}
            >
              Try again
            </button>
          </div>
        ) : !user ? (
          <div className="profile-card profile-message" role="status">
            Loading your profile…
          </div>
        ) : (
          <article className="profile-card" aria-label="Account details">
            <div className="profile-card-cover" aria-hidden="true" />
            <header className="profile-identity">
              <span className="profile-symbol">
                <UserRound size={30} />
              </span>
              <div>
                <h2>{user.name}</h2>
                <p>Personal workspace</p>
              </div>
            </header>
            <dl className="profile-fields">
              <div>
                <dt>
                  <Mail size={17} />
                  Email address
                </dt>
                <dd>{user.email}</dd>
              </div>
              <div>
                <dt>
                  <CalendarDays size={17} />
                  Account created
                </dt>
                <dd>
                  {new Date(user.created_at).toLocaleDateString("en-US", {
                    month: "long",
                    day: "numeric",
                    year: "numeric",
                  })}
                </dd>
              </div>
              <div>
                <dt>
                  <Layers size={17} />
                  Workspace
                </dt>
                <dd>Demo workspace</dd>
              </div>
            </dl>
            <footer className="profile-auth">
              <ShieldCheck size={20} />
              <div>
                <h3>Authentication</h3>
                <p>You’re using the default demo profile.</p>
              </div>
              <span>Coming Soon</span>
            </footer>
          </article>
        )}
      </div>
    </section>
  );
}
