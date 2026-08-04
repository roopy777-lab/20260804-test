"use client";

import { useState } from "react";
import useSWR from "swr";
import { fetcher, buildQuery } from "@/lib/api-client";
import type { DashboardCommonFilter, AtRiskStudentsResponse } from "@/lib/types";
import Section from "@/components/dashboard/Section";
import { input, label } from "@/lib/ui";
import { STATUS } from "@/lib/chart-colors";

export default function AtRiskStudentsSection({ filter }: { filter: DashboardCommonFilter }) {
  const [averageBelow, setAverageBelow] = useState(60);
  const [failCountAtLeast, setFailCountAtLeast] = useState(1);
  const query = buildQuery({ ...filter, averageBelow, failCountAtLeast });
  const { data, isLoading } = useSWR<AtRiskStudentsResponse>(`/dashboard/at-risk-students${query}`, fetcher);

  return (
    <Section
      title="학사경고 위험군 학생"
      description="F학점 개수 또는 평균 성취도 기준에 해당하는 학생 (위험한 순)"
      action={
        <div className="flex flex-wrap items-end gap-3">
          <div>
            <label className={label}>평균 성취도 미만(%)</label>
            <input
              type="number"
              min={0}
              max={100}
              className={`${input} w-24`}
              value={averageBelow}
              onChange={(e) => setAverageBelow(Number(e.target.value))}
            />
          </div>
          <div>
            <label className={label}>F학점 개수 이상</label>
            <input
              type="number"
              min={1}
              className={`${input} w-24`}
              value={failCountAtLeast}
              onChange={(e) => setFailCountAtLeast(Number(e.target.value))}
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
                <th className="py-1.5">학번</th>
                <th className="py-1.5">이름</th>
                <th className="py-1.5">학과</th>
                <th className="py-1.5 text-right">F학점</th>
                <th className="py-1.5 text-right">평균 GPA</th>
                <th className="py-1.5 text-right">평균 성취도</th>
                <th className="py-1.5">사유</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {data.items.length === 0 && (
                <tr>
                  <td className="py-4 text-center text-slate-400" colSpan={7}>
                    위험군에 해당하는 학생이 없습니다.
                  </td>
                </tr>
              )}
              {data.items.map((item) => (
                <tr key={item.studentNumber}>
                  <td className="py-1.5 text-slate-600">{item.studentNumber}</td>
                  <td className="py-1.5 text-slate-700">{item.studentName}</td>
                  <td className="py-1.5 text-slate-600">{item.departmentName}</td>
                  <td className="py-1.5 text-right text-slate-600">{item.failCount}</td>
                  <td className="py-1.5 text-right text-slate-600">{item.averageGpa.toFixed(2)}</td>
                  <td className="py-1.5 text-right text-slate-600">{item.averagePercentage.toFixed(1)}%</td>
                  <td className="py-1.5">
                    <div className="flex flex-wrap gap-1">
                      {item.riskReasons.map((reason) => (
                        <span
                          key={reason}
                          className="rounded px-1.5 py-0.5 text-xs font-medium text-white"
                          style={{ backgroundColor: STATUS.critical }}
                        >
                          {reason}
                        </span>
                      ))}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </Section>
  );
}
