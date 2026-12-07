"use client";

import { useParams } from "next/navigation";
import ProfileCard from "@/components/ProfileCard";

export default function MemberProfilePage() {
  const { id } = useParams<{ id: string }>();
  return <ProfileCard profileId={id} />;
}
