"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { tEn } from "@/app/i18n/labels";
import { formatDate } from "@/app/lib/format";
import { errorMessage } from "@/app/lib/http";
import { useAccount } from "@/app/users/AccountContext";
import {
  deleteUser,
  fetchAllUsers,
  updateUserBan,
  updateUserRole,
  type AdminUserRow,
} from "@/app/users/client";

export default function Page() {
  const router = useRouter();
  const { currentUser, loading } = useAccount();

  useEffect(() => {
    if (!loading && !currentUser) router.replace("/login?next=/admin/users");
  }, [loading, currentUser, router]);

  if (loading || !currentUser) return <p>{tEn("admin.loading")}</p>;

  if (currentUser.role !== "ADMIN") {
    return (
      <div>
        <h1 className="text-2xl font-bold">{tEn("admin.title")}</h1>
        <p role="alert" className="mt-2 text-red-700">{tEn("admin.only")}</p>
        <Link href="/" className="mt-3 inline-block underline">{tEn("admin.backHome")}</Link>
      </div>
    );
  }

  return <UsersTable key={currentUser.id} myId={currentUser.id} />;
}

function UsersTable({ myId }: { myId: number }) {
  const [users, setUsers] = useState<AdminUserRow[] | null>(null);
  const [loadError, setLoadError] = useState("");
  const [rowErrors, setRowErrors] = useState<Record<number, string>>({});
  const [busyId, setBusyId] = useState<number | null>(null);
  const [confirmId, setConfirmId] = useState<number | null>(null);

  useEffect(() => {
    let active = true;
    fetchAllUsers()
      .then((data) => active && setUsers(data))
      .catch((e) => active && setLoadError(errorMessage(e)));
    return () => {
      active = false;
    };
  }, []);

  const runRowAction = async (id: number, action: () => Promise<void>) => {
    setBusyId(id);
    setRowErrors((errors) => ({ ...errors, [id]: "" }));
    try {
      await action();
    } catch (e) {
      setRowErrors((errors) => ({ ...errors, [id]: errorMessage(e) }));
    } finally {
      setBusyId(null);
    }
  };

  const patchRow = (id: number, patch: Partial<AdminUserRow>) =>
    setUsers((rows) => rows?.map((row) => (row.id === id ? { ...row, ...patch } : row)) ?? rows);

  const onRole = (row: AdminUserRow, role: "USER" | "ADMIN") =>
    runRowAction(row.id, async () => {
      const updated = await updateUserRole(row.id, role);
      patchRow(row.id, { role: updated.role });
    });

  const onBan = (row: AdminUserRow) =>
    runRowAction(row.id, async () => {
      const updated = await updateUserBan(row.id, !row.isBanned);
      patchRow(row.id, { isBanned: Boolean(updated.isBanned) });
    });

  const onDelete = (row: AdminUserRow) =>
    runRowAction(row.id, async () => {
      await deleteUser(row.id);
      setConfirmId(null);
      setUsers((rows) => rows?.filter((r) => r.id !== row.id) ?? rows);
    });

  if (loadError) {
    return (
      <div>
        <h1 className="text-2xl font-bold">{tEn("admin.title")}</h1>
        <p role="alert" className="mt-2 text-red-700">{loadError}</p>
      </div>
    );
  }
  if (!users) return <p>{tEn("admin.loading")}</p>;

  const th = "px-3 py-2 font-semibold";
  const td = "px-3 py-2 align-top";
  const button = "rounded border px-2 py-1 text-sm disabled:opacity-50";

  return (
    <div>
      <div className="flex flex-wrap items-baseline justify-between gap-2">
        <h1 className="text-2xl font-bold">{tEn("admin.title")}</h1>
        <p className="text-gray-600 tabular-nums">
          {users.length} {tEn("admin.count")}
        </p>
      </div>
      <p className="mt-1 text-sm text-gray-600">{tEn("admin.deleteHint")}</p>

      <div className="mt-4 overflow-x-auto rounded border border-gray-300 bg-white">
        <table className="w-full min-w-[56rem] text-left">
          <thead className="border-b border-gray-300 bg-gray-50">
            <tr>
              <th className={th}>{tEn("admin.username")}</th>
              <th className={th}>{tEn("admin.displayName")}</th>
              <th className={th}>{tEn("admin.email")}</th>
              <th className={th}>{tEn("admin.role")}</th>
              <th className={th}>{tEn("admin.status")}</th>
              <th className={`${th} text-right`}>{tEn("admin.builds")}</th>
              <th className={th}>{tEn("admin.joined")}</th>
              <th className={th}>{tEn("admin.actions")}</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-200">
            {users.map((row) => {
              const isMe = row.id === myId;
              const busy = busyId === row.id;
              const disabled = isMe || busy;
              return (
                <tr key={row.id} className={row.isBanned ? "bg-red-50" : undefined}>
                  <td className={td}>
                    <Link href={`/profile/${row.id}`} className="text-blue-700 underline">
                      {row.username}
                    </Link>
                    {isMe && <span className="ml-1 text-sm text-gray-600">{tEn("admin.you")}</span>}
                  </td>
                  <td className={td}>{row.displayName || "—"}</td>
                  <td className={`${td} break-all`}>{row.email || "—"}</td>
                  <td className={td}>
                    <label htmlFor={`role-${row.id}`} className="sr-only">
                      {tEn("admin.role")} {row.username}
                    </label>
                    <select
                      id={`role-${row.id}`}
                      value={row.role}
                      disabled={disabled}
                      onChange={(e) => onRole(row, e.target.value as "USER" | "ADMIN")}
                      className="rounded border border-gray-400 bg-white px-2 py-1 disabled:opacity-60"
                    >
                      <option value="USER">{tEn("admin.roleUser")}</option>
                      <option value="ADMIN">{tEn("admin.roleAdmin")}</option>
                    </select>
                  </td>
                  <td className={td}>
                    {row.isBanned ? (
                      <span className="font-medium text-red-700">{tEn("admin.banned")}</span>
                    ) : (
                      <span className="text-green-700">{tEn("admin.active")}</span>
                    )}
                  </td>
                  <td className={`${td} text-right tabular-nums`}>{row.buildCount}</td>
                  <td className={`${td} whitespace-nowrap`}>{formatDate(row.createdAt)}</td>
                  <td className={td}>
                    <div className="flex flex-wrap gap-2">
                      <button
                        type="button"
                        disabled={disabled}
                        onClick={() => onBan(row)}
                        className={`${button} border-gray-400 hover:bg-gray-100`}
                      >
                        {row.isBanned ? tEn("admin.unban") : tEn("admin.ban")}
                      </button>
                      {confirmId === row.id ? (
                        <>
                          <button
                            type="button"
                            disabled={disabled}
                            onClick={() => onDelete(row)}
                            className={`${button} border-red-700 bg-red-700 text-white hover:bg-red-800`}
                          >
                            {tEn("admin.confirmDelete")}
                          </button>
                          <button
                            type="button"
                            disabled={busy}
                            onClick={() => setConfirmId(null)}
                            className={`${button} border-gray-400 hover:bg-gray-100`}
                          >
                            {tEn("admin.cancel")}
                          </button>
                        </>
                      ) : (
                        <button
                          type="button"
                          disabled={disabled}
                          onClick={() => setConfirmId(row.id)}
                          className={`${button} border-red-400 text-red-700 hover:bg-red-50`}
                        >
                          {tEn("admin.delete")}
                        </button>
                      )}
                    </div>
                    {rowErrors[row.id] && (
                      <p role="alert" className="mt-1 text-sm text-red-700">{rowErrors[row.id]}</p>
                    )}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}
