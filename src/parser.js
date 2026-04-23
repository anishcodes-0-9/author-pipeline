const MAX_BRIEF_CHARS = 8000;

const FILLER_PATTERNS = [
  /^sent from my iphone$/i,
  /^sent from my ipad$/i,
  /^get outlook for ios$/i,
  /^confidentiality notice:?$/i
];

export function normalizeBrief(rawBrief) {
  const original = String(rawBrief || "");

  const cleanedLines = original
    .replace(/\r\n/g, "\n")
    .split("\n")
    .map((line) => line.trim())
    .filter((line) => line.length > 0)
    .filter((line) => !FILLER_PATTERNS.some((pattern) => pattern.test(line)));

  const normalized = cleanedLines.join("\n");

  if (!normalized) {
    return {
      brief: "",
      wasTrimmed: false,
      originalLength: original.length,
      normalizedLength: 0
    };
  }

  const wasTrimmed = normalized.length > MAX_BRIEF_CHARS;
  const brief = wasTrimmed
    ? normalized.slice(0, MAX_BRIEF_CHARS).trim()
    : normalized;

  return {
    brief,
    wasTrimmed,
    originalLength: original.length,
    normalizedLength: brief.length
  };
}
