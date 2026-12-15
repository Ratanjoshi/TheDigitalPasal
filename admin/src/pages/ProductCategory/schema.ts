import { z } from "zod";
import { optionalDescriptionSchema } from "@/utils/optionalDescription";

export const ProductCategorySchema = z.object({
  name: z.string().min(1, "Name is Required"),
  description: optionalDescriptionSchema,
});
