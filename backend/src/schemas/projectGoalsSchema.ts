import { z } from "zod";
import { integer } from "./types.js";
import { messages } from "../messages.js";

const OUT_OF_RANGE = messages[400].outOfRange;

export const projectGoalsSchema = z
  .object({
    steps: integer().nonnegative(OUT_OF_RANGE).nullish(),
    cost: integer().nonnegative(OUT_OF_RANGE).nullish(),
  })
  .strict()
  .transform(({ steps, cost }) => ({
    steps: steps ?? null,
    cost: cost ?? null,
  }));
