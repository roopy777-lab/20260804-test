"use client";

import useSWR from "swr";
import { PieChart, Pie, Cell, Tooltip, Legend, ResponsiveContainer } from "recharts";
import { fetcher } from "@/lib/api-client";
import type { DashboardSummary } from "@/lib/types";
import StatCard from "@/components/dashboard/StatCard";
import Section from "@/components/dashboard/Section";
import { CATEGORICAL } from "@/lib/chart-colors";

export default function SummarySection() {
  const { data, isLoading } = useSWR<DashboardSummary>("/dashboard/summary", fetcher);

  if (isLoading || !data) {
    return <div className="rounded-lg border border-slate-200 bg-white p-6 text-sm text-slate-400">불러오는 중...</div>;
  }

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-2 gap-4 sm:grid-cols-5">
        <StatCard label="학과 수" value={String(data.totalDepartments)} accentClassName="border-t-brand-500" />
        <StatCard label="강의 수" value={String(data.totalLectures)} accentClassName="border-t-sky-500" />
        <StatCard label="성적 건수" value={String(data.totalStudentScores)} accentClassName="border-t-teal-500" />
        <StatCard label="평균 합계점수" value={data.averageTotalScore.toFixed(1)} accentClassName="border-t-amber-500" />
        <StatCard label="평균 GPA" value={data.averageGpa.toFixed(2)} sub="4.5 만점" accentClassName="border-t-fuchsia-500" />
      </div>

      <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
        <Section title="등급 분포">
          <ResponsiveContainer width="100%" height={260}>
            <PieChart>
              <Pie
                data={data.gradeDistribution}
                dataKey="count"
                nameKey="grade"
                innerRadius={50}
                outerRadius={90}
                paddingAngle={2}
              >
                {data.gradeDistribution.map((entry, index) => (
                  <Cell key={entry.grade} fill={CATEGORICAL[index % CATEGORICAL.length]} stroke="#fcfcfb" strokeWidth={2} />
                ))}
              </Pie>
              <Tooltip
                formatter={(value, _name, item) => [`${value}명 (${item.payload.percentage}%)`, item.payload.grade]}
              />
              <Legend />
            </PieChart>
          </ResponsiveContainer>
        </Section>

        <Section title="학과별 평균 합계점수">
          <div className="max-h-[260px] overflow-y-auto">
            <table className="w-full text-sm">
              <thead className="sticky top-0 bg-white text-left text-xs text-slate-500">
                <tr>
                  <th className="py-1.5">학과</th>
                  <th className="py-1.5 text-right">인원</th>
                  <th className="py-1.5 text-right">평균 합계점수</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {data.departmentStats.map((d) => (
                  <tr key={d.departmentName}>
                    <td className="py-1.5 text-slate-700">{d.departmentName}</td>
                    <td className="py-1.5 text-right text-slate-600">{d.studentCount}</td>
                    <td className="py-1.5 text-right font-medium text-slate-800">{d.averageTotalScore.toFixed(1)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Section>
      </div>
    </div>
  );
}
