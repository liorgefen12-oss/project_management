import { z } from "zod";
import { integer } from "./types.js";

export const projectGoalsSchema = z
  .object({
    steps: integer().nonnegative().nullable().optional(),
    cost: integer().nonnegative().nullable().optional(),
  })
  .strict()
  .refine((goals) => goals.steps != null || goals.cost != null, {
    message: "At least one project goal must be provided",
  })
  .transform(({ steps, cost }) => ({
    steps: steps ?? null,
    cost: cost ?? null,
  }));
