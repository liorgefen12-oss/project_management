import type { Context } from "koa";
import type { z } from "zod";
import { setCtxBody } from "../../functions/setCtxProperties.js";
import {
  getTaskByIdForUpdate,
  getProjectBoardTasks,
  getProjectTaskPredecessors,
  updateTaskPosition,
  getProjectByIdForUpdate,
} from "../../database/queries/index.js";
import {
  ConflictError,
  Entity,
  NotFoundError,
  BadRequestError,
  BusinessRulesError,
} from "../../errorClasses.js";
import { logAction } from "../../database/queries/index.js";
import { messages } from "../../messages.js";
import { ACTION_IDS } from "../../database/actionIDs.js";
import type { idParamSchema, moveTaskSchema } from "../../schemas/index.js";

/** A task must stay after its predecessor, and both must exist on the board. */
function isPredecessorsOrderValid(
  dependency: { task_id: string; predecessor_id: string },
  new_pos_by_id_map: Map<string, number>,
): boolean {
  const dependent_new_pos = new_pos_by_id_map.get(dependency.task_id);
  const predecessor_new_pos = new_pos_by_id_map.get(dependency.predecessor_id);

  return (
    dependent_new_pos !== undefined &&
    predecessor_new_pos !== undefined && //both tasks exist
    dependent_new_pos > predecessor_new_pos //new positions are valid
  );
}
/** insert a task current position, gets its position after the move */
function getPositionAfterMove(
  task_pos: number,
  dragged_cur_pos: number,
  dragged_wanted_pos: number,
): number {
  const draggedMovesBack = dragged_cur_pos < dragged_wanted_pos;
  const draggedMovesForward = dragged_cur_pos > dragged_wanted_pos;
  //dragged moves back, its position goes up

  if (
    //dragged moves backward
    draggedMovesBack &&
    dragged_cur_pos < task_pos &&
    task_pos <= dragged_wanted_pos //move if dragged wanted pos equals current task's position
    //- the position is already taken so the taker needs to move
  ) {
    return task_pos - 1; //current task moves forward
  }
  //dragged moves forward
  else if (
    draggedMovesForward &&
    dragged_wanted_pos <= task_pos &&
    task_pos < dragged_cur_pos
  ) {
    return task_pos + 1; //current task moves back
  }
  return task_pos;
}

export async function moveTask(ctx: Context) {
  const { params, body } = ctx.state.validated as {
    params: z.infer<typeof idParamSchema>;
    body: z.infer<typeof moveTaskSchema>;
  };

  const tasks = await ctx.database.transaction().execute(async (trx) => {
    //is moving even possible
    const dragged_task = await getTaskByIdForUpdate(trx, params.id);
    //moving task, now locked until transaction is committed or rolled back

    if (!dragged_task) throw new NotFoundError(Entity.Task, params.id);
    const project = await getProjectByIdForUpdate(trx, dragged_task.project);
    if (project?.completed) throw new ConflictError("projectCompleted");
    if (dragged_task.executed) {
      throw new ConflictError("executedTaskReadOnly");
    }

    const dragged_wanted_pos = body.position;
    const dragged_cur_pos = dragged_task.position;

    //an array of all tasks in the project
    const board = await getProjectBoardTasks(trx, dragged_task.project);
    //
    const last_position = Math.max(...board.map((task) => task.position));
    if (dragged_wanted_pos > last_position) {
      //the dragged task' wanted location is outside the board
      throw new BadRequestError("invalidTaskPosition");
    }
    // Simulate the board after the move: task_id -> new position
    const new_pos_by_id = new Map(
      board.map((board_task) => [
        board_task.task_id,
        board_task.task_id === params.id
          ? dragged_wanted_pos
          : getPositionAfterMove(
              board_task.position,
              dragged_cur_pos,
              dragged_wanted_pos,
            ),
      ]),
    );
    const dependencies = await getProjectTaskPredecessors(
      trx,
      dragged_task.project,
    );

    const cur_pos_by_id = new Map(
      board.map((board_task) => [board_task.task_id, board_task.position]),
    );
    // Only reject moves that break a currently valid order, so existing
    // out-of-order data doesn't block every move on the board
    for (const d of dependencies) {
      if (
        isPredecessorsOrderValid(d, cur_pos_by_id) &&
        !isPredecessorsOrderValid(d, new_pos_by_id)
      ) {
        throw new BusinessRulesError("invalidPredecessors");
      }
    }
    //if checks went through, update
    await updateTaskPosition(trx, params.id, dragged_wanted_pos);
    await logAction(trx, ctx.state.userId, ACTION_IDS.TASK_UPDATED, {
      projectId: dragged_task.project,
      taskId: dragged_task.task_id,
    });
    return getProjectBoardTasks(trx, dragged_task.project);
  });
  setCtxBody(ctx, 200, { message: messages[200].taskMovedSuccessfully, tasks });
}
