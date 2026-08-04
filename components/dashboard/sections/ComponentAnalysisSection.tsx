"use client";

import useSWR from "swr";
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from "recharts";
import { fetcher, buildQuery } from "@/lib/api-client";
import type { DashboardCommonFilter, ComponentAnalysisResponse } from "@/lib/types";
import Section from "@/components/dashboard/Section";
import { CATEGORICAL, CHROME } from "@/lib/chart-colors";

export default function ComponentAnalysisSection({ filter }: { filter: DashboardCommonFilter }) {
  const query = buildQuery({ ...filter });
  const { data, isLoading } = useSWR<ComponentAnalysisResponse>(`/dashboard/component-analysis${query}`, fetcher);

  if (isLoading || !data) {
    return (
      <Section title="평가항목별 분석">
        <p className="text-sm text-slate-400">불러오는 중...</p>
      </Section>
    );
  }

  const chartData = [
    { name: "중간고사", value: data.overall.midtermExamAverage },
    { name: "중간과제", value: data.overall.midtermAssignmentAverage },
    { name: "기말고사", value: data.overall.finalExamAverage },
    { name: "기말과제", value: data.overall.finalAssignmentAverage },
  ];

  return (
    <Section
      title="평가항목별 분석"
      description={`시험-과제 격차 ${data.overall.examVsAssignmentGap.toFixed(1)}점 · 전-후반부 향상도 ${data.overall.improvement.toFixed(1)}점 (개선 ${data.overall.improvedStudentRate.toFixed(1)}%)`}
    >
      <ResponsiveContainer width="100%" height={240}>
        <BarChart data={chartData} margin={{ left: 0, right: 16 }}>
          <CartesianGrid strokeDasharray="3 3" stroke={CHROME.grid} vertical={false} />
          <XAxis dataKey="name" tick={{ fontSize: 12, fill: CHROME.mutedText }} stroke={CHROME.axis} />
          <YAxis tick={{ fontSize: 12, fill: CHROME.mutedText }} stroke={CHROME.axis} />
          <Tooltip formatter={(value) => (typeof value === "number" ? value.toFixed(1) : value)} />
          <Bar dataKey="value" name="평균 점수" fill={CATEGORICAL[0]} radius={[4, 4, 0, 0]} />
        </BarChart>
      </ResponsiveContainer>

      <div className="mt-4 max-h-72 overflow-auto">
        <table className="w-full text-sm">
          <thead className="sticky top-0 bg-white text-left text-xs text-slate-500">
            <tr>
              <th className="py-1.5">강의</th>
              <th className="py-1.5">학기</th>
              <th className="py-1.5 text-right">시험평균</th>
              <th className="py-1.5 text-right">과제평균</th>
              <th className="py-1.5 text-right">시험-과제 격차</th>
              <th className="py-1.5 text-right">향상도</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {data.byLecture.map((lec) => (
              <tr key={lec.lectureId}>
                <td className="py-1.5 text-slate-700">{lec.lectureName}</td>
                <td className="py-1.5 text-slate-500">{lec.term}</td>
                <td className="py-1.5 text-right text-slate-600">{lec.examAverage.toFixed(1)}</td>
                <td className="py-1.5 text-right text-slate-600">{lec.assignmentAverage.toFixed(1)}</td>
                <td className="py-1.5 text-right text-slate-600">{lec.examVsAssignmentGap.toFixed(1)}</td>
                <td className="py-1.5 text-right text-slate-600">{lec.improvement.toFixed(1)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </Section>
  );
}
