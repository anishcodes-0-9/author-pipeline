import { readFile } from "node:fs/promises";
import path from "node:path";

export async function loadPrompt(promptName) {
  const promptPath = path.join(process.cwd(), "prompts", promptName);
  return readFile(promptPath, "utf8");
}
