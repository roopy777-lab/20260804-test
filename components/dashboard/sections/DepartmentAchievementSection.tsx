"use client";

import useSWR from "swr";
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from "recharts";
import { fetcher, buildQuery } from "@/lib/api-client";
import type { Department, DashboardCommonFilter, DepartmentAchievementResponse } from "@/lib/types";
import Section from "@/components/dashboard/Section";
import { CATEGORICAL, CHROME } from "@/lib/chart-colors";

export default function DepartmentAchievementSection({ filter }: { filter: DashboardCommonFilter }) {
  const query = buildQuery({ ...filter });
  const { data, isLoading } = useSWR<DepartmentAchievementResponse>(
    `/dashboard/department-achievement${query}`,
    fetcher,
  );
  const { data: allDepartments } = useSWR<Department[]>("/departments", fetcher);

  if (isLoading || !data) {
    return (
      <Section title="학과별 학업성취도">
        <p className="text-sm text-slate-400">불러오는 중...</p>
      </Section>
    );
  }

  const chartData = data.items.map((item) => ({
    name: item.departmentName,
    averageTotalScore: item.averageTotalScore,
  }));

  const coveredIds = new Set(data.items.map((i) => i.departmentId));
  const uncovered = (allDepartments ?? []).filter((d) => !coveredIds.has(d.id));

  return (
    <Section title="학과별 학업성취도" description="평균 합계점수 내림차순. 성적이 없는 학과는 인원 0으로 표시됩니다.">
      <ResponsiveContainer width="100%" height={280}>
        <BarChart data={chartData} margin={{ left: 0, right: 16 }}>
          <CartesianGrid strokeDasharray="3 3" stroke={CHROME.grid} vertical={false} />
          <XAxis dataKey="name" tick={{ fontSize: 12, fill: CHROME.mutedText }} stroke={CHROME.axis} />
          <YAxis tick={{ fontSize: 12, fill: CHROME.mutedText }} stroke={CHROME.axis} />
          <Tooltip formatter={(value) => (typeof value === "number" ? value.toFixed(1) : value)} />
          <Bar dataKey="averageTotalScore" name="평균 합계점수" fill={CATEGORICAL[0]} radius={[4, 4, 0, 0]} />
        </BarChart>
      </ResponsiveContainer>

      <div className="mt-4 max-h-72 overflow-auto">
        <table className="w-full text-sm">
          <thead className="sticky top-0 bg-white text-left text-xs text-slate-500">
            <tr>
              <th className="py-1.5">학과</th>
              <th className="py-1.5 text-right">인원</th>
              <th className="py-1.5 text-right">평균</th>
              <th className="py-1.5 text-right">중앙값</th>
              <th className="py-1.5 text-right">표준편차</th>
              <th className="py-1.5 text-right">평균GPA</th>
              <th className="py-1.5 text-right">A등급 비율</th>
              <th className="py-1.5 text-right">F등급 비율</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {data.items.map((item) => (
              <tr key={item.departmentId}>
                <td className="py-1.5 text-slate-700">{item.departmentName}</td>
                <td className="py-1.5 text-right text-slate-600">{item.studentCount}</td>
                <td className="py-1.5 text-right font-medium text-slate-800">{item.averageTotalScore.toFixed(1)}</td>
                <td className="py-1.5 text-right text-slate-600">{item.medianTotalScore ?? "-"}</td>
                <td className="py-1.5 text-right text-slate-600">
                  {item.stddevTotalScore !== null ? item.stddevTotalScore.toFixed(2) : "-"}
                </td>
                <td className="py-1.5 text-right text-slate-600">{item.averageGpa.toFixed(2)}</td>
                <td className="py-1.5 text-right text-slate-600">{item.aGradeRate.toFixed(1)}%</td>
                <td className="py-1.5 text-right text-slate-600">{item.fGradeRate.toFixed(1)}%</td>
              </tr>
            ))}
            {uncovered.map((dept) => (
              <tr key={dept.id} className="text-slate-300">
                <td className="py-1.5">{dept.name}</td>
                <td className="py-1.5 text-right">0</td>
                <td className="py-1.5 text-right" colSpan={6}>
                  성적 데이터 없음
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </Section>
  );
}
