"use client";

import { Suspense, useState, type FormEvent } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { errorMessage } from "@/app/lib/http";
import { signin } from "@/app/users/client";
import { useAccount } from "@/app/users/AccountContext";

export default function LoginPage() {
  return (
    <Suspense fallback={null}>
      <LoginForm />
    </Suspense>
  );
}

const safeNext = (value: string | null) =>
  value && value.startsWith("/") && !value.startsWith("//") ? value : "/";

function LoginForm() {
  const router = useRouter();
  const next = safeNext(useSearchParams().get("next"));
  const { setCurrentUser } = useAccount();
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  const onSubmit = async (event: FormEvent) => {
    event.preventDefault();
    setError("");
    setBusy(true);
    try {
      setCurrentUser(await signin(username, password));
      router.push(next);
    } catch (e) {
      setError(errorMessage(e));
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="max-w-sm">
      <h1 className="text-2xl font-bold">Log in</h1>
      <form onSubmit={onSubmit} className="mt-4 flex flex-col gap-3">
        <label htmlFor="username" className="flex flex-col gap-1">
          Username
          <input
            id="username"
            value={username}
            onChange={(e) => setUsername(e.target.value)}
            placeholder="Your username"
            autoComplete="username"
            className="rounded border border-gray-400 px-2 py-1"
          />
        </label>
        <label htmlFor="password" className="flex flex-col gap-1">
          Password
          <input
            id="password"
            type={showPassword ? "text" : "password"}
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="Your password"
            autoComplete="current-password"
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
          {busy ? "Logging in..." : "Log in"}
        </button>
      </form>
      <p className="mt-4">
        No account yet? <Link href="/register" className="underline">Register</Link>
      </p>
    </div>
  );
}
