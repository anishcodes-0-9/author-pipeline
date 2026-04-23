import { mkdir, writeFile } from "node:fs/promises";
import path from "node:path";

function timestampForFilename(date = new Date()) {
  return date.toISOString().replace(/\..+$/, "").replaceAll(":", "-").replace("T", "_");
}

function markdownList(items = []) {
  if (!Array.isArray(items) || items.length === 0) {
    return "- Not specified";
  }

  return items.map((item) => `- ${item}`).join("\n");
}

function formatProjectPlan(result) {
  if (!result.ok) {
    return `# Project Plan

> Warning: OpenAI returned a response, but it could not be parsed as valid JSON.

## Parser Error

${result.error}

## Raw Plan Response

${result.rawText}
`;
  }

  const plan = result.data;
  const phases = Array.isArray(plan.phases) ? plan.phases : [];

  const phaseMarkdown = phases.length
    ? phases
        .map((phase, index) => {
          const deliverables = markdownList(phase.deliverables);

          return `## Phase ${index + 1}: ${phase.name || "Untitled Phase"}

**Goal:** ${phase.goal || "Not specified"}

**Suggested Owner:** ${phase.suggested_owner || "Not specified"}

**Deliverables:**
${deliverables}

**Notes:** ${phase.notes || "None"}`;
        })
        .join("\n\n")
    : "## Phases\n\n- Not specified";

  return `# Project Plan

## Summary

${plan.project_summary || "Not specified"}

## Project Details

- **Author:** ${plan.author_name || "Unknown"}
- **Book Type:** ${plan.book_type || "Unknown"}

${phaseMarkdown}

## Key Risks

${markdownList(plan.key_risks)}

## Next Steps

${markdownList(plan.next_steps)}
`;
}

function formatFailedArtifact(title, result) {
  return `# ${title}

> This artifact could not be generated.

## Error

${result.error || "Unknown error"}
`;
}

function previewText(text, maxChars = 900) {
  const normalized = String(text || "").trim();

  if (normalized.length <= maxChars) {
    return normalized;
  }

  return `${normalized.slice(0, maxChars).trim()}...`;
}

function previewProjectPlan(projectPlan) {
  if (!projectPlan.ok) {
    return formatFailedArtifact("Project Plan", projectPlan);
  }

  return formatProjectPlan(projectPlan);
}

function printArtifactPreview(title, content) {
  console.log(`\n--- ${title} Preview ---`);
  console.log(previewText(content));
}

export async function saveArtifacts({ projectPlan, timeline, clientEmail }) {
  const outputDir = path.join(process.cwd(), "output");
  await mkdir(outputDir, { recursive: true });

  const stamp = timestampForFilename();

  const artifacts = [
    {
      name: "Project Plan",
      filename: `${stamp}_project-plan.md`,
      content: projectPlan.ok ? formatProjectPlan(projectPlan) : formatFailedArtifact("Project Plan", projectPlan)
    },
    {
      name: "Timeline",
      filename: `${stamp}_timeline.md`,
      content: timeline.ok ? `# Timeline\n\n${timeline.rawText}\n` : formatFailedArtifact("Timeline", timeline)
    },
    {
      name: "Client Email",
      filename: `${stamp}_client-email.md`,
      content: clientEmail.ok ? `# Client Email\n\n${clientEmail.rawText}\n` : formatFailedArtifact("Client Email", clientEmail)
    }
  ];

  const saved = [];

  for (const artifact of artifacts) {
    const filePath = path.join(outputDir, artifact.filename);
    await writeFile(filePath, artifact.content, "utf8");

    saved.push({
      name: artifact.name,
      filePath
    });
  }

  return saved;
}

export function printRunSummary({ normalizedBrief, projectPlan, timeline, clientEmail, savedFiles, runtimeMs }) {
  console.log("\nAuthor Pipeline Complete\n");

  if (normalizedBrief.wasTrimmed) {
    console.log("Note: The brief was longer than 8,000 characters and was trimmed before sending to OpenAI.\n");
  }

  const statuses = [
    ["Project Plan", projectPlan.ok],
    ["Timeline", timeline.ok],
    ["Client Email", clientEmail.ok]
  ];

  console.log("Artifact status:");
  for (const [name, ok] of statuses) {
    console.log(`- ${name}: ${ok ? "Generated" : "Generated with warning"}`);
  }

  if (typeof runtimeMs === "number") {
    console.log(`\nRun time: ${(runtimeMs / 1000).toFixed(1)}s`);
  }

  printArtifactPreview("Project Plan", previewProjectPlan(projectPlan));
  printArtifactPreview("Timeline", timeline.ok ? timeline.rawText : formatFailedArtifact("Timeline", timeline));
  printArtifactPreview("Client Email", clientEmail.ok ? clientEmail.rawText : formatFailedArtifact("Client Email", clientEmail));

  console.log("\nSaved files:");
  for (const file of savedFiles) {
    console.log(`- ${file.name}: ${file.filePath}`);
  }

  console.log("");
}
