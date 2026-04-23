import "dotenv/config";
import readline from "node:readline/promises";
import { stdin as input, stdout as output } from "node:process";

import { createAnthropicClient } from "./src/anthropicClient.js";
import { normalizeBrief } from "./src/parser.js";
import { generateProjectPlan } from "./src/planner.js";
import { generateTimeline } from "./src/timeline.js";
import { generateClientEmail } from "./src/emailer.js";
import { printRunSummary, saveArtifacts } from "./src/formatter.js";

function printWelcome() {
  console.log("\nAuthor Brief -> Publishing Pipeline");
  console.log("Paste a messy author brief, then press Enter twice to generate artifacts.\n");
}

async function collectMultilineInput() {
  const rl = readline.createInterface({ input, output });
  const lines = [];

  try {
    while (true) {
      const line = await rl.question(lines.length === 0 ? "> " : "");
      if (line.trim() === "") {
        break;
      }

      lines.push(line);
    }
  } finally {
    rl.close();
  }

  return lines.join("\n");
}

async function settleArtifact(label, promise) {
  try {
    return await promise;
  } catch (error) {
    return {
      ok: false,
      kind: label,
      error: error.message
    };
  }
}

async function main() {
  printWelcome();

  const rawBrief = await collectMultilineInput();
  const normalizedBrief = normalizeBrief(rawBrief);

  if (!normalizedBrief.brief) {
    console.error("\nNo author brief provided. Please run the command again and paste a brief.\n");
    process.exitCode = 1;
    return;
  }

  let client;

  try {
    client = createAnthropicClient();
  } catch (error) {
    console.error(`\n${error.message}\n`);
    process.exitCode = 1;
    return;
  }

  console.log("\nGenerating project plan, timeline, and client email...\n");

  const [projectPlan, timeline, clientEmail] = await Promise.all([
    settleArtifact("projectPlan", generateProjectPlan({ client, brief: normalizedBrief.brief })),
    settleArtifact("timeline", generateTimeline({ client, brief: normalizedBrief.brief })),
    settleArtifact("clientEmail", generateClientEmail({ client, brief: normalizedBrief.brief }))
  ]);

  const savedFiles = await saveArtifacts({
    projectPlan,
    timeline,
    clientEmail
  });

  printRunSummary({
    normalizedBrief,
    projectPlan,
    timeline,
    clientEmail,
    savedFiles
  });
}

main().catch((error) => {
  console.error("\nUnexpected error:");
  console.error(error);
  process.exitCode = 1;
});
