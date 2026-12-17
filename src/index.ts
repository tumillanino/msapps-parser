export const AgentComponentSchema: z.ZodType<any> = z.lazy(() =>
  z.object({
    id: z.string(),
    // e.g. "button", "label", "gallery.browseGalleryVertical"
    powerAppType: z.string(), 
    layout: z.record(z.string(), z.string()).optional(),
    styles: z.record(z.string(), z.string()).optional(),
    // Power Fx formulas that trigger state changes or navigation
    events: z.record(z.string(), z.string()).optional(), 
    // Content / data bindings (Text, Items, Default, etc.)
    props: z.record(z.string(), z.string()).optional(), 
    children: z.array(AgentComponentSchema).default([]),
  })
);

export const AgentAppPayloadSchema = z.object({
  appName: z.string(),
  canvas: z.object({
    width: z.number(),
    height: z.number(),
    orientation: z.enum(["landscape", "portrait"]),
  }),
  screens: z.array(
    z.object({
      name: z.string(),
      root: AgentComponentSchema,
    })
  ),
});

export type AgentAppPayload = z.infer<typeof AgentAppPayloadSchema>;
