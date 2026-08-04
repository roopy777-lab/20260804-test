"use client";

import useSWR from "swr";
import { fetcher, buildQuery } from "@/lib/api-client";
import type { DashboardCommonFilter, DepartmentLectureMatrixResponse } from "@/lib/types";
import Section from "@/components/dashboard/Section";

export default function DepartmentLectureMatrixSection({ filter }: { filter: DashboardCommonFilter }) {
  const query = buildQuery({ ...filter });
  const { data, isLoading } = useSWR<DepartmentLectureMatrixResponse>(
    `/dashboard/department-lecture-matrix${query}`,
    fetcher,
  );

  if (isLoading || !data) {
    return (
      <Section title="학과 × 강의 교차 통계">
        <p className="text-sm text-slate-400">불러오는 중...</p>
      </Section>
    );
  }

  const departmentNames = Array.from(new Set(data.rows.flatMap((row) => row.cells.map((c) => c.departmentName)))).sort();

  return (
    <Section
      title="학과 × 강의 교차 통계"
      description="셀 값은 강의 전체 평균 대비 편차(%p). 강의 난이도 영향을 제외한 학과 간 상대 성취 비교."
    >
      <div className="max-h-96 overflow-auto">
        <table className="w-full text-sm">
          <thead className="sticky top-0 bg-white text-left text-xs text-slate-500">
            <tr>
              <th className="py-1.5 pr-3">강의</th>
              <th className="py-1.5 pr-3 text-right">강의 평균</th>
              {departmentNames.map((name) => (
                <th key={name} className="px-2 py-1.5 text-right">
                  {name}
                </th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {data.rows.map((row) => {
              const cellByDept = new Map(row.cells.map((c) => [c.departmentName, c]));
              return (
                <tr key={row.lectureId}>
                  <td className="py-1.5 pr-3 text-slate-700">
                    {row.lectureName}
                    <span className="ml-1 text-xs text-slate-400">({row.term})</span>
                  </td>
                  <td className="py-1.5 pr-3 text-right font-medium text-slate-800">
                    {row.averageTotalScore.toFixed(1)}
                  </td>
                  {departmentNames.map((name) => {
                    const cell = cellByDept.get(name);
                    if (!cell) {
                      return (
                        <td key={name} className="px-2 py-1.5 text-right text-slate-300">
                          -
                        </td>
                      );
                    }
                    const deviation = cell.deviationFromLectureAverage;
                    return (
                      <td
                        key={name}
                        className={`px-2 py-1.5 text-right ${deviation > 0 ? "text-green-700" : deviation < 0 ? "text-red-600" : "text-slate-600"}`}
                        title={`${cell.studentCount}명 · 평균 ${cell.averageTotalScore.toFixed(1)}`}
                      >
                        {deviation > 0 ? "+" : ""}
                        {deviation.toFixed(1)}
                      </td>
                    );
                  })}
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </Section>
  );
}
