"use client";

import { useEffect, useState, type ReactNode } from "react";
import Link from "next/link";
import FavoriteButton from "@/app/components/FavoriteButton";
import ItemIcon from "@/app/components/ItemIcon";
import ItemBuilds from "@/app/details/ItemBuilds";
import { fetchGameItem, type GameItem } from "@/app/game/client";
import {
  categoryLabel,
  elementLabel,
  fieldLabel,
  kindLabel,
  sectLabel,
  skillTypeLabel,
  slotLabel,
  weaponTypeLabel,
} from "@/app/i18n/gameTerms";
import { t } from "@/app/i18n/labels";
import { errorMessage } from "@/app/lib/http";
import axios from "axios";

type Loaded = { id: string; item?: GameItem; error?: string; notFound?: boolean };
type Obj = Record<string, unknown>;

const SKIP_SCALARS = new Set(["id", "kind", "name", "description", "grade", "gradeLabel", "isPublic"]);

const isObj = (value: unknown): value is Obj =>
  typeof value === "object" && value !== null && !Array.isArray(value);
const isScalar = (value: unknown): value is string | number | boolean =>
  typeof value === "string" || typeof value === "number" || typeof value === "boolean";

const scalarEntries = (source: Obj, skip: Set<string> = new Set()) =>
  Object.entries(source).filter(([key, value]) => !skip.has(key) && isScalar(value)) as [
    string,
    string | number | boolean,
  ][];

const translateValue = (key: string, value: string | number | boolean): string => {
  if (typeof value === "boolean") return value ? t("details.yes") : t("details.no");
  if (typeof value === "number") return String(value);
  if (key === "sect") return sectLabel(value);
  if (key === "type") return skillTypeLabel(value);
  if (key === "category") return categoryLabel(value);
  if (key === "slot") return slotLabel(value);
  if (key === "fiveElements") return elementLabel(value);
  if (key === "weaponType") return weaponTypeLabel(value);
  return value;
};

const backHref = (item: GameItem) =>
  item.kind === "skill" ? "/search" : `/search?kind=${item.kind}`;

function Section({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section className="mt-6">
      <h2 className="border-b border-gray-300 pb-1 text-lg font-bold">{title}</h2>
      <div className="mt-2">{children}</div>
    </section>
  );
}

function Rows({ rows }: { rows: [string, string][] }) {
  return (
    <dl className="grid grid-cols-[1fr_auto] gap-x-6 gap-y-1 sm:max-w-md">
      {rows.map(([label, value]) => (
        <div key={label} className="contents">
          <dt className="text-gray-700">{label}</dt>
          <dd className="text-right tabular-nums">{value}</dd>
        </div>
      ))}
    </dl>
  );
}

const rowsFrom = (entries: [string, string | number | boolean][]): [string, string][] =>
  entries.map(([key, value]) => [fieldLabel(key), translateValue(key, value)]);

function StatList({ list, labelKey }: { list: unknown; labelKey: string }) {
  if (!Array.isArray(list) || list.length === 0) return null;
  const rows: [string, string][] = list
    .filter(isObj)
    .map((entry) => [
      String(entry[labelKey] ?? entry.name ?? ""),
      `${entry.value ?? entry.count ?? ""}${entry.unit ?? ""}`,
    ]);
  return <Rows rows={rows} />;
}

function Effect({ title, effect }: { title: string; effect: unknown }) {
  if (!isObj(effect)) return null;
  return (
    <Section title={title}>
      <p className="font-bold">{String(effect.name ?? "")}</p>
      <p className="mt-1 whitespace-pre-line">{String(effect.text ?? "")}</p>
    </Section>
  );
}

