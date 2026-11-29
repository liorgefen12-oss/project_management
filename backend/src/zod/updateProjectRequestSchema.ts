import { z } from "zod";
import { idParamSchema } from "./idParamSchema.js";
import { updateProjectSchema } from "./updateProjectSchema.js";

export const updateProjectRequestSchema = z
  .object({
    params: idParamSchema,
    body: updateProjectSchema,
  })
  .strict();
