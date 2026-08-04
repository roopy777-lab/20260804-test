"use client";

import { useState } from "react";
import useSWR from "swr";
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from "recharts";
import { fetcher, buildQuery } from "@/lib/api-client";
import type { DashboardCommonFilter, TermTrendResponse } from "@/lib/types";
import Section from "@/components/dashboard/Section";
import { CATEGORICAL, CHROME } from "@/lib/chart-colors";
import { btnSecondary, btnPrimary } from "@/lib/ui";

const MAX_SERIES = CATEGORICAL.length;

export default function TermTrendSection({ filter }: { filter: DashboardCommonFilter }) {
  const [breakdown, setBreakdown] = useState<"none" | "department">("none");
  const query = buildQuery({ ...filter, breakdown });
  const { data, isLoading } = useSWR<TermTrendResponse>(`/dashboard/term-trend${query}`, fetcher);

  if (isLoading || !data) {
    return (
      <Section title="학기별 추이">
        <p className="text-sm text-slate-400">불러오는 중...</p>
      </Section>
    );
  }

  const shownSeries = data.departmentSeries.slice(0, MAX_SERIES);
  const omittedCount = data.departmentSeries.length - shownSeries.length;

  // 학과별 라인차트를 위해 학기를 x축으로 하고 학과별 값을 병합한 데이터로 재구성한다.
  const mergedByTerm = new Map<string, Record<string, number | string>>();
  if (breakdown === "department") {
    for (const series of shownSeries) {
      for (const point of series.points) {
        const row = mergedByTerm.get(point.term) ?? { term: point.term };
        row[series.departmentName] = point.averageTotalScore;
        mergedByTerm.set(point.term, row);
      }
    }
  } else {
    for (const point of data.points) {
      mergedByTerm.set(point.term, { term: point.term, 전체: point.averageTotalScore });
    }
  }
  const chartData = Array.from(mergedByTerm.values()).sort((a, b) => String(a.term).localeCompare(String(b.term)));

  return (
    <Section
      title="학기별 추이"
      description="학기별 평균 합계점수 변화"
      action={
        <div className="flex gap-2">
          <button
            className={breakdown === "none" ? btnPrimary : btnSecondary}
            onClick={() => setBreakdown("none")}
          >
            전체
          </button>
          <button
            className={breakdown === "department" ? btnPrimary : btnSecondary}
            onClick={() => setBreakdown("department")}
          >
            학과별
          </button>
        </div>
      }
    >
      <ResponsiveContainer width="100%" height={300}>
        <LineChart data={chartData} margin={{ left: 0, right: 16 }}>
          <CartesianGrid strokeDasharray="3 3" stroke={CHROME.grid} vertical={false} />
          <XAxis dataKey="term" tick={{ fontSize: 12, fill: CHROME.mutedText }} stroke={CHROME.axis} />
          <YAxis tick={{ fontSize: 12, fill: CHROME.mutedText }} stroke={CHROME.axis} />
          <Tooltip />
          <Legend />
          {breakdown === "none" ? (
            <Line type="monotone" dataKey="전체" stroke={CATEGORICAL[0]} strokeWidth={2} dot={{ r: 3 }} />
          ) : (
            shownSeries.map((series, index) => (
              <Line
                key={series.departmentId}
                type="monotone"
                dataKey={series.departmentName}
                stroke={CATEGORICAL[index % CATEGORICAL.length]}
                strokeWidth={2}
                dot={{ r: 3 }}
                connectNulls
              />
            ))
          )}
        </LineChart>
      </ResponsiveContainer>
      {omittedCount > 0 && (
        <p className="mt-2 text-xs text-slate-400">그 외 {omittedCount}개 학과는 표시 한도로 생략되었습니다.</p>
      )}
    </Section>
  );
}