export default function DetailView({ id }: { id: string }) {
  const [loaded, setLoaded] = useState<Loaded>({ id: "" });

  useEffect(() => {
    let active = true;
    fetchGameItem(id)
      .then((item) => active && setLoaded({ id, item }))
      .catch((error) => {
        if (!active) return;
        const notFound = axios.isAxiosError(error) && error.response?.status === 404;
        setLoaded({ id, error: errorMessage(error), notFound });
      });
    return () => {
      active = false;
    };
  }, [id]);

  const ready = loaded.id === id;
  const item = ready ? loaded.item : undefined;

  if (!ready) {
    return <p className="text-gray-600">{t("details.loading")}</p>;
  }

  if (!item) {
    return (
      <div>
        <p className="rounded border border-red-300 bg-red-50 p-3 text-red-800">
          {loaded.notFound ? t("details.notFound") : loaded.error}
        </p>
        <p className="mt-3">
          <Link href="/search" className="text-blue-700 underline">
            ◀ {t("details.back")}
          </Link>
        </p>
      </div>
    );
  }

  const description = typeof item.description === "string" ? item.description : "";
  const combat = isObj(item.combat) ? item.combat : null;
  const practicePath = isObj(item.practicePath) ? item.practicePath : null;
  const range = isObj(item.range) ? item.range : null;
  const hit = isObj(item.hit) ? item.hit : null;
  const requirements = Array.isArray(item.requirements) ? item.requirements.filter(isObj) : [];
  const poisons = Array.isArray(item.poisons) ? item.poisons.filter(isObj) : [];
  const moves = Array.isArray(item.moves) ? item.moves.filter(isObj) : [];

  const tags: string[] = [kindLabel(item.kind)];
  if (typeof item.gradeLabel === "string") tags.push(item.gradeLabel);
  if (typeof item.sect === "string") tags.push(sectLabel(item.sect));
  if (typeof item.type === "string") tags.push(skillTypeLabel(item.type));
  if (typeof item.fiveElements === "string") tags.push(elementLabel(item.fiveElements));
  if (typeof item.slot === "string") tags.push(slotLabel(item.slot));
  if (typeof item.weaponType === "string") tags.push(weaponTypeLabel(item.weaponType));

  const element = typeof item.fiveElements === "string" ? item.fiveElements : undefined;
  const scalars = rowsFrom(scalarEntries(item, SKIP_SCALARS));
  const combatRows = combat ? rowsFrom(scalarEntries(combat)) : [];
  const hitRows: [string, string][] = hit
    ? Object.entries(hit).map(([key, value]) => [key, value === null ? "—" : String(value)])
    : [];

  return (
    <article>
      <p>
        <Link href={backHref(item)} className="text-blue-700 underline">
          ◀ {t("details.back")}
        </Link>
      </p>

      <header className="mt-4 flex flex-wrap items-center gap-4">
        {item.kind === "skill" && (
          <ItemIcon itemId={item.id} name={item.name} element={element} size={88} />
        )}
        <div className="min-w-48 flex-1">
          <h1 className="text-2xl font-bold">{item.name}</h1>
          <p className="mt-1 text-gray-700">{tags.join(" · ")}</p>
        </div>
        <FavoriteButton itemId={item.id} />
      </header>

      <Section title={t("details.description")}>
        <p className="whitespace-pre-line">{description || t("details.noDescription")}</p>
      </Section>

      <ItemBuilds itemId={item.id} />

      {requirements.length > 0 && (
        <Section title={t("details.requirements")}>
          <StatList list={requirements} labelKey="stat" />
        </Section>
      )}

      <Effect title={t("details.directEffect")} effect={item.directEffect} />
      <Effect title={t("details.reverseEffect")} effect={item.reverseEffect} />

      {(typeof item.practiceType === "string" || practicePath) && (
        <Section title={t("details.practice")}>
          <Rows
            rows={[
              ...(typeof item.practiceType === "string"
                ? ([[fieldLabel("practiceType"), item.practiceType]] as [string, string][])
                : []),
              ...(practicePath && (practicePath.start || practicePath.end)
                ? ([[t("details.practice"), `${practicePath.start ?? "—"} → ${practicePath.end ?? "—"}`]] as [
                    string,
                    string,
                  ][])
                : []),
            ]}
          />
        </Section>
      )}

      {scalars.length > 0 && (
        <Section title={t("details.stats")}>
          <Rows rows={scalars} />
        </Section>
      )}

      {range && (
        <Section title={t("details.range")}>
          <Rows rows={rowsFrom(scalarEntries(range))} />
        </Section>
      )}

      {moves.length > 0 && (
        <Section title={t("details.moves")}>
          <StatList list={moves} labelKey="name" />
        </Section>
      )}

      {hitRows.length > 0 && (
        <Section title={t("details.hit")}>
          <Rows rows={hitRows} />
        </Section>
      )}

      {poisons.length > 0 && (
        <Section title={t("details.poisons")}>
          <StatList list={poisons} labelKey="type" />
        </Section>
      )}

      {Array.isArray(item.attributes) && item.attributes.length > 0 && (
        <Section title={t("details.attributes")}>
          <StatList list={item.attributes} labelKey="stat" />
        </Section>
      )}

      {combat && (
        <Section title={t("details.combat")}>
          <Rows rows={combatRows} />
          {Array.isArray(combat.statBonuses) && combat.statBonuses.length > 0 && (
            <div className="mt-4">
              <h3 className="font-bold">{t("details.statBonuses")}</h3>
              <div className="mt-1">
                <StatList list={combat.statBonuses} labelKey="stat" />
              </div>
            </div>
          )}
        </Section>
      )}
    </article>
  );
}
