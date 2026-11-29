import { z } from "zod";
import { dbInteger } from "./schemaHelpers.js";

export const projectGoalsSchema = z
  .object({
    steps: dbInteger().nonnegative(),
    cost: dbInteger().nonnegative(),
  })
  .strict();
