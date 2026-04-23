import { callModel } from "./openaiClient.js";
import { loadPrompt } from "./promptLoader.js";

function extractJson(text) {
  const trimmed = text.trim();

  if (trimmed.startsWith("{") && trimmed.endsWith("}")) {
    return trimmed;
  }

  const start = trimmed.indexOf("{");
  const end = trimmed.lastIndexOf("}");

  if (start === -1 || end === -1 || end <= start) {
    return trimmed;
  }

  return trimmed.slice(start, end + 1);
}

export async function generateProjectPlan({ client, brief }) {
  const systemPrompt = await loadPrompt("plan.txt");

  const rawText = await callModel({
    client,
    systemPrompt,
    userPrompt: `Raw author brief:\n\n${brief}`,
    maxOutputTokens: 1800
  });

  try {
    return {
      ok: true,
      kind: "projectPlan",
      data: JSON.parse(extractJson(rawText)),
      rawText
    };
  } catch (error) {
    return {
      ok: false,
      kind: "projectPlan",
      error: `Plan JSON could not be parsed: ${error.message}`,
      rawText
    };
  }
}
