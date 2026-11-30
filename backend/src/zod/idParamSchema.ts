import { z } from "zod";
import { uuid } from "./types.js";

export const idParamSchema = z.object({ id: uuid }).strict();
