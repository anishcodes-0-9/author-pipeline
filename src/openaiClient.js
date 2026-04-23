import OpenAI from "openai";

export const MODEL = "gpt-5.2";

export function createOpenAIClient() {
  const apiKey = process.env.OPENAI_API_KEY;

  if (!apiKey) {
    throw new Error("Missing OPENAI_API_KEY. Create a .env file using .env.example.");
  }

  return new OpenAI({ apiKey });
}

export async function callModel({ client, systemPrompt, userPrompt, maxOutputTokens = 1200 }) {
  const response = await client.responses.create({
    model: MODEL,
    instructions: systemPrompt,
    input: userPrompt,
    max_output_tokens: maxOutputTokens
  });

  return response.output_text.trim();
}
