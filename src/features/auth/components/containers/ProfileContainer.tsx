"use client";

import { useAuth } from "../../hooks/useAuth";
import { ProfileCard } from "../presentational/ProfileCard";

export function ProfileContainer() {
  const { user } = useAuth();
  return user && <ProfileCard user={user} />;
}
