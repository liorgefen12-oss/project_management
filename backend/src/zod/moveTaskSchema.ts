import { z } from "zod";
import { dbInteger } from "./types.js";

export const moveTaskSchema = z
  .object({
    position: dbInteger().positive(),
  })
  .strict();
