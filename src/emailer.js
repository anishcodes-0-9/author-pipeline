import { callClaude } from "./anthropicClient.js";
import { loadPrompt } from "./promptLoader.js";

export async function generateClientEmail({ client, brief }) {
  const systemPrompt = await loadPrompt("email.txt");

  const rawText = await callClaude({
    client,
    systemPrompt,
    userPrompt: `Raw author brief:\n\n${brief}`,
    maxTokens: 900
  });

  return {
    ok: true,
    kind: "clientEmail",
    rawText
  };
}
