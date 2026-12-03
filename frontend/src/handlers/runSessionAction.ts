import { errorMessage } from "../API/apiErrorClass";
import { useSessionStore } from "../store/useSessionStore";

// Shared steps of every session action (open/leave a project, log out):
// skip if another one is running, mark the session busy, and show a failure in the error banner.
// Reads the store with getState() at call time, so two quick clicks can't both start.
export async function runSessionAction(
  action: () => Promise<void>,
  fallbackError: string,
) {
  const { busy, setBusy, setError } = useSessionStore.getState();
  if (busy) return;
  setBusy(true); //dont let other actions run simultaneously
  setError(undefined); //no current error
  try {
    await action();
  } catch (err) {
    setError(errorMessage(err, fallbackError));
  } finally {
    setBusy(false); //dont keep buttons disabled after the procedure is done
  }
}
