// Options passed when running a mutation: { onError: (err) => ... }
type MutationOptions = {
  onError: (err: unknown) => void;
};

/** simplified type for TanStack's mutate, which TanStack useMutation hook returns. */
export type RunMutation<Input> = (
  input: Input, //the value the mutation sends (e.g. a taskId).
  options: MutationOptions,
) => void;
// execute.mutate(taskId, { onError: (err) => ... })

/** shared base of ctx. Each handler adds its own fields */
export interface BoardActionContext {
  showMessage: (title: string, message: string) => void; // opens the error popup
}
//interface to describe request ctx. when a request fails When a request fails, handlers call ctx.showMessage("Task unavailable", errorMessage(err)).
//handlers define their context with ctx: BoardActionContext & { moveTask: RunMutation<{ taskId: string; position: number }> }

/**shared base for session handlers */
export interface SessionActionContext {
  projectId: string | null;
  busy: boolean;
  setBusy: (busy: boolean) => void;
  setError: (error: string | undefined) => void;
  setProjectId: (projectId: string | null) => void;
  signOutOfProject: (projectId: string) => Promise<unknown>;
}

//the object whose type is this interface must have these fields/functions as properties

/*
export async function handleLogout(
  ctx: SessionActionContext & { logout: () => Promise<unknown> },
)
*/
