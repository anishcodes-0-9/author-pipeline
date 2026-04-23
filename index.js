import "dotenv/config";
import readline from "node:readline/promises";
import { stdin as input, stdout as output } from "node:process";

import { createOpenAIClient } from "./src/openaiClient.js";
import { normalizeBrief } from "./src/parser.js";
import { generateProjectPlan } from "./src/planner.js";
import { generateTimeline } from "./src/timeline.js";
import { generateClientEmail } from "./src/emailer.js";
import { printRunSummary, saveArtifacts } from "./src/formatter.js";

function printWelcome() {
  console.log("\nAuthor Brief -> Publishing Pipeline");

  if (input.isTTY) {
    console.log("Paste a messy author brief. Type END on its own line when finished.\n");
  } else {
    console.log("Reading author brief from stdin...\n");
  }
}

async function collectInteractiveInput() {
  const rl = readline.createInterface({ input, output });
  const lines = [];

  try {
    while (true) {
      const line = await rl.question(lines.length === 0 ? "> " : "");
      if (line.trim().toUpperCase() === "END") {
        break;
      }

      lines.push(line);
    }
  } finally {
    rl.close();
  }

  return lines.join("\n");
}

async function collectPipedInput() {
  const chunks = [];

  for await (const chunk of input) {
    chunks.push(chunk);
  }

  return Buffer.concat(chunks).toString("utf8");
}

async function collectInput() {
  if (input.isTTY) {
    return collectInteractiveInput();
  }

  return collectPipedInput();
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

  const startedAt = Date.now();
  const rawBrief = await collectInput();
  const normalizedBrief = normalizeBrief(rawBrief);

  if (!normalizedBrief.brief) {
    console.error("\nNo author brief provided. Please run the command again and paste a brief.\n");
    process.exitCode = 1;
    return;
  }

  let client;

  try {
    client = createOpenAIClient();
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
    savedFiles,
    runtimeMs: Date.now() - startedAt
  });
}

main().catch((error) => {
  console.error("\nUnexpected error:");
  console.error(error);
  process.exitCode = 1;
});
