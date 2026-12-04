"use client";

import { useState, type FormEvent } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { errorMessage } from "@/app/lib/http";
import { signup } from "@/app/users/client";
import { useAccount } from "@/app/users/AccountContext";

export default function RegisterPage() {
  const router = useRouter();
  const { setCurrentUser } = useAccount();
  const [username, setUsername] = useState("");
  const [displayName, setDisplayName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  const onSubmit = async (event: FormEvent) => {
    event.preventDefault();
    setError("");
    if (!/^[A-Za-z0-9_]{3,30}$/.test(username)) {
      setError("Username must be 3 to 30 characters: letters, numbers or underscores only.");
      return;
    }
    if (password.length < 8) {
      setError("Password must be at least 8 characters.");
      return;
    }
    setBusy(true);
    try {
      setCurrentUser(await signup({ username, password, displayName, email }));
      router.push("/");
    } catch (e) {
      setError(errorMessage(e));
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="max-w-sm">
      <h1 className="text-2xl font-bold">Register</h1>
      <form onSubmit={onSubmit} className="mt-4 flex flex-col gap-3">
        <label htmlFor="username" className="flex flex-col gap-1">
          Username (cannot be changed later)
          <input
            id="username"
            value={username}
            onChange={(e) => setUsername(e.target.value)}
            placeholder="e.g. taiwu_fan"
            autoComplete="username"
            className="rounded border border-gray-400 px-2 py-1"
          />
        </label>
        <label htmlFor="display-name" className="flex flex-col gap-1">
          Display name (optional)
          <input
            id="display-name"
            value={displayName}
            onChange={(e) => setDisplayName(e.target.value)}
            placeholder="Name shown on your builds"
            className="rounded border border-gray-400 px-2 py-1"
          />
        </label>
        <label htmlFor="email" className="flex flex-col gap-1">
          Email (optional, kept private)
          <input
            id="email"
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="name@example.com"
            autoComplete="email"
            className="rounded border border-gray-400 px-2 py-1"
          />
        </label>
        <label htmlFor="password" className="flex flex-col gap-1">
          Password (at least 8 characters)
          <input
            id="password"
            type={showPassword ? "text" : "password"}
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="At least 8 characters"
            autoComplete="new-password"
            className="rounded border border-gray-400 px-2 py-1"
          />
        </label>
        <label htmlFor="show-password" className="flex items-center gap-2">
          <input
            id="show-password"
            type="checkbox"
            checked={showPassword}
            onChange={(e) => setShowPassword(e.target.checked)}
          />
          Show password
        </label>
        {error && <p role="alert" className="text-red-700">{error}</p>}
        <button type="submit" disabled={busy} className="rounded bg-gray-900 px-3 py-2 text-white disabled:opacity-60">
          {busy ? "Creating account..." : "Register"}
        </button>
      </form>
      <p className="mt-4">
        Already registered? <Link href="/login" className="underline">Log in</Link>
      </p>
    </div>
  );
}
