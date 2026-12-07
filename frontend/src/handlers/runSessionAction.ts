import { errorMessage } from "../ErrorClasses";
import { useGlobalStore } from "../store/useGlobalStore";

export async function runSessionAction(
  action: () => Promise<void>,
  fallbackError: string,
) {
  const { setError } = useGlobalStore.getState();
  setError(undefined);
  try {
    await action();
  } catch (err) {
    setError(errorMessage(err, fallbackError));
  }
}
