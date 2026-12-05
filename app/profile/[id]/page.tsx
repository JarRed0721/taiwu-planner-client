import Link from "next/link";
import ProfileView from "@/app/profile/ProfileView";
import { t } from "@/app/i18n/labels";

export default async function Page({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const userId = Number(id);

  if (!Number.isInteger(userId) || userId < 1) {
    return (
      <div>
        <p role="alert" className="text-red-700">{t("profile.notFound")}</p>
        <Link href="/" className="mt-3 inline-block underline">{t("profile.backHome")}</Link>
      </div>
    );
  }
  return <ProfileView key={userId} userId={userId} />;
}
