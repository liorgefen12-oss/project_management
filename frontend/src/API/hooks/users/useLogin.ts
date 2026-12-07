import { apiFetch } from "../../apiCalls";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { queryKeys } from "../../queryKeys";
import type { LoginInput, User } from "../../types";
import { useGlobalStore } from "../../../store/useGlobalStore";

export function useLogin() {
  const client = useQueryClient();
  return useMutation({
    mutationFn: (credentials: LoginInput) =>
      apiFetch<User>("/users/login", {
        method: "POST",
        body: JSON.stringify(credentials),
      }),
    onSuccess: (user) => {
      // Drop anything cached from a previous (e.g. expired) login
      client.removeQueries({
        predicate: (query) => query.queryKey[0] !== queryKeys.users.me[0],
      });
      client.setQueryData(queryKeys.users.me, user);
      useGlobalStore.getState().setUser(user);
    },
  });
}
