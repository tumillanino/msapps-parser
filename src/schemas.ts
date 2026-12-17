import { z } from "zod";

export const RawPropertiesSchema = z.object({
  Name: z.string().optional(),
  DocumentLayoutWidth: z.number().default(1366),
  DocumentLayoutHeight: z.number().default(768),
  DocumentLayoutOrientation: z.enum(["landscape", "portrait"]).default("landscape"),
});

export const RawControlNodeSchema: z.ZodType<any> = z.lazy(() =>
  z.record(
    z.string(),
    z.union([z.string(), z.number(), z.boolean(), z.null(), RawControlNodeSchema])
  )
);

export const RawScreenYamlSchema = z.record(z.string(), RawControlNodeSchema);
