"use client";

import useSWR from "swr";
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ReferenceLine, ResponsiveContainer } from "recharts";
import { fetcher, buildQuery } from "@/lib/api-client";
import type { DashboardCommonFilter, LectureDifficultyResponse } from "@/lib/types";
import Section from "@/components/dashboard/Section";
import { CATEGORICAL, STATUS, CHROME } from "@/lib/chart-colors";

export default function LectureDifficultySection({ filter }: { filter: DashboardCommonFilter }) {
  const query = buildQuery({ ...filter });
  const { data, isLoading } = useSWR<LectureDifficultyResponse>(`/dashboard/lecture-difficulty${query}`, fetcher);

  if (isLoading || !data) {
    return (
      <Section title="강의별 난이도">
        <p className="text-sm text-slate-400">불러오는 중...</p>
      </Section>
    );
  }

  const chartData = data.items.map((item) => ({
    name: item.lectureName,
    averageTotalScore: item.averageTotalScore,
  }));

  return (
    <Section
      title="강의별 난이도"
      description={`평균 합계점수 내림차순 (쉬운 강의부터). 전체 가중평균 ${data.overallAverageTotalScore.toFixed(1)}점`}
    >
      <ResponsiveContainer width="100%" height={280}>
        <BarChart data={chartData} margin={{ left: 0, right: 16 }}>
          <CartesianGrid strokeDasharray="3 3" stroke={CHROME.grid} vertical={false} />
          <XAxis dataKey="name" tick={{ fontSize: 12, fill: CHROME.mutedText }} stroke={CHROME.axis} />
          <YAxis tick={{ fontSize: 12, fill: CHROME.mutedText }} stroke={CHROME.axis} />
          <Tooltip formatter={(value) => (typeof value === "number" ? value.toFixed(1) : value)} />
          <ReferenceLine y={data.overallAverageTotalScore} stroke={CHROME.axis} strokeDasharray="4 4" />
          <Bar dataKey="averageTotalScore" name="평균 합계점수" fill={CATEGORICAL[0]} radius={[4, 4, 0, 0]} />
        </BarChart>
      </ResponsiveContainer>

      <div className="mt-4 max-h-72 overflow-auto">
        <table className="w-full text-sm">
          <thead className="sticky top-0 bg-white text-left text-xs text-slate-500">
            <tr>
              <th className="py-1.5">강의</th>
              <th className="py-1.5">학기</th>
              <th className="py-1.5 text-right">인원</th>
              <th className="py-1.5 text-right">평균</th>
              <th className="py-1.5 text-right">평균GPA</th>
              <th className="py-1.5 text-right">A등급</th>
              <th className="py-1.5 text-right">F등급</th>
              <th className="py-1.5">특이사항</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {data.items.map((item) => (
              <tr key={item.lectureId}>
                <td className="py-1.5 text-slate-700">{item.lectureName}</td>
                <td className="py-1.5 text-slate-500">{item.term}</td>
                <td className="py-1.5 text-right text-slate-600">{item.studentCount}</td>
                <td className="py-1.5 text-right font-medium text-slate-800">{item.averageTotalScore.toFixed(1)}</td>
                <td className="py-1.5 text-right text-slate-600">{item.averageGpa.toFixed(2)}</td>
                <td className="py-1.5 text-right text-slate-600">{item.aGradeRate.toFixed(1)}%</td>
                <td className="py-1.5 text-right text-slate-600">{item.fGradeRate.toFixed(1)}%</td>
                <td className="py-1.5">
                  <div className="flex gap-1">
                    {item.gradeInflation && (
                      <span
                        className="rounded px-1.5 py-0.5 text-xs font-medium text-white"
                        style={{ backgroundColor: STATUS.warning }}
                      >
                        학점 인플레이션
                      </span>
                    )}
                    {item.difficultyOutlier && (
                      <span
                        className="rounded px-1.5 py-0.5 text-xs font-medium text-white"
                        style={{ backgroundColor: item.difficultyOutlier === "HARD" ? STATUS.critical : STATUS.good }}
                      >
                        {item.difficultyOutlier === "HARD" ? "어려운 강의" : "쉬운 강의"}
                      </span>
                    )}
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </Section>
  );
}
