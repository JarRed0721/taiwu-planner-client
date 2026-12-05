"use client";

import {
  computeStat,
  formatStat,
  MAX_STAT_INPUT,
  PRIMARY_STATS,
  QI_TYPES,
  STAT_GROUPS,
  type StatGroup,
} from "@/app/builds/statCalc";
import { bi, t } from "@/app/i18n/labels";

type Props = {
  className?: string;
  stats: Record<string, number>;
  onChange: (key: string, value: number | null) => void;
};

const inputClass = "w-20 rounded border border-gray-400 bg-white px-2 py-1 text-right tabular-nums";

function NumberRow({
  id,
  label,
  value,
  onChange,
}: {
  id: string;
  label: string;
  value: number | undefined;
  onChange: (value: number | null) => void;
}) {
  return (
    <div className="flex items-center justify-between gap-2">
      <label htmlFor={id} className="text-sm leading-tight">
        {label}
      </label>
      <input
        id={id}
        type="number"
        inputMode="numeric"
        min={0}
        max={MAX_STAT_INPUT}
        step={1}
        value={value ?? ""}
        placeholder="0"
        onChange={(event) => {
          const raw = event.target.value;
          if (raw === "") {
            onChange(null);
            return;
          }
          const parsed = Math.floor(Number(raw));
          if (Number.isFinite(parsed)) onChange(Math.min(MAX_STAT_INPUT, Math.max(0, parsed)));
        }}
        className={inputClass}
      />
    </div>
  );
}

function StatList({
  group,
  stats,
  columns,
}: {
  group: StatGroup;
  stats: Record<string, number>;
  columns: 1 | 2;
}) {
  return (
    <div>
      <h3 className="border-b border-gray-300 pb-0.5 text-sm font-bold">{group.title}</h3>
      <dl
        className={`mt-1.5 grid gap-x-4 gap-y-1.5 ${columns === 2 ? "grid-cols-1 sm:grid-cols-2" : "grid-cols-1"}`}
      >
        {group.stats.map((def) => (
          <div key={def.key} className="flex items-baseline justify-between gap-2">
            <dt className="text-sm leading-tight text-gray-700">{bi(def.en, def.zh)}</dt>
            <dd className="text-right text-sm tabular-nums">{formatStat(def, computeStat(def, stats))}</dd>
          </div>
        ))}
      </dl>
    </div>
  );
}

export default function StatsPanel({ className = "", stats, onChange }: Props) {
  const [attack, defense, hit, deflect, secondary] = STAT_GROUPS;

  return (
    <section className={`rounded border border-gray-300 bg-white p-4 ${className}`}>
      <div className="flex items-center justify-between gap-2">
        <h2 className="text-lg font-bold">{t("planner.stats")}</h2>
        <span className="rounded bg-yellow-100 px-2 py-0.5 text-xs font-bold text-yellow-900">
          {t("planner.estimate")}
        </span>
      </div>
      <p className="mt-1 text-xs text-gray-600">{t("planner.estimateNote")}</p>

      <h3 className="mt-3 border-b border-gray-300 pb-0.5 text-sm font-bold">
        {bi("Primary Attributes", "主要属性")}
      </h3>
      <div className="mt-1 grid grid-cols-1 gap-x-4 gap-y-1 sm:grid-flow-col sm:grid-cols-none sm:grid-rows-3">
        {PRIMARY_STATS.map((stat) => (
          <NumberRow
            key={stat.key}
            id={`stat-${stat.key}`}
            label={bi(stat.en, stat.zh)}
            value={stats[stat.key]}
            onChange={(value) => onChange(stat.key, value)}
          />
        ))}
      </div>

      <h3 className="mt-3 border-b border-gray-300 pb-0.5 text-sm font-bold">{bi("True Qi", "真气")}</h3>
      <div className="mt-1 grid grid-cols-1 gap-x-4 gap-y-1 sm:grid-flow-col sm:grid-cols-none sm:grid-rows-2">
        {QI_TYPES.map((qi) => (
          <NumberRow
            key={qi.key}
            id={`stat-${qi.key}`}
            label={bi(qi.en, qi.zh)}
            value={stats[qi.key]}
            onChange={(value) => onChange(qi.key, value)}
          />
        ))}
      </div>

      <div className="mt-4 grid grid-cols-1 gap-x-4 gap-y-4 sm:grid-cols-2">
        <StatList group={attack} stats={stats} columns={1} />
        <StatList group={defense} stats={stats} columns={1} />
        <StatList group={hit} stats={stats} columns={1} />
        <StatList group={deflect} stats={stats} columns={1} />
      </div>

      <div className="mt-4">
        <StatList group={secondary} stats={stats} columns={2} />
      </div>
    </section>
  );
}
