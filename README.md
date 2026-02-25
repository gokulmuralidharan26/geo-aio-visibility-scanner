# AI Visibility Scanner

> GEO / AIO console for beauty & wellness brands — internal performance marketing tool.

Simulates how AI assistants (ChatGPT, Gemini, Perplexity, Google AI Overviews) talk about your brand across consumer queries, then generates a prioritized GEO/AIO playbook.

---

## Quick Start

### 1. Install dependencies

```bash
npm install
```

### 2. Set up environment variables

```bash
cp .env.local.example .env.local
```

Edit `.env.local` and add your API key:

```env
LLM_PROVIDER="navigator"
NAVIGATOR_TOOLKIT_API_KEY="your-key-here"
NAVIGATOR_MODEL="oss-120b-instruct"
```

### 3. Run the dev server

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

---

## Switching LLM Providers

### UF Navigator (default)

```env
LLM_PROVIDER="navigator"
NAVIGATOR_TOOLKIT_API_KEY="..."
NAVIGATOR_MODEL="oss-120b-instruct"
```

Calls: `https://api.ai.it.ufl.edu/v1/chat/completions`

### OpenAI

```env
LLM_PROVIDER="openai"
OPENAI_API_KEY="sk-..."
OPENAI_MODEL="gpt-4.1-mini"
```

---

## How It Works

1. **Brand Setup** — Enter your brand name, website, category, target regions, and AI surfaces.
2. **Consumer Queries** — Add the shopping questions your customers ask.
3. **Run AI Scan** — The app calls the LLM to simulate how AI assistants would answer each query and whether your brand is recommended.
4. **Results Tabs**:
   - **Overview** — Visibility score, brand vs. competitor positioning themes.
   - **By Query** — Per-query breakdown: mentioned/not, answer summary, recommended brands.
   - **Competitors** — Which brands appear most often and in what context.
   - **GEO Playbook** — Prioritized quick wins, content/schema, and authority/PR recommendations.
5. **Export** — Download the full report as JSON.

---

## Tech Stack

- **Next.js 14+** (App Router)
- **TypeScript**
- **Tailwind CSS v4**
- **LLM**: UF Navigator OSS 120B (default) or OpenAI GPT-4.x

---

## Project Structure

```
app/
  api/scan/route.ts     — POST handler: LLM calls, scoring, report assembly
  page.tsx              — Main client component
  layout.tsx
  globals.css
components/
  BrandSetupCard.tsx    — Brand name, category, regions, surfaces
  QuerySetCard.tsx      — Add/remove consumer queries with intent tags
  ResultsTabs.tsx       — Overview, By Query, Competitors, GEO Playbook tabs
lib/
  scanTypes.ts          — Shared TypeScript types
  llmClient.ts          — Navigator + OpenAI abstraction
```
