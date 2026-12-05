"use client";

import Link from "next/link";
import { useAccount } from "@/app/users/AccountContext";

export default function NavBar() {
  const { currentUser, loading, logout } = useAccount();

  return (
    <header className="border-b border-gray-300 bg-white">
      <nav className="mx-auto flex max-w-[96rem] flex-wrap items-center gap-x-5 gap-y-2 px-4 py-3">
        <Link href="/" className="font-bold">Taiwu Build Planner</Link>
        <Link href="/" className="hover:underline">Home</Link>
        <Link href="/search" className="hover:underline">Search</Link>
        <Link href="/builds/new" className="hover:underline">New build</Link>
        {currentUser?.role === "ADMIN" && (
          <Link href="/admin/users" className="hover:underline">Users</Link>
        )}
        <div className="ml-auto flex items-center gap-4">
          {loading ? null : currentUser ? (
            <>
              <Link href="/profile" className="hover:underline">
                Profile ({currentUser.displayName || currentUser.username}
                {currentUser.role === "ADMIN" ? ", admin" : ""})
              </Link>
              <button
                type="button"
                onClick={logout}
                className="rounded border border-gray-400 px-3 py-1 hover:bg-gray-100"
              >
                Log out
              </button>
            </>
          ) : (
            <>
              <Link href="/login" className="hover:underline">Log in</Link>
              <Link href="/register" className="hover:underline">Register</Link>
            </>
          )}
        </div>
      </nav>
    </header>
  );
}
