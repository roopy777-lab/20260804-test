// Shared Tailwind class strings for buttons/inputs so every CRUD page
// (departments, courses, grade-scales, scores) and dashboard filter looks
// consistent without each page re-typing the same utility classes.

/** Primary action button (e.g. "저장", "+ 학과 추가"). Uses the brand accent (see globals.css). */
export const btnPrimary =
  "rounded-md bg-brand-600 px-3 py-2 text-sm font-medium text-white hover:bg-brand-700 disabled:opacity-50";
/** Secondary/cancel button, and the active/inactive toggle pair in TermTrendSection. */
export const btnSecondary =
  "rounded-md border border-slate-300 px-3 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50 disabled:opacity-50";
/** Inline text-only destructive action (row-level "삭제" links in tables). */
export const btnDanger = "text-sm font-medium text-red-600 hover:text-red-700";
/** Unused placeholder for a future plain text link style; kept for parity with the other btn* tokens. */
export const btnLink = "text-sm font-medium text-slate-600 hover:text-slate-900";
/** Standard text/number/select input used across all form modals. */
export const input =
  "w-full rounded-md border border-slate-300 px-3 py-2 text-sm focus:border-brand-500 focus:outline-none focus:ring-2 focus:ring-brand-100";
/** Form field label paired with `input`. */
export const label = "mb-1 block text-sm font-medium text-slate-700";
/** Row hover affordance for CRUD list tables (departments/lectures/grade-scales/scores). */
export const tableRow = "hover:bg-slate-50";
