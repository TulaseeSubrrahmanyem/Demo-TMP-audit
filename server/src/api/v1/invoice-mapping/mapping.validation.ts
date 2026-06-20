import { z } from "zod";

export const createMasterLabelSchema =
  z.object({
    labelName: z.string().min(1),
    dataType: z.enum([
      "string",
      "number",
      "date",
      "boolean",
    ]),
  });