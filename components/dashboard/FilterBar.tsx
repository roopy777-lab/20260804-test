"use client";

import useSWR from "swr";
import { fetcher } from "@/lib/api-client";
import type { Department, Lecture } from "@/lib/types";
import type { DashboardCommonFilter } from "@/lib/types";
import { input, label } from "@/lib/ui";

export default function FilterBar({
  filter,
  onChange,
}: {
  filter: DashboardCommonFilter;
  onChange: (filter: DashboardCommonFilter) => void;
}) {
  const { data: departments } = useSWR<Department[]>("/departments", fetcher);
  const { data: lectures } = useSWR<Lecture[]>("/lectures", fetcher);

  const terms = Array.from(new Set((lectures ?? []).map((l) => l.term))).sort();

  return (
    <div className="mb-6 grid grid-cols-1 gap-3 rounded-lg border border-slate-200 bg-white p-4 sm:grid-cols-3">
      <div>
        <label className={label}>학기</label>
        <select
          className={input}
          value={filter.term ?? ""}
          onChange={(e) => onChange({ ...filter, term: e.target.value || undefined })}
        >
          <option value="">전체</option>
          {terms.map((term) => (
            <option key={term} value={term}>
              {term}
            </option>
          ))}
        </select>
      </div>
      <div>
        <label className={label}>학과</label>
        <select
          className={input}
          value={filter.departmentId ?? ""}
          onChange={(e) => onChange({ ...filter, departmentId: e.target.value || undefined })}
        >
          <option value="">전체</option>
          {departments?.map((dept) => (
            <option key={dept.id} value={dept.id}>
              {dept.name}
            </option>
          ))}
        </select>
      </div>
      <div>
        <label className={label}>강의</label>
        <select
          className={input}
          value={filter.lectureId ?? ""}
          onChange={(e) => onChange({ ...filter, lectureId: e.target.value || undefined })}
        >
          <option value="">전체</option>
          {lectures?.map((lecture) => (
            <option key={lecture.id} value={lecture.id}>
              {lecture.name} ({lecture.term})
            </option>
          ))}
        </select>
      </div>
    </div>
  );
}
