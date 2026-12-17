import yaml from "js-yaml";

const LAYOUT_KEYS = new Set(["X", "Y", "Width", "Height", "LayoutDirection", "LayoutAlignItems", "LayoutJustifyContent", "LayoutGap"]);
const STYLE_KEYS = new Set(["Fill", "Color", "BorderColor", "BorderThickness", "RadiusTopLeft", "Font", "Size", "FontWeight", "Align", "PaddingTop", "PaddingBottom", "PaddingLeft", "PaddingRight"]);
const EVENT_KEYS = new Set(["OnSelect", "OnChange", "OnVisible", "OnHidden", "OnStart", "OnReset"]);

function parseControlKey(key: string): { name: string; type: string } | null {
  const match = key.match(/^(.+?)\s+As\s+(.+)$/);
  if (!match) return null;
  return { name: match[1].trim(), type: match[2].trim() };
}

function cleanFormula(value: unknown): string {
  const str = String(value ?? "").trim();
  // Power Fx YAML prefixes formulas with '='
  return str.startsWith("=") ? str.slice(1).trim() : str;
}

function transformControl(name: string, type: string, rawNode: Record<string, any>) {
  const layout: Record<string, string> = {};
  const styles: Record<string, string> = {};
  const events: Record<string, string> = {};
  const props: Record<string, string> = {};
  const children: any[] = [];

  for (const [key, value] of Object.entries(rawNode)) {
    const childMeta = parseControlKey(key);
    if (childMeta && value && typeof value === "object") {
      children.push(transformControl(childMeta.name, childMeta.type, value));
      continue;
    }

    if (value === null || value === undefined || key === "Control") continue;

    const cleaned = cleanFormula(value);
    if (LAYOUT_KEYS.has(key)) {
      layout[key] = cleaned;
    } else if (STYLE_KEYS.has(key)) {
      styles[key] = cleaned;
    } else if (EVENT_KEYS.has(key)) {
      events[key] = cleaned;
    } else {
      props[key] = cleaned;
    }
  }

  return {
    id: name,
    powerAppType: type,
    ...(Object.keys(layout).length > 0 && { layout }),
    ...(Object.keys(styles).length > 0 && { styles }),
    ...(Object.keys(events).length > 0 && { events }),
    ...(Object.keys(props).length > 0 && { props }),
    children,
  };
}

export function buildAgentPayload(
  propertiesJsonString: string,
  screenYamlFiles: Record<string, string> // e.g., { "HomeScreen.fx.yaml": "..." }
): AgentAppPayload {
  // Validate Properties.json
  const appProps = RawPropertiesSchema.parse(JSON.parse(propertiesJsonString));

  const screens = Object.entries(screenYamlFiles).map(([filename, yamlContent]) => {
    const rawYaml = RawScreenYamlSchema.parse(yaml.load(yamlContent));
    
    const [screenKey, screenNode] = Object.entries(rawYaml)[0];
    const meta = parseControlKey(screenKey) ?? { name: filename.replace(".fx.yaml", ""), type: "screen" };

    return {
      name: meta.name,
      root: transformControl(meta.name, meta.type, screenNode),
    };
  });

  return AgentAppPayloadSchema.parse({
    appName: appProps.Name ?? "PowerApp",
    canvas: {
      width: appProps.DocumentLayoutWidth,
      height: appProps.DocumentLayoutHeight,
      orientation: appProps.DocumentLayoutOrientation,
    },
    screens,
  });
}
