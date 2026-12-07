"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import ProfileCard from "@/components/ProfileCard";
import { useSession } from "@/lib/session";

export default function MyProfilePage() {
  const { user, ready } = useSession();
  const router = useRouter();

  useEffect(() => {
    if (ready && !user) router.push("/login");
  }, [ready, user, router]);

  if (!ready || !user) return <p>Loading profile...</p>;
  return <ProfileCard profileId={user._id} />;
}
