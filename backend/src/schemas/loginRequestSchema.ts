import { z } from "zod";
import { loginSchema } from "./loginSchema.js";

export const loginRequestSchema = z.object({ body: loginSchema }).strict();
