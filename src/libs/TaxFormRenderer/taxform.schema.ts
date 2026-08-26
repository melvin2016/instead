import { z } from "zod";

const AnnotationSchema = z.object({
  id: z.string(),
  x: z.number(),
  y: z.number(),
  page: z.number().int(),
  width: z.number().gt(0),
  height: z.number().gt(0),
  dataSource: z.string(),
});

export const TaxFormSchema = z.object({
  form: z.object({
    id: z.string(),
    taxYear: z.number().int(),
  }),

  annotations: z
    .array(AnnotationSchema)
    .min(1),
});

export type TaxForm = z.infer<typeof TaxFormSchema>;
export type Annotation = z.infer<typeof AnnotationSchema>;
export const JsonSchema = z.toJSONSchema(TaxFormSchema)