# Author Pipeline

Author Pipeline is a Node.js CLI automation that converts an unstructured author brief into three publishing operations artifacts:

1. A structured project plan
2. A week-by-week production timeline
3. A client kickoff email

It is designed for publishing teams, author services teams, and operations teams that need to turn messy author intake notes into execution-ready materials quickly.

## Problem

Publishing teams often receive project context in messy formats:

- copied email threads
- sales call notes
- vague intake form responses
- rough manuscript descriptions
- bullet-point requirements
- incomplete client context

Before work can begin, someone has to translate that raw information into a plan, timeline, and client-facing message. That handoff is repetitive, manual, and easy to delay.

Author Pipeline automates the first version of that handoff.

## Solution

The CLI accepts a raw author brief, normalizes the input, sends it to OpenAI through three parallel API calls, and saves the generated outputs as Markdown files.

Each output type has its own editable prompt file:

- `prompts/plan.txt`
- `prompts/timeline.txt`
- `prompts/email.txt`

This keeps business logic separate from application code so prompts can be tuned without changing JavaScript.

## Generated Artifacts

### Project Plan

The project plan is generated as structured JSON and formatted into Markdown.

It includes:

- project summary
- author name, if available
- book type
- project phases
- phase goals
- deliverables
- suggested owners
- key risks
- immediate next steps

### Timeline

The timeline is generated as a Markdown table.

It includes:

- week
- task
- owner
- expected output
- status

### Client Email

The email is generated as a professional kickoff message.

It includes:

- acknowledgement of the author's project
- relevant project details from the brief
- clear next steps
- professional publishing operations tone

## Features

- Interactive CLI input
- Piped input for demos and repeatable runs
- Messy author brief cleanup
- OpenAI Responses API integration through the official SDK
- Three parallel model calls using `Promise.all()`
- Separate editable prompt files
- Structured JSON prompting for the project plan
- Markdown output files
- Timestamped artifact filenames
- Terminal previews of generated artifacts
- Runtime summary
- Empty input validation
- Missing API key validation
- Long brief trimming
- Malformed JSON fallback handling
- Partial failure handling
- GitHub-safe secret management
- Example briefs for testing and demos

## Tech Stack

- Node.js 20+
- JavaScript ES Modules
- OpenAI Responses API
- `openai`
- `dotenv`
- Markdown

## Project Structure

```text
author-pipeline/
├── index.js
├── package.json
├── package-lock.json
├── README.md
├── .env.example
├── .gitignore
├── prompts/
│   ├── plan.txt
│   ├── timeline.txt
│   └── email.txt
├── src/
│   ├── openaiClient.js
│   ├── parser.js
│   ├── promptLoader.js
│   ├── planner.js
│   ├── timeline.js
│   ├── emailer.js
│   └── formatter.js
├── examples/
│   ├── clean-brief.txt
│   ├── messy-brief.txt
│   └── vague-brief.txt
└── output/
    └── .gitkeep
```

## Setup

Install dependencies:

```bash
npm install
```

Create a local environment file:

```bash
cp .env.example .env
```

Add your OpenAI API key to `.env`:

```text
OPENAI_API_KEY=your_real_key_here
```

The `.env` file is ignored by Git and must not be committed.

## Usage

Run the interactive CLI:

```bash
npm start
```

Paste an author brief. Type `END` on its own line when finished.

Example brief:

```text
Author is Maya Rao. She is writing a practical guide for first-time founders about building calm, sustainable startups. She has a rough manuscript and wants help with editing, cover design, launch planning, and a realistic timeline.
END
```

For repeatable demos, pipe one of the examples into the CLI:

```bash
cat examples/messy-brief.txt | npm start
```

Or use the built-in demo script:

```bash
npm run demo
```

## Output

Generated files are written to `output/`.

Example filenames:

```text
output/2026-04-23_10-45-12_project-plan.md
output/2026-04-23_10-45-12_timeline.md
output/2026-04-23_10-45-12_client-email.md
```

Output filenames include a timestamp so repeated runs do not overwrite previous results.

Generated Markdown files are ignored by Git. Only `output/.gitkeep` is committed so the folder exists in the repository.

## Example Briefs

The repository includes three sample briefs:

```text
examples/clean-brief.txt
examples/messy-brief.txt
examples/vague-brief.txt
```

These cover clean, messy, and vague author intake styles.

## How It Works

1. `index.js` starts the CLI and collects input.
2. `parser.js` normalizes whitespace, removes common filler, and trims very long briefs.
3. `openaiClient.js` creates the OpenAI client.
4. `planner.js` asks OpenAI for structured JSON.
5. `timeline.js` asks OpenAI for a Markdown table.
6. `emailer.js` asks OpenAI for a professional email body.
7. `formatter.js` formats, previews, and saves the artifacts.

The three model calls are executed with `Promise.all()` so they run concurrently.

## Error Handling

| Case | Behavior |
| --- | --- |
| Missing API key | Stops with a clear setup message |
| Empty brief | Stops before calling OpenAI |
| Long brief | Trims input before sending it to OpenAI |
| Malformed plan JSON | Saves the raw plan response with a warning |
| One generation fails | Saves the other successful artifacts |
| Missing output folder | Recreates the output folder automatically |

## Validation

Run syntax checks:

```bash
npm run check
```

Validate empty input handling:

```bash
printf "" | npm start
```

Validate full generation:

```bash
npm run demo
```

Confirm generated files:

```bash
ls -lt output | head
```

## Security Notes

The following files and folders are intentionally ignored by Git:

- `.env`
- `.env.save`
- `*.save`
- `node_modules/`
- generated files inside `output/`

The `.env.example` file is safe to commit because it contains only a placeholder key.

Never commit a real OpenAI API key.

## Current Limitations

- The app does not currently accept file path arguments directly.
- Generated artifacts are saved locally only.
- There are no automated tests yet.
- There is no web interface.

## Future Improvements

- Add file input support, such as `npm start examples/messy-brief.txt`
- Add automated tests for parser and formatter behavior
- Add JSON export for downstream systems
- Add Notion, Slack, or HubSpot integrations
- Add a lightweight web interface for non-technical users
- Add configurable model and temperature settings
- Add cost and latency logging
- Add batch processing for multiple author briefs
- Add saved run metadata

## Demo Walkthrough

A strong demo should show:

1. A messy author brief in `examples/messy-brief.txt`.
2. The CLI running with `npm run demo`.
3. The terminal previews for the project plan, timeline, and client email.
4. The saved Markdown files in `output/`.
5. The editable prompt files in `prompts/`.
6. The `.env.example` and `.gitignore` files to show safe configuration.

## Portfolio Summary

Built a publishing pipeline automation in Node.js using the OpenAI Responses API. The tool accepts a raw author brief, runs three parallel AI calls for a project plan, timeline, and client email draft, and saves production-ready Markdown artifacts. The prompt-as-config structure allows non-engineers to adjust output behavior without changing application code.
