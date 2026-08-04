// Chart color tokens sourced from the dataviz skill's validated light-mode
// reference palette (see references/palette.md in that skill). Values are
// copied verbatim — do not hand-tune individual hexes here, since the set
// is only guaranteed colorblind-safe as a whole, validated ordering.

/**
 * Fixed-order categorical palette. Always assign colors by *index order*
 * (slot 1, 2, 3, ...) to a fixed set of series — never re-sort or cycle
 * per render, since the CVD-safety guarantee depends on this exact order
 * (see TermTrendSection, which caps series at CATEGORICAL.length for the
 * same reason).
 */
export const CATEGORICAL = [
  "#2a78d6", // 1 blue
  "#eb6834", // 2 orange
  "#1baf7a", // 3 aqua
  "#eda100", // 4 yellow
  "#e87ba4", // 5 magenta
  "#008300", // 6 green
  "#4a3aa7", // 7 violet
  "#e34948", // 8 red
] as const;

/**
 * Status colors reserved for state (good/warning/serious/critical) badges —
 * e.g. LectureDifficultySection's gradeInflation/difficultyOutlier tags and
 * AtRiskStudentsSection's risk reasons. Never reused as a categorical series
 * color, and always paired with a text label (some of these are sub-3:1
 * contrast on a light surface by design, so color alone isn't legible).
 */
export const STATUS = {
  good: "#0ca30c",
  warning: "#fab219",
  serious: "#ec835a",
  critical: "#d03b3b",
} as const;

/** Chart chrome (grid lines, axis lines, muted/secondary text) for a light surface. */
export const CHROME = {
  grid: "#e1e0d9",
  axis: "#c3c2b7",
  mutedText: "#898781",
  secondaryText: "#52514e",
};
