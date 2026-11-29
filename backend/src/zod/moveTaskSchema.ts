import { z } from "zod";
import { dbInteger } from "./schemaHelpers.js";

export const moveTaskSchema = z
  .object({
    position: dbInteger().positive(),
  })
  .strict();
