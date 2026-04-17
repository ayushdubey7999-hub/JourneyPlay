"use client";

import { FormEvent, useState } from "react";
import Link from "next/link";

import { useAppState } from "@/components/app-state-provider";
import { apiClient } from "@/lib/api-client";

type LoginFormProps = {
  nextPath: string;
  ssoError: string | null;
};

export function LoginForm({ nextPath, ssoError }: LoginFormProps) {
  const { setAuthToken, refresh } = useAppState();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError(null);
    setIsSubmitting(true);

    try {
      const result = await apiClient.auth.login({ email, password });
      setAuthToken(result.token);
      refresh();
      window.location.assign(nextPath);
    } catch (submitError) {
      if (submitError instanceof Error) {
        setError(submitError.message);
      } else {
        setError("Unable to sign in right now.");
      }
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <section className="section card stack">
      <h1 className="section-title">Login</h1>
      <p className="section-note">Sign in to access personalized bookings, partner tools, and admin operations.</p>

      {ssoError ? <p className="section-note">{ssoError}</p> : null}
      {error ? <p className="section-note">{error}</p> : null}

      <form className="form-shell stack" onSubmit={handleSubmit}>
        <div className="field">
          <label htmlFor="email">Email</label>
          <input
            id="email"
            type="email"
            autoComplete="email"
            value={email}
            onChange={(event) => setEmail(event.currentTarget.value)}
            required
          />
        </div>
        <div className="field">
          <label htmlFor="password">Password</label>
          <input
            id="password"
            type="password"
            autoComplete="current-password"
            value={password}
            onChange={(event) => setPassword(event.currentTarget.value)}
            required
          />
        </div>
        <div className="hero-actions">
          <button type="submit" className="primary" disabled={isSubmitting}>
            {isSubmitting ? "Signing in..." : "Sign in"}
          </button>
          <a href="/api/auth/login" className="button secondary">
            Continue with Manus SSO
          </a>
          <Link href="/travel" className="button secondary">
            Browse first
          </Link>
        </div>
      </form>
    </section>
  );
}
