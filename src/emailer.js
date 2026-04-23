import { callModel } from "./openaiClient.js";
import { loadPrompt } from "./promptLoader.js";

export async function generateClientEmail({ client, brief }) {
  const systemPrompt = await loadPrompt("email.txt");

  const rawText = await callModel({
    client,
    systemPrompt,
    userPrompt: `Raw author brief:\n\n${brief}`,
    maxOutputTokens: 900
  });

  return {
    ok: true,
    kind: "clientEmail",
    rawText
  };
}
