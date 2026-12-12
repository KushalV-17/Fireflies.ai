"use client";
import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { api } from "@/lib/api";
export default function AuthForm({ signup = false }: { signup?: boolean }) {
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const router = useRouter();
  return (
    <main className="nb auth-page">
      <form
        className="auth-card"
        onSubmit={async (e) => {
          e.preventDefault();
          const data = new FormData(e.currentTarget);
          setBusy(true);
          setError("");
          try {
            await api("/api/auth/" + (signup ? "signup" : "signin"), {
              method: "POST",
              body: JSON.stringify(Object.fromEntries(data)),
            });
            router.replace("/meetings");
          } catch (err) {
            setError((err as Error).message);
          } finally {
            setBusy(false);
          }
        }}
      >
        <Link href="/">fireflies.ai</Link>
        <h1>{signup ? "Create your account" : "Welcome back"}</h1>
        {signup && (
          <label>
            Name
            <input
              name="name"
              placeholder="Alex Morgan"
              required
              maxLength={100}
              autoComplete="name"
            />
          </label>
        )}
        <label>
          Email
          <input
            name="email"
            type="email"
            required
            maxLength={254}
            autoComplete="email"
          />
        </label>
        <label>
          Password
          <input
            name="password"
            type="password"
            required
            minLength={8}
            maxLength={128}
            autoComplete={signup ? "new-password" : "current-password"}
          />
        </label>
        {signup && <p>Use at least 8 characters.</p>}
        {error && <p role="alert">{error}</p>}
        <button className="nb-capture" disabled={busy}>
          {busy ? "Please wait…" : signup ? "Sign up" : "Sign in"}
        </button>
        <p>
          {signup ? "Already have an account?" : "New here?"}{" "}
          <Link href={signup ? "/signin" : "/signup"}>
            {signup ? "Sign in" : "Sign up"}
          </Link>
        </p>
      </form>
    </main>
  );
}
