import { z } from "zod";
import { idParamSchema } from "./idParamSchema.js";

export const idRequestSchema = z.object({ params: idParamSchema }).strict();
