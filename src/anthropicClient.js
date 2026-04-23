import Anthropic from "@anthropic-ai/sdk";

export const MODEL = "claude-sonnet-4-20250514";

export function createAnthropicClient() {
  const apiKey = process.env.ANTHROPIC_API_KEY;

  if (!apiKey) {
    throw new Error("Missing ANTHROPIC_API_KEY. Create a .env file using .env.example.");
  }

  return new Anthropic({ apiKey });
}

export async function callClaude({ client, systemPrompt, userPrompt, maxTokens = 1200 }) {
  const response = await client.messages.create({
    model: MODEL,
    max_tokens: maxTokens,
    temperature: 0.2,
    system: systemPrompt,
    messages: [
      {
        role: "user",
        content: userPrompt
      }
    ]
  });

  const textBlocks = response.content
    .filter((block) => block.type === "text")
    .map((block) => block.text);

  return textBlocks.join("\n").trim();
}
