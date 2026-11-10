export type CoverageResult = {
  report: string;
  rating: "RECOMMEND" | "CONSIDER" | "PASS";
};

function estimatePageCount(text: string) {
  // Screenplay convention: ~55 lines/250 words per page.
  const words = text.split(/\s+/).filter(Boolean).length;
  return Math.max(1, Math.round(words / 250));
}

function countMatches(text: string, regex: RegExp) {
  return (text.match(regex) ?? []).length;
}

function detectGenreSignals(text: string) {
  const lower = text.toLowerCase();
  const signals: Record<string, RegExp> = {
    Horror: /\b(blood|scream|ghost|haunted|demon|kill(er)?|monster)\b/g,
    "Sci-Fi": /\b(spaceship|alien|robot|galaxy|laser|cyborg|planet|ai\b)\b/g,
    Romance: /\b(love|kiss|heart|relationship|date\b)\b/g,
    Comedy: /\b(laugh|joke|funny|hilarious|awkward)\b/g,
    Thriller: /\b(chase|escape|conspiracy|threat|danger|gun)\b/g,
    Drama: /\b(family|grief|loss|struggle|memory)\b/g,
  };
  const scored = Object.entries(signals)
    .map(([genre, regex]) => ({ genre, score: countMatches(lower, regex) }))
    .sort((a, b) => b.score - a.score)
    .filter((s) => s.score > 0);
  return scored.length > 0 ? scored.slice(0, 2).map((s) => s.genre) : ["Drama"];
}

export function generateScriptCoverage(params: {
  title: string;
  logline?: string;
  scriptText: string;
}): CoverageResult {
  const { title, logline, scriptText } = params;
  const text = scriptText.trim();

  const pageEstimate = estimatePageCount(text);
  const intCount = countMatches(text, /\bINT\.?\s/gi);
  const extCount = countMatches(text, /\bEXT\.?\s/gi);
  const sceneCount = intCount + extCount;
  const dialogueLines = countMatches(text, /^[A-Z][A-Z\s.'-]{1,30}$/gm);
  const genres = detectGenreSignals(text);

  const characterNames = Array.from(
    new Set(
      (text.match(/^[A-Z][A-Z\s.'-]{1,24}$/gm) ?? [])
        .map((s) => s.trim())
        .filter((s) => s.length > 1 && !/^(INT|EXT|FADE|CUT TO|THE END)/.test(s)),
    ),
  ).slice(0, 8);

  const strengths: string[] = [];
  const weaknesses: string[] = [];

  if (sceneCount >= 6) {
    strengths.push("Good scene variety with a healthy mix of settings, which should keep the visual rhythm dynamic.");
  } else {
    weaknesses.push(
      "Very few distinct scene headings detected — consider whether the story is too contained to one or two locations for its length.",
    );
  }

  if (extCount > 0 && intCount > 0) {
    strengths.push("Balanced interior/exterior mix avoids a visually flat, single-location feel.");
  } else if (intCount > extCount * 3) {
    weaknesses.push("Heavily interior-weighted — could benefit from an exterior sequence to vary the visual palette.");
  }

  if (dialogueLines >= 10) {
    strengths.push("Dialogue-driven scenes suggest strong character voice opportunities.");
  }

  if (pageEstimate < 5) {
    weaknesses.push("Sample is short — coverage below is based on the excerpt provided and should be revisited on the full draft.");
  } else if (pageEstimate > 130) {
    weaknesses.push("Page count runs long for the genre; tighten scenes that don't advance plot or character.");
  }

  if (characterNames.length <= 1) {
    weaknesses.push("Couldn't clearly detect multiple named characters from formatting — verify character cues are in proper ALL CAPS screenplay format.");
  } else if (characterNames.length >= 2) {
    strengths.push(`Clear character cues detected (${characterNames.slice(0, 4).join(", ")}${characterNames.length > 4 ? ", …" : ""}), supporting readability.`);
  }

  if (strengths.length === 0) strengths.push("The premise has a clear enough setup to build coverage notes around.");
  if (weaknesses.length === 0) weaknesses.push("No major structural red flags detected in this excerpt — deeper craft notes would require the full draft.");

  let rating: CoverageResult["rating"] = "CONSIDER";
  if (strengths.length >= weaknesses.length + 1 && sceneCount >= 4) {
    rating = "RECOMMEND";
  } else if (weaknesses.length >= strengths.length + 2) {
    rating = "PASS";
  }

  const derivedLogline =
    logline?.trim() ||
    `A protagonist navigates a ${genres[0].toLowerCase()} scenario across ${sceneCount || "several"} scenes, driving toward an unresolved central conflict revealed in the excerpt.`;

  const report = `# Script Coverage: ${title || "Untitled Script"}

## Logline
${derivedLogline}

## Genre & Comparable Feel
Primary genre signal: **${genres.join(" / ")}**. Position this alongside recent titles in the same genre lane when pitching to producers or financiers.

## Quick Stats
- Estimated page count: ~${pageEstimate} pages
- Scene headings detected: ${sceneCount} (${intCount} INT / ${extCount} EXT)
- Dialogue cue lines detected: ${dialogueLines}
- Named characters detected: ${characterNames.length > 0 ? characterNames.join(", ") : "none clearly detected"}

## Strengths
${strengths.map((s) => `- ${s}`).join("\n")}

## Weaknesses
${weaknesses.map((s) => `- ${s}`).join("\n")}

## Structure Notes
Check that the inciting incident lands by roughly page 10-12, a clear midpoint turn exists near the halfway mark, and the excerpt builds toward an escalating "all is lost" beat before resolution. Scenes that don't shift the protagonist's goal, knowledge, or relationships are prime candidates to cut or combine.

## Marketability
Based on the location and cast footprint implied by this excerpt, this reads as a ${sceneCount > 15 ? "mid-to-larger" : "contained, lower-budget-friendly"} production — a useful selling point for indie financing conversations.

## Overall Rating: ${rating}
${
  rating === "RECOMMEND"
    ? "Strong foundation — proceed to a full-draft read and consider for further development."
    : rating === "CONSIDER"
      ? "Promising elements are present but need another pass before moving forward with confidence."
      : "Structural or clarity issues outweigh the current strengths for this excerpt; a substantial rewrite is recommended before resubmission."
}`;

  return { report, rating };
}
