import { z } from "zod";
import { integer } from "./types.js";

export const moveTaskSchema = z
  .object({
    position: integer().positive(),
  })
  .strict();
