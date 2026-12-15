import { z } from "zod";
import { optionalDescriptionSchema } from "@/utils/optionalDescription";

export const RoleSchema = z.object({
  title: z.string().min(1, "Title is Required"),
  description: optionalDescriptionSchema,
  // roleType: z.string().min(1, "Role Type is Required"),
});
