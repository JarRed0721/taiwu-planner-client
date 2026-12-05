import { t, type LabelKey } from "@/app/i18n/labels";

const POINTS: LabelKey[] = [
  "privacy.data",
  "privacy.cookie",
  "privacy.visibility",
  "privacy.hosting",
  "privacy.credit",
];

export default function Page() {
  return (
    <div className="max-w-3xl">
      <h1 className="text-2xl font-bold">{t("privacy.title")}</h1>
      <ul className="mt-4 flex list-disc flex-col gap-2 pl-6">
        {POINTS.map((key) => (
          <li key={key}>{t(key)}</li>
        ))}
      </ul>
    </div>
  );
}
