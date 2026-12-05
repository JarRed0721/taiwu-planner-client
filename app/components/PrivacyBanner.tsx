"use client";

import { useSyncExternalStore } from "react";
import Link from "next/link";
import { t } from "@/app/i18n/labels";

const STORAGE_KEY = "privacyAccepted";
const listeners = new Set<() => void>();

const subscribe = (listener: () => void) => {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
};

const readAccepted = () => localStorage.getItem(STORAGE_KEY) === "yes";

export default function PrivacyBanner() {
  const accepted = useSyncExternalStore(subscribe, readAccepted, () => true);

  if (accepted) return null;

  const accept = () => {
    localStorage.setItem(STORAGE_KEY, "yes");
    listeners.forEach((listener) => listener());
  };

  return (
    <div
      role="region"
      aria-label={t("privacy.title")}
      className="fixed inset-x-0 bottom-0 z-50 border-t border-gray-400 bg-gray-900 text-white"
    >
      <div className="mx-auto flex max-w-[96rem] flex-wrap items-center gap-x-4 gap-y-2 px-4 py-3 text-sm">
        <p className="min-w-0 flex-1">
          {t("privacy.banner")}{" "}
          <Link href="/privacy" className="underline">{t("privacy.title")}</Link>
        </p>
        <button
          type="button"
          onClick={accept}
          className="rounded bg-white px-4 py-1 font-medium text-gray-900 hover:bg-gray-200"
        >
          {t("privacy.ok")}
        </button>
      </div>
    </div>
  );
}
