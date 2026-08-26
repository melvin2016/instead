import { z } from "zod";

const AnnotationSchema = z.object({
  id: z.string(),
  x: z.number(),
  y: z.number(),
  page: z.number().int(),
  width: z.number().gt(0),
  height: z.number().gt(0),
  dataSource: z.string().describe("A valid JSONPath should be provided as string to correctly fetch data"),
  fontSize: z.number().gt(0).default(16).optional(),
  fontFamily: z.enum(["Helvetica", "Courier", "TimesRoman"]).default("Helvetica").optional(),
  color: z
    .object({
      r: z.number().min(0).max(1),
      g: z.number().min(0).max(1),
      b: z.number().min(0).max(1),
    })
    .default({ r: 0, g: 0, b: 1 })
    .optional(),
  alignment: z.enum(["left", "center", "right"]).default("left").optional(),
});

export const TaxFormSchema = z.object({
  form: z.object({
    id: z.string(),
    taxYear: z.number().int(),
  }),

  annotations: z.array(AnnotationSchema).min(1),
});

export type TaxForm = z.infer<typeof TaxFormSchema>;
export type Annotation = z.infer<typeof AnnotationSchema>;
export const JsonSchema = z.toJSONSchema(TaxFormSchema);
