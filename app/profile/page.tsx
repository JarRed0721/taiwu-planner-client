"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import ProfileView from "@/app/profile/ProfileView";
import { t } from "@/app/i18n/labels";
import { useAccount } from "@/app/users/AccountContext";

export default function Page() {
  const router = useRouter();
  const { currentUser, loading } = useAccount();

  useEffect(() => {
    if (!loading && !currentUser) router.replace("/login?next=/profile");
  }, [loading, currentUser, router]);

  if (loading || !currentUser) return <p>{t("profile.loading")}</p>;
  return <ProfileView key={currentUser.id} userId={currentUser.id} />;
}
