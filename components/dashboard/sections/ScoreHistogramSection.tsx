"use client";

import useSWR from "swr";
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from "recharts";
import { fetcher, buildQuery } from "@/lib/api-client";
import type { DashboardCommonFilter, ScoreHistogramResponse } from "@/lib/types";
import Section from "@/components/dashboard/Section";
import { CATEGORICAL, CHROME } from "@/lib/chart-colors";

export default function ScoreHistogramSection({ filter }: { filter: DashboardCommonFilter }) {
  const query = buildQuery({ ...filter });
  const { data, isLoading } = useSWR<ScoreHistogramResponse>(`/dashboard/score-histogram${query}`, fetcher);

  if (isLoading || !data) {
    return (
      <Section title="점수 구간 분포">
        <p className="text-sm text-slate-400">불러오는 중...</p>
      </Section>
    );
  }

  return (
    <Section title="점수 구간 분포" description={`전체 ${data.totalCount}건, 구간 폭 ${data.bucketSize}점`}>
      <ResponsiveContainer width="100%" height={260}>
        <BarChart data={data.buckets} margin={{ left: 0, right: 16 }}>
          <CartesianGrid strokeDasharray="3 3" stroke={CHROME.grid} vertical={false} />
          <XAxis dataKey="label" tick={{ fontSize: 12, fill: CHROME.mutedText }} stroke={CHROME.axis} />
          <YAxis tick={{ fontSize: 12, fill: CHROME.mutedText }} stroke={CHROME.axis} />
          <Tooltip
            formatter={(value, name, item) => (name === "count" ? [`${value}명 (${item.payload.percentage}%)`, "인원"] : value)}
          />
          <Bar dataKey="count" name="인원" fill={CATEGORICAL[0]} radius={[4, 4, 0, 0]} />
        </BarChart>
      </ResponsiveContainer>
    </Section>
  );
}
