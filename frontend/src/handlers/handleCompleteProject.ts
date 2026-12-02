import { errorMessage } from "../API/apiErrorClass";
import type { BoardActionContext, RunMutation } from "./contextInterfaces";

export function handleCompleteProject(
  ctx: BoardActionContext & {
    completeProject: RunMutation<void>;
  },
) {
  ctx.completeProject(undefined, {
    onError: (err) => {
      ctx.showMessage("Project cannot be completed", errorMessage(err));
    },
  });
}
