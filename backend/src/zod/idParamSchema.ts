import { z } from "zod";
import { uuid } from "./schemaHelpers.js";

export const idParamSchema = z.object({ id: uuid }).strict();
