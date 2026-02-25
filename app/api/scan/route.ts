import { NextRequest, NextResponse } from "next/server";
import { callStructuredJsonChat } from "@/lib/llmClient";
import type {
  BrandState,
  PerQueryResult,
  QueryResultRow,
  VisibilitySummary,
  PositioningThemes,
  Playbook,
  ScanResponse,
  ScanRequestBody,
} from "@/lib/scanTypes";

// ─── Prompt builders ────────────────────────────────────────────────────────

function buildPerQuerySystem(): string {
  return `You are an evaluation engine for a beauty and wellness performance marketing agency.
Your job is to simulate how a modern AI assistant (like ChatGPT, Gemini, or Perplexity) would respond to a consumer's shopping question, and then analyze whether a specific brand would be recommended.

Do NOT write a conversational answer.
Do NOT explain your reasoning.

You MUST reply with a single valid JSON object that strictly matches this TypeScript type:

{
  "brandMentioned": boolean,
  "brandPosition": number | null,
  "answerSummary": string,
  "descriptionOfBrand": string | null,
  "recommendedBrands": string[],
  "tags": string[]
}

- brandMentioned: true if the target brand is one of the recommended brands.
- brandPosition: 1-based rank of the target brand among recommended brands (or null if not recommended).
- answerSummary: a short 1–2 sentence summary of how an AI would answer the consumer.
- descriptionOfBrand: how the AI would describe THIS target brand in that answer (or null if not mentioned).
- recommendedBrands: 2–5 realistic brand names an AI might recommend for this query.
- tags: 3–7 lowercase slug-style tags summarizing the query and context (e.g. "discovery", "dark-spots", "sensitive-skin", "retinol").

Rules:
- Reply with JSON only, no backticks, no extra text.
- Use double quotes for all keys and string values.
- Do not include comments.`;
}

function buildPerQueryUser(
  brand: BrandState,
  queryText: string
): string {
  const regionsJoined = brand.regions.length > 0 ? brand.regions.join(", ") : "Global";
  return `You are evaluating AI visibility for a brand.

Target brand: "${brand.name}"
Brand website: "${brand.website}"
Category: "${brand.category}"
Regions: ${regionsJoined}

Consumer question:
"${queryText}"

Simulate how a modern AI assistant would think about this question and which brands it would recommend.
Then, produce the JSON object described in the system prompt.`;
}

function buildPositioningSystem(): string {
  return `You are an analyst for a beauty and wellness performance marketing agency.
You are given structured data about how AI assistants talk about a brand across many queries.
Your job is to summarize positioning themes for our brand and for competitors.

You MUST respond with a single JSON object of this form:
{
  "brandThemes": string[],
  "competitorThemes": string[]
}

- brandThemes: 3–7 concise phrases describing how AI tends to describe our brand.
- competitorThemes: 3–7 concise phrases describing how AI tends to describe other brands that are recommended instead of us.

Return JSON only, with double-quoted keys and values, and no extra text.`;
}

function buildPositioningUser(
  brand: BrandState,
  queryResults: QueryResultRow[]
): string {
  const compact = queryResults.map((r) => ({
    query: r.query,
    brandMentioned: r.result.brandMentioned,
    answerSummary: r.result.answerSummary,
    descriptionOfBrand: r.result.descriptionOfBrand,
    recommendedBrands: r.result.recommendedBrands,
    tags: r.result.tags,
  }));

  return `Here is the data:
- Brand name: "${brand.name}"
- Category: "${brand.category}"

Query-level results:
${JSON.stringify(compact, null, 2)}

Each query result includes:
- consumer query
- whether the brand was mentioned
- answerSummary
- descriptionOfBrand
- recommendedBrands
- tags

Analyze recurring patterns in the descriptions and recommendations.
Focus on high-level themes like "gentle for sensitive skin", "premium anti-aging", "budget-friendly drugstore", "dermatologist-recommended", "clean ingredients", etc.
Output only the JSON object.`;
}

function buildPlaybookSystem(): string {
  return `You are a senior performance marketing strategist at a beauty and wellness agency.
You specialize in SEO, AIO (AI optimization), and Generative Engine Optimization (GEO).
You are given structured data about a brand's AI visibility across many consumer queries.

Your job is to generate a prioritized GEO/AIO playbook with concrete, realistic recommendations.

You MUST respond with a JSON object of this exact shape:
{
  "quickWins": [
    {
      "title": string,
      "category": "Content" | "Technical" | "Off-site",
      "impact": "High" | "Medium" | "Low",
      "description": string,
      "addresses": string[]
    }
  ],
  "contentAndSchema": [...same shape...],
  "authorityAndPR": [...same shape...]
}

Rules:
- Use 2–5 items per section.
- Make each item specific and actionable for beauty/wellness brands.
- addresses should reference relevant intent types or themes (e.g. "dark-spot-queries", "routine-building", "pregnancy-safe", "acne-prone", "ai-not-mentioning-brand").
- Do not mention LLMs directly in the user-facing description; talk in terms of content, SEO, authority, and AI visibility.
- Output only the JSON object, with double quotes and no comments.`;
}

