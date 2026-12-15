import { z } from "zod";
import { optionalDescriptionSchema } from "@/utils/optionalDescription";

export const FloorSchema = z.object({
  floorNo: z.string().min(1, "Floor No is Required"),
  name: z.string().min(1, "Name is Required"),
  description: optionalDescriptionSchema,
  isActive: z.boolean().optional().default(true),
});
