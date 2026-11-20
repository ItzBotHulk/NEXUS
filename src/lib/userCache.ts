"use client";

import { useState, useEffect } from "react";

export interface PublicUser {
  id: string;
  username: string;
  displayName: string;
  avatarUrl: string | null;
  avatarVersion: number;
  rating: number;
  tier: string;
  badges: string[];
  role: string;
  bio?: string;
  college?: string | null;
  gradYear?: number | null;
  githubUrl?: string | null;
  linkedinUrl?: string | null;
  portfolioUrl?: string | null;
  isPublic?: boolean;
  getScouted?: boolean;
}

// In-memory module-level cache for normalized user identities
const userCache = new Map<string, PublicUser>();
const listeners = new Set<() => void>();

function notifyListeners() {
  listeners.forEach((listener) => listener());
}

export function updateUserCache(user: PublicUser) {
  if (!user) return;
  if (user.id) userCache.set(user.id, user);
  if (user.username) userCache.set(user.username.toLowerCase(), user);
  notifyListeners();
}

export function getCachedUser(idOrUsername?: string): PublicUser | undefined {
  if (!idOrUsername) return undefined;
  return userCache.get(idOrUsername) || userCache.get(idOrUsername.toLowerCase());
}

export function invalidateUserCache(idOrUsername?: string) {
  if (idOrUsername) {
    userCache.delete(idOrUsername);
    userCache.delete(idOrUsername.toLowerCase());
  } else {
    userCache.clear();
  }
  notifyListeners();
}

// Global hook to resolve user identities with normalized caching & realtime updates
export function useUserIdentity(idOrUsername?: string | null) {
  const [, setTick] = useState(0);
  const [isLoading, setIsLoading] = useState(false);

  useEffect(() => {
    const handleUpdate = () => setTick((t) => t + 1);
    listeners.add(handleUpdate);
    return () => {
      listeners.delete(handleUpdate);
    };
  }, []);

  useEffect(() => {
    if (!idOrUsername) return;

    const cached = getCachedUser(idOrUsername);
    if (!cached) {
      setIsLoading(true);
      fetch(`http://localhost:5001/api/user/projection/${encodeURIComponent(idOrUsername)}`)
        .then((res) => (res.ok ? res.json() : null))
        .then((data: PublicUser | null) => {
          if (data) {
            updateUserCache(data);
          }
        })
        .catch(() => {})
        .finally(() => setIsLoading(false));
    }
  }, [idOrUsername]);

  const user = getCachedUser(idOrUsername || undefined);

  const username = user?.username || (idOrUsername && !idOrUsername.startsWith("cm") ? idOrUsername : "coder");
  const displayName = user?.displayName || username;
  const avatarUrl = user?.avatarUrl || null;
  const tier = user?.tier || "BRONZE";
  const rating = user?.rating || 1200;
  const role = user?.role || "USER";

  return {
    user,
    username,
    displayName,
    avatarUrl,
    tier,
    rating,
    role,
    isLoading,
  };
}
