import { callClaude } from "./anthropicClient.js";
import { loadPrompt } from "./promptLoader.js";

export async function generateTimeline({ client, brief }) {
  const systemPrompt = await loadPrompt("timeline.txt");

  const rawText = await callClaude({
    client,
    systemPrompt,
    userPrompt: `Raw author brief:\n\n${brief}`,
    maxTokens: 1400
  });

  return {
    ok: true,
    kind: "timeline",
    rawText
  };
}
