import { callModel } from "./openaiClient.js";
import { loadPrompt } from "./promptLoader.js";

export async function generateTimeline({ client, brief }) {
  const systemPrompt = await loadPrompt("timeline.txt");

  const rawText = await callModel({
    client,
    systemPrompt,
    userPrompt: `Raw author brief:\n\n${brief}`,
    maxOutputTokens: 1400
  });

  return {
    ok: true,
    kind: "timeline",
    rawText
  };
}
