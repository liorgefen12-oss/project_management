import { z } from "zod";
import { dbInteger } from "./types.js";

export const projectGoalsSchema = z
  .object({
    steps: dbInteger().nonnegative(),
    cost: dbInteger().nonnegative(),
  })
  .strict();
