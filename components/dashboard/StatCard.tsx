/**
 * Dashboard summary tile. `accentClassName` sets the top accent bar's color
 * (a Tailwind border-t-* class) so SummarySection can give each stat its own
 * hue while still sharing one card shell.
 */
export default function StatCard({
  label,
  value,
  sub,
  accentClassName = "border-t-brand-500",
}: {
  label: string;
  value: string;
  sub?: string;
  accentClassName?: string;
}) {
  return (
    <div className={`rounded-lg border border-slate-200 border-t-4 bg-white p-4 ${accentClassName}`}>
      <p className="text-xs font-medium text-slate-500">{label}</p>
      <p className="mt-1 text-2xl font-semibold text-slate-900">{value}</p>
      {sub && <p className="mt-1 text-xs text-slate-400">{sub}</p>}
    </div>
  );
}
