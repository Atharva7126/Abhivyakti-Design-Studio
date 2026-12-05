import { authClient } from "../auth-client";
import { useMemo } from "react";

export function useGetUser() {
  const { data: session, isPending, error } = authClient.useSession();

  return useMemo(
    () => ({
      user: session?.user ?? null,
      isLoading: isPending,
      error,
    }),
    [session?.user, isPending, error],
  );
}
