'use client';

import { useUser } from "@clerk/nextjs";
import { useRouter } from "next/navigation";
import { useEffect } from "react";

export function AuthReloader() {
  const { isSignedIn } = useUser();
  const router = useRouter();

  useEffect(() => {
    if (isSignedIn) {
      // Triggers a server-side refresh of the route when the user logs in
      router.refresh();
    }
  }, [isSignedIn, router]);

  return null;
}