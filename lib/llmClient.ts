import OpenAI from "openai";

export type LLMProvider = "navigator" | "openai";

export const LLM_PROVIDER: LLMProvider =
  (process.env.LLM_PROVIDER as LLMProvider) || "navigator";

const NAVIGATOR_API_URL = "https://api.ai.it.ufl.edu/v1/chat/completions";
const NAVIGATOR_MODEL = process.env.NAVIGATOR_MODEL || "oss-120b-instruct";
const OPENAI_MODEL = process.env.OPENAI_MODEL || "gpt-4.1-mini";

type StructuredChatInput = {
  system: string;
  user: string;
  temperature?: number;
};

function getNavigatorKey(): string {
  const key = process.env.NAVIGATOR_TOOLKIT_API_KEY;
  if (!key) {
    throw new Error(
      "NAVIGATOR_TOOLKIT_API_KEY is not set. Please add it to your .env.local file."
    );
  }
  return key;
}

function getOpenAIKey(): string {
  const key = process.env.OPENAI_API_KEY;
  if (!key) {
    throw new Error(
      "OPENAI_API_KEY is not set. Please add it to your .env.local file."
    );
  }
  return key;
}

async function callNavigator(input: StructuredChatInput): Promise<string> {
  const apiKey = getNavigatorKey();

  const response = await fetch(NAVIGATOR_API_URL, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${apiKey}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      model: NAVIGATOR_MODEL,
      messages: [
        { role: "system", content: input.system },
        { role: "user", content: input.user },
      ],
      temperature: input.temperature ?? 0.2,
    }),
  });

  if (!response.ok) {
    const text = await response.text();
    throw new Error(
      `Navigator API error ${response.status}: ${text}`
    );
  }

  const data = await response.json();
  const content: string = data?.choices?.[0]?.message?.content ?? "";

  if (!content) {
    throw new Error("Navigator API returned an empty response.");
  }

  return content;
}

async function callOpenAI(input: StructuredChatInput): Promise<string> {
  getOpenAIKey();
  const openai = new OpenAI({ apiKey: process.env.OPENAI_API_KEY });

  const resp = await openai.chat.completions.create({
    model: OPENAI_MODEL,
    temperature: input.temperature ?? 0.2,
    messages: [
      { role: "system", content: input.system },
      { role: "user", content: input.user },
    ],
    response_format: { type: "json_object" },
  });

  const content = resp.choices[0]?.message?.content ?? "";

  if (!content) {
    throw new Error("OpenAI API returned an empty response.");
  }

  return content;
}

export async function callStructuredJsonChat(
  input: StructuredChatInput
): Promise<string> {
  if (LLM_PROVIDER === "openai") {
    return callOpenAI(input);
  }
  return callNavigator(input);
}
