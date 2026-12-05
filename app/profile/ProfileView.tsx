"use client";

import { useEffect, useState, type FormEvent, type ReactNode } from "react";
import Link from "next/link";
import ItemIcon from "@/app/components/ItemIcon";
import { fetchBuildsByOwner, type Build } from "@/app/builds/client";
import { fetchFavoriteItems, type FavoriteItem } from "@/app/favorites/client";
import { kindLabel } from "@/app/i18n/gameTerms";
import { t } from "@/app/i18n/labels";
import { formatDate } from "@/app/lib/format";
import { errorMessage } from "@/app/lib/http";
import { fetchSavedBuilds, type SavedBuild } from "@/app/saved-builds/client";
import { useAccount } from "@/app/users/AccountContext";
import { fetchUserProfile, updateUserProfile, type UserProfile } from "@/app/users/client";

type Group<T> = { items: T[]; loading: boolean; error: string };

const emptyGroup = <T,>(): Group<T> => ({ items: [], loading: true, error: "" });

export default function ProfileView({ userId }: { userId: number }) {
  const { currentUser, setCurrentUser } = useAccount();
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [status, setStatus] = useState<"loading" | "ready" | "notFound" | "error">("loading");
  const [loadError, setLoadError] = useState("");
  const [builds, setBuilds] = useState<Group<Build>>(emptyGroup);
  const [saved, setSaved] = useState<Group<SavedBuild>>(emptyGroup);
  const [favorites, setFavorites] = useState<Group<FavoriteItem>>(emptyGroup);
  const [editing, setEditing] = useState(false);

  const isMe = currentUser?.id === userId;

  useEffect(() => {
    let active = true;
    fetchUserProfile(userId)
      .then((data) => {
        if (!active) return;
        setProfile(data);
        setStatus("ready");
      })
      .catch((e) => {
        if (!active) return;
        if (e?.response?.status === 404) {
          setStatus("notFound");
        } else {
          setLoadError(errorMessage(e));
          setStatus("error");
        }
      });
    fetchBuildsByOwner(userId)
      .then((items) => active && setBuilds({ items, loading: false, error: "" }))
      .catch((e) => active && setBuilds({ items: [], loading: false, error: errorMessage(e) }));
    fetchSavedBuilds(userId)
      .then((items) => active && setSaved({ items, loading: false, error: "" }))
      .catch((e) => active && setSaved({ items: [], loading: false, error: errorMessage(e) }));
    fetchFavoriteItems(userId)
      .then((items) => active && setFavorites({ items, loading: false, error: "" }))
      .catch((e) => active && setFavorites({ items: [], loading: false, error: errorMessage(e) }));
    return () => {
      active = false;
    };
  }, [userId, currentUser?.id]);

  if (status === "loading") return <p>{t("profile.loading")}</p>;

  if (status === "notFound" || status === "error" || !profile) {
    return (
      <div>
        <p role="alert" className="text-red-700">
          {status === "notFound" ? t("profile.notFound") : loadError}
        </p>
        <Link href="/" className="mt-3 inline-block underline">{t("profile.backHome")}</Link>
      </div>
    );
  }

  const onSaved = (updated: UserProfile) => {
    setProfile(updated);
    setEditing(false);
    if (currentUser && currentUser.id === updated.id) {
      setCurrentUser({ ...currentUser, displayName: updated.displayName, email: updated.email });
    }
  };

  const name = profile.displayName || profile.username;

  return (
    <div className="flex flex-col gap-6">
      <section className="rounded border border-gray-300 bg-white p-4">
        <div className="flex flex-wrap items-baseline gap-x-3 gap-y-1">
          <h1 className="text-2xl font-bold">{name}</h1>
          <span className="text-gray-600">@{profile.username}</span>
          <span className="rounded bg-gray-200 px-2 py-0.5 text-sm">
            {profile.role === "ADMIN" ? t("profile.admin") : t("profile.user")}
          </span>
          {isMe && <span className="text-sm text-green-700">{t("profile.you")}</span>}
        </div>
        <p className="mt-1 text-sm text-gray-600">
          {t("profile.joined")} {formatDate(profile.createdAt)}
        </p>

        {editing ? (
          <ProfileForm profile={profile} onSaved={onSaved} onCancel={() => setEditing(false)} />
        ) : (
          <ProfileDetails profile={profile} isMe={isMe} onEdit={() => setEditing(true)} />
        )}
      </section>

      <section className="rounded border border-gray-300 bg-white p-4">
        <h2 className="text-xl font-semibold">{t("profile.createdBuilds")}</h2>
        <GroupBody
          group={builds}
          empty={t("profile.noBuilds")}
          emptyLink={isMe ? { href: "/builds/new", label: t("profile.newBuild") } : undefined}
        >
          <ul className="mt-3 divide-y divide-gray-200">
            {builds.items.map((build) => (
              <li key={build.id}>
                <Link
                  href={`/builds/${build.id}`}
                  className="flex items-center justify-between gap-3 py-2 hover:bg-gray-50"
                >
                  <span className="min-w-0 truncate font-medium">{build.title}</span>
                  <span className="shrink-0 text-right text-sm text-gray-600">
                    {t("profile.updated")} {formatDate(build.updatedAt)}
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        </GroupBody>
      </section>

      <section className="rounded border border-gray-300 bg-white p-4">
        <h2 className="text-xl font-semibold">{t("profile.savedBuilds")}</h2>
        <GroupBody group={saved} empty={t("profile.noSaved")}>
          <ul className="mt-3 divide-y divide-gray-200">
            {saved.items.map((build) => (
              <li key={build.id} className="flex items-center justify-between gap-3 py-2">
                <span className="min-w-0 truncate">
                  <Link href={`/builds/${build.id}`} className="font-medium hover:underline">
                    {build.title}
                  </Link>{" "}
                  <span className="text-sm text-gray-600">
                    {t("profile.by")}{" "}
                    <Link href={`/profile/${build.ownerId}`} className="text-blue-700 underline">
                      {build.ownerDisplayName || build.ownerUsername}
                    </Link>
                  </span>
                </span>
                <span className="shrink-0 text-right text-sm text-gray-600">
                  {t("profile.savedOn")} {formatDate(build.savedAt)}
                </span>
              </li>
            ))}
          </ul>
        </GroupBody>
      </section>

      <section className="rounded border border-gray-300 bg-white p-4">
        <h2 className="text-xl font-semibold">{t("profile.favoriteItems")}</h2>
        <GroupBody
          group={favorites}
          empty={t("profile.noFavorites")}
          emptyLink={isMe ? { href: "/search/skills", label: t("profile.findItems") } : undefined}
        >
          <ul className="mt-3 grid grid-cols-1 gap-2 sm:grid-cols-2 lg:grid-cols-3">
            {favorites.items.map((item) => (
              <li key={item.itemRef}>
                <Link
                  href={`/details/${item.itemRef}`}
                  className="flex items-center gap-3 rounded border border-gray-200 p-2 hover:bg-gray-50"
                >
                  <ItemIcon itemId={item.itemRef} name={item.name || item.itemRef} size={40} />
                  <span className="min-w-0">
                    <span className="block truncate font-medium">{item.name || item.itemRef}</span>
                    <span className="block text-sm text-gray-600">
                      {item.kind ? kindLabel(item.kind) : ""}
                    </span>
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        </GroupBody>
      </section>
    </div>
  );
}

function GroupBody<T>({
  group,
  empty,
  emptyLink,
  children,
}: {
  group: Group<T>;
  empty: string;
  emptyLink?: { href: string; label: string };
  children: ReactNode;
}) {
  if (group.loading) return <p className="mt-3 text-gray-600">{t("profile.loading")}</p>;
  if (group.error) {
    return (
      <p role="alert" className="mt-3 text-red-700">
        {t("profile.groupError")} {group.error}
      </p>
    );
  }
  if (group.items.length === 0) {
    return (
      <p className="mt-3 text-gray-600">
        {empty}{" "}
        {emptyLink && (
          <Link href={emptyLink.href} className="underline">{emptyLink.label}</Link>
        )}
      </p>
    );
  }
  return <>{children}</>;
}

function ProfileDetails({
  profile,
  isMe,
  onEdit,
}: {
  profile: UserProfile;
  isMe: boolean;
  onEdit: () => void;
}) {
  const showEmail = "email" in profile;

  return (
    <div className="mt-4 flex flex-col gap-3">
      {showEmail && (
        <div>
          <p className="font-medium">{t("profile.email")}</p>
          <p className="text-gray-800">{profile.email || t("profile.noEmail")}</p>
          {isMe && <p className="text-sm text-gray-600">{t("profile.emailPrivate")}</p>}
        </div>
      )}
      {profile.role === "USER" && (
        <div>
          <p className="font-medium">{t("profile.bio")}</p>
          <p className="whitespace-pre-line text-gray-800">
            {profile.userProfile?.bio || t("profile.noBio")}
          </p>
        </div>
      )}
      {isMe && (
        <div>
          <button
            type="button"
            onClick={onEdit}
            className="rounded border border-gray-400 px-3 py-1 hover:bg-gray-100"
          >
            {t("profile.edit")}
          </button>
        </div>
      )}
    </div>
  );
}

function ProfileForm({
  profile,
  onSaved,
  onCancel,
}: {
  profile: UserProfile;
  onSaved: (profile: UserProfile) => void;
  onCancel: () => void;
}) {
  const [displayName, setDisplayName] = useState(profile.displayName ?? "");
  const [email, setEmail] = useState(profile.email ?? "");
  const [bio, setBio] = useState(profile.userProfile?.bio ?? "");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const isUser = profile.role === "USER";

  const onSubmit = async (event: FormEvent) => {
    event.preventDefault();
    setError("");
    setBusy(true);
    try {
      onSaved(await updateUserProfile(profile.id, { displayName, email, bio }));
    } catch (e) {
      setError(errorMessage(e));
    } finally {
      setBusy(false);
    }
  };

  const inputClass = "rounded border border-gray-400 px-2 py-1";

  return (
    <form onSubmit={onSubmit} className="mt-4 flex max-w-xl flex-col gap-3">
      <p className="text-sm text-gray-600">{t("profile.usernameFixed")}</p>
      <label htmlFor="profile-display-name" className="flex flex-col gap-1">
        {t("profile.displayNameLabel")}
        <input
          id="profile-display-name"
          value={displayName}
          maxLength={50}
          onChange={(e) => setDisplayName(e.target.value)}
          placeholder={t("profile.displayNamePlaceholder")}
          className={inputClass}
        />
      </label>
      <label htmlFor="profile-email" className="flex flex-col gap-1">
        {t("profile.email")}
        <input
          id="profile-email"
          type="email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          placeholder={t("profile.emailPlaceholder")}
          autoComplete="email"
          className={inputClass}
        />
      </label>
      {isUser && (
        <label htmlFor="profile-bio" className="flex flex-col gap-1">
          {t("profile.bio")}
          <textarea
            id="profile-bio"
            value={bio}
            maxLength={500}
            rows={4}
            onChange={(e) => setBio(e.target.value)}
            placeholder={t("profile.bioPlaceholder")}
            className={inputClass}
          />
        </label>
      )}
      {error && <p role="alert" className="text-red-700">{error}</p>}
      <div className="flex gap-2">
        <button
          type="submit"
          disabled={busy}
          className="rounded bg-gray-900 px-3 py-1 text-white disabled:opacity-60"
        >
          {busy ? t("profile.saving") : t("profile.save")}
        </button>
        <button
          type="button"
          onClick={onCancel}
          className="rounded border border-gray-400 px-3 py-1 hover:bg-gray-100"
        >
          {t("profile.cancel")}
        </button>
      </div>
    </form>
  );
}
