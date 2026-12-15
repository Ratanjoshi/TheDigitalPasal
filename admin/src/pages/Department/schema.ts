import { z } from "zod";
import { optionalDescriptionSchema } from "@/utils/optionalDescription";

export const DepartmentSchema = z.object({
  name: z.string().min(1, "Name is Required"),
  description: optionalDescriptionSchema,
  AvgPreparationTime: z.number().min(1, "Minimum time must be at least 1."),
  displayOrder: z.number().optional(),
  color: z.string().optional(),
});
