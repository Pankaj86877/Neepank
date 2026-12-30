export interface LandingToolItem {
  priority: number;
  id: string;
  num: string;
  slug: string;
  finalName: string;
  shortDesc: string;
  landingDesc: string;
  icon: string;
  color: string;
  rgb: string;
  category: string;
  alternativeNames: string[];
  searchKeywords: string[];
}

export const LANDING_CATEGORY_FILTERS: ReadonlyArray<string> = [
  "All Tools",
  "PDF",
  "Image",
  "Extraction",
  "Sharing",
  "Video",
  "Design",
  "Developer",
];

const LANDING_LEGACY_ALIASES: Record<string, string> = {
  "pdf-ppt-doc-to-image": "extractor",
  "image-converter": "format-converter",
};

export function resolveLandingTool(
  tools: LandingToolItem[],
  value: string
): LandingToolItem | undefined {
  const byId = tools.find((t) => t.id === value);
  if (byId) return byId;
  const bySlug = tools.find((t) => t.slug === value);
  if (bySlug) return bySlug;
  const aliasId = LANDING_LEGACY_ALIASES[value];
  return aliasId ? tools.find((t) => t.id === aliasId) : undefined;
}

export function searchLandingTools(
  tools: LandingToolItem[],
  rawQuery: string
): LandingToolItem[] {
  const q = rawQuery.trim().toLowerCase();
  if (!q) return tools;

  const scored: Array<{ tool: LandingToolItem; score: number }> = [];

  for (const tool of tools) {
    const name = tool.finalName.toLowerCase();
    const cat = tool.category.toLowerCase();
    const desc = `${tool.shortDesc} ${tool.landingDesc}`.toLowerCase();
    const altNames = tool.alternativeNames.map((a) => a.toLowerCase());
    const keywords = tool.searchKeywords.map((k) => k.toLowerCase());

    let score = 0;

    if (name === q || keywords.includes(q) || altNames.includes(q)) {
      score = 100;
    } else if (name.startsWith(q)) {
      score = 90;
    } else if (keywords.some((k) => k.includes(q)) || altNames.some((a) => a.includes(q))) {
      score = 80;
    } else if (name.includes(q)) {
      score = 70;
    } else if (cat.includes(q)) {
      score = 55;
    } else if (desc.includes(q)) {
      score = 40;
    } else {
      const tokens = q.split(/\s+/).filter(Boolean);
      const haystack = `${name} ${altNames.join(" ")} ${keywords.join(" ")} ${cat} ${desc}`;
      if (tokens.length > 1 && tokens.every((tok) => haystack.includes(tok))) {
        score = 60;
      }
    }

    if (score > 0) {
      scored.push({ tool, score });
    }
  }

  scored.sort((a, b) => {
    if (b.score !== a.score) return b.score - a.score;
    return a.tool.priority - b.tool.priority;
  });

  return scored.map((s) => s.tool);
}
