export type BrandState = {
  name: string;
  website: string;
  category: "Beauty" | "Skincare" | "Haircare" | "Body" | "Wellness" | "Other" | "";
  regions: string[];
  surfaces: string[];
};

export type QueryItem = {
  id: string;
  text: string;
  intent: "Discovery" | "Comparison" | "Problem" | "Routine" | "Other";
  tags: string[];
};

export type PerQueryResult = {
  brandMentioned: boolean;
  brandPosition: number | null;
  answerSummary: string;
  descriptionOfBrand: string | null;
  recommendedBrands: string[];
  tags: string[];
};

export type QueryResultRow = {
  query: string;
  intent?: string;
  result: PerQueryResult;
};

export type PlaybookItemCategory = "Content" | "Technical" | "Off-site";
export type PlaybookImpact = "High" | "Medium" | "Low";

export type PlaybookItem = {
  title: string;
  category: PlaybookItemCategory;
  impact: PlaybookImpact;
  description: string;
  addresses: string[];
};

export type VisibilitySummary = {
  totalQueries: number;
  mentionedCount: number;
  visibilityScore: number;
  topCompetitors: {
    name: string;
    mentionCount: number;
  }[];
};

export type PositioningThemes = {
  brandThemes: string[];
  competitorThemes: string[];
};

export type Playbook = {
  quickWins: PlaybookItem[];
  contentAndSchema: PlaybookItem[];
  authorityAndPR: PlaybookItem[];
};

export type ScanResponse = {
  brand: Omit<BrandState, "surfaces"> & { surfaces: string[] };
  queries: QueryResultRow[];
  visibilitySummary: VisibilitySummary;
  positioningThemes: PositioningThemes;
  playbook: Playbook;
};

export type ScanRequestBody = {
  brand: BrandState;
  queries: { text: string; intent?: string }[];
};