function buildPlaybookUser(
  brand: BrandState,
  visibilitySummary: VisibilitySummary,
  positioningThemes: PositioningThemes,
  queryResults: QueryResultRow[]
): string {
  const compact = queryResults.map((r) => ({
    query: r.query,
    intent: r.intent,
    brandMentioned: r.result.brandMentioned,
    tags: r.result.tags,
    answerSummary: r.result.answerSummary,
    descriptionOfBrand: r.result.descriptionOfBrand,
  }));

  return `Brand:
- Name: "${brand.name}"
- Website: "${brand.website}"
- Category: "${brand.category}"

AI visibility summary:
${JSON.stringify(visibilitySummary, null, 2)}

Positioning themes:
${JSON.stringify(positioningThemes, null, 2)}

Query results:
${JSON.stringify(compact, null, 2)}

Generate a GEO/AIO playbook that:
- Improves how often AI assistants mention this brand for high-intent queries.
- Aligns AI descriptions with the brand's desired positioning.
- Uses content, schema, and off-site authority in a way that is realistic for beauty and wellness brands.

Return only the JSON object.`;
}

// ─── JSON parsing helpers ────────────────────────────────────────────────────

function extractJson(raw: string): string {
  // Strip markdown code fences if present
  const fenced = raw.match(/```(?:json)?\s*([\s\S]*?)```/);
  if (fenced) return fenced[1].trim();

  // Find first { or [ and last } or ]
  const firstBrace = raw.indexOf("{");
  const firstBracket = raw.indexOf("[");
  let start = -1;
  if (firstBrace === -1) start = firstBracket;
  else if (firstBracket === -1) start = firstBrace;
  else start = Math.min(firstBrace, firstBracket);

  if (start === -1) return raw.trim();

  const lastBrace = raw.lastIndexOf("}");
  const lastBracket = raw.lastIndexOf("]");
  const end = Math.max(lastBrace, lastBracket);

  if (end === -1) return raw.trim();
  return raw.slice(start, end + 1);
}

async function parseJsonWithRetry<T>(
  raw: string,
  label: string
): Promise<T> {
  try {
    return JSON.parse(extractJson(raw)) as T;
  } catch {
    // One retry: ask LLM to fix the JSON
    try {
      const fixed = await callStructuredJsonChat({
        system: "You are a JSON repair assistant. Return only valid JSON, no explanation.",
        user: `Fix this invalid JSON and return only the corrected JSON:\n\n${raw}`,
        temperature: 0,
      });
      return JSON.parse(extractJson(fixed)) as T;
    } catch {
      throw new Error(`Failed to parse JSON for ${label}: ${raw.slice(0, 200)}`);
    }
  }
}

// ─── Core analysis functions ─────────────────────────────────────────────────

async function analyzeQueryWithLLM(
  brand: BrandState,
  queryText: string
): Promise<PerQueryResult> {
  const raw = await callStructuredJsonChat({
    system: buildPerQuerySystem(),
    user: buildPerQueryUser(brand, queryText),
    temperature: 0.2,
  });

  return parseJsonWithRetry<PerQueryResult>(raw, `query: "${queryText}"`);
}

function computeVisibilitySummary(
  brand: BrandState,
  queryResults: QueryResultRow[]
): VisibilitySummary {
  const totalQueries = queryResults.length;
  const mentionedCount = queryResults.filter((r) => r.result.brandMentioned).length;
  const visibilityScore = totalQueries > 0
    ? Math.round((mentionedCount / totalQueries) * 100)
    : 0;

  const competitorCounts: Record<string, number> = {};
  const brandNameLower = brand.name.toLowerCase();

  for (const row of queryResults) {
    for (const comp of row.result.recommendedBrands) {
      if (comp.toLowerCase() !== brandNameLower) {
        competitorCounts[comp] = (competitorCounts[comp] ?? 0) + 1;
      }
    }
  }

  const topCompetitors = Object.entries(competitorCounts)
    .sort((a, b) => b[1] - a[1])
    .slice(0, 5)
    .map(([name, mentionCount]) => ({ name, mentionCount }));

  return { totalQueries, mentionedCount, visibilityScore, topCompetitors };
}

// ─── Route handler ───────────────────────────────────────────────────────────

export async function POST(req: NextRequest) {
  try {
    const body = (await req.json()) as ScanRequestBody;

    if (!body?.brand?.name?.trim()) {
      return NextResponse.json(
        { error: "Brand name is required." },
        { status: 400 }
      );
    }
    if (!Array.isArray(body.queries) || body.queries.length === 0) {
      return NextResponse.json(
        { error: "At least one query is required." },
        { status: 400 }
      );
    }

    const { brand, queries } = body;

    // 1. Analyze each query
    const queryResults: QueryResultRow[] = await Promise.all(
      queries.map(async (q) => {
        const result = await analyzeQueryWithLLM(brand, q.text);
        return {
          query: q.text,
          intent: q.intent,
          result,
        };
      })
    );

    // 2. Compute visibility summary (no LLM)
    const visibilitySummary = computeVisibilitySummary(brand, queryResults);

    // 3. Positioning themes
    const positioningRaw = await callStructuredJsonChat({
      system: buildPositioningSystem(),
      user: buildPositioningUser(brand, queryResults),
      temperature: 0.2,
    });
    const positioningThemes = await parseJsonWithRetry<PositioningThemes>(
      positioningRaw,
      "positioning themes"
    );

    // 4. Playbook
    const playbookRaw = await callStructuredJsonChat({
      system: buildPlaybookSystem(),
      user: buildPlaybookUser(brand, visibilitySummary, positioningThemes, queryResults),
      temperature: 0.3,
    });
    const playbook = await parseJsonWithRetry<Playbook>(playbookRaw, "playbook");

    // 5. Assemble response
    const response: ScanResponse = {
      brand,
      queries: queryResults,
      visibilitySummary,
      positioningThemes,
      playbook,
    };

    return NextResponse.json(response);
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : "Unknown error";
    console.error("[/api/scan] Error:", message);
    return NextResponse.json(
      { error: "Unable to complete scan", detail: message },
      { status: 500 }
    );
  }
}
