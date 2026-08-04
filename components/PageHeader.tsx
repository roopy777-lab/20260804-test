import { ReactNode } from "react";

export default function PageHeader({
  title,
  description,
  action,
}: {
  title: string;
  description?: string;
  action?: ReactNode;
}) {
  return (
    <div className="mb-6 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
      <div>
        <h1 className="flex items-center gap-2 text-2xl font-semibold tracking-tight text-slate-900">
          <span className="h-5 w-1.5 rounded-full bg-brand-600" aria-hidden="true" />
          {title}
        </h1>
        {description && <p className="mt-1 pl-3.5 text-sm text-slate-600">{description}</p>}
      </div>
      {action}
    </div>
  );
}
