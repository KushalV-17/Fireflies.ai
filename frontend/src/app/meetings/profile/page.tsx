"use client";
import { useEffect, useState } from "react";
import { api } from "@/lib/api";
export default function Profile() {
  const [user, setUser] = useState<{
    name: string;
    email: string;
    created_at: string;
  } | null>(null);
  useEffect(() => {
    api<typeof user>("/api/auth/me").then(setUser);
  }, []);
  return (
    <section className="profile-page">
      <h1>Your profile</h1>
      <p>Default demo user · Authentication Coming Soon</p>
      {user && (
        <dl>
          <dt>Name</dt>
          <dd>{user.name}</dd>
          <dt>Email</dt>
          <dd>{user.email}</dd>
          <dt>Account created</dt>
          <dd>{new Date(user.created_at).toLocaleDateString()}</dd>
        </dl>
      )}
    </section>
  );
}
