import { apiFetch } from "../../apiCalls";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { queryKeys } from "../../queryKeys";
import { useGlobalStore } from "../../../store/useGlobalStore";
import { errorMessage } from "../../../ErrorClasses";

export function useLogout() {
  const client = useQueryClient();
  return useMutation({
    mutationFn: () => apiFetch<void>("/users/logout", { method: "POST" }),
    onMutate: () => useGlobalStore.getState().setError(undefined),
    onError: (error) => {
      useGlobalStore.getState().setError(
        errorMessage(error, "Could not log out."),
      );
    },
    onSuccess: () => {
      useGlobalStore.getState().clearUser();
      client.setQueryData(queryKeys.users.me, null);
      // Drop every other cached resource of the previous user
      client.removeQueries({
        predicate: (query) => query.queryKey[0] !== queryKeys.users.me[0],
        //if true (it is true because the data was reset)
        //remove data (user info) from cache
      });
    },
  });
}
