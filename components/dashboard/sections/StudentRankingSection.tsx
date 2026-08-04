"use client";

import { useState } from "react";
import useSWR from "swr";
import { fetcher, buildQuery } from "@/lib/api-client";
import type { DashboardCommonFilter, StudentRankingResponse } from "@/lib/types";
import Section from "@/components/dashboard/Section";
import { input, label } from "@/lib/ui";

export default function StudentRankingSection({ filter }: { filter: DashboardCommonFilter }) {
  const [limit, setLimit] = useState(10);
  const [minLectureCount, setMinLectureCount] = useState(1);
  const query = buildQuery({ ...filter, limit, minLectureCount });
  const { data, isLoading } = useSWR<StudentRankingResponse>(`/dashboard/student-ranking${query}`, fetcher);

  return (
    <Section
      title="학생 종합 성적 랭킹"
      description="학번 단위 종합 평균 평점(GPA) 기준"
      action={
        <div className="flex flex-wrap items-end gap-3">
          <div>
            <label className={label}>상위 인원</label>
            <input
              type="number"
              min={1}
              max={100}
              className={`${input} w-24`}
              value={limit}
              onChange={(e) => setLimit(Number(e.target.value))}
            />
          </div>
          <div>
            <label className={label}>최소 수강 강의 수</label>
            <input
              type="number"
              min={1}
              className={`${input} w-24`}
              value={minLectureCount}
              onChange={(e) => setMinLectureCount(Number(e.target.value))}
            />
          </div>
        </div>
      }
    >
      {isLoading || !data ? (
        <p className="text-sm text-slate-400">불러오는 중...</p>
      ) : (
        <div className="max-h-96 overflow-auto">
          <table className="w-full text-sm">
            <thead className="sticky top-0 bg-white text-left text-xs text-slate-500">
              <tr>
                <th className="py-1.5">순위</th>
                <th className="py-1.5">학번</th>
                <th className="py-1.5">이름</th>
                <th className="py-1.5">학과</th>
                <th className="py-1.5 text-right">수강 강의 수</th>
                <th className="py-1.5 text-right">평균 GPA</th>
                <th className="py-1.5 text-right">평균 합계점수</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {data.items.length === 0 && (
                <tr>
                  <td className="py-4 text-center text-slate-400" colSpan={7}>
                    조회된 데이터가 없습니다.
                  </td>
                </tr>
              )}
              {data.items.map((item) => (
                <tr key={item.studentNumber}>
                  <td className="py-1.5 font-semibold text-slate-800">{item.rank}</td>
                  <td className="py-1.5 text-slate-600">{item.studentNumber}</td>
                  <td className="py-1.5 text-slate-700">{item.studentName}</td>
                  <td className="py-1.5 text-slate-600">{item.departmentName}</td>
                  <td className="py-1.5 text-right text-slate-600">{item.lectureCount}</td>
                  <td className="py-1.5 text-right font-medium text-slate-800">{item.averageGpa.toFixed(2)}</td>
                  <td className="py-1.5 text-right text-slate-600">{item.averageTotalScore.toFixed(1)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </Section>
  );
}
