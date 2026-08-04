"use client";

import { useState } from "react";
import useSWR from "swr";
import { buildQuery, fetcher } from "@/lib/api-client";
import type { FindStudentScoresQuery, FindStudentScoresResponse } from "@/lib/types";
import PageHeader from "@/components/PageHeader";
import { btnSecondary, input, label } from "@/lib/ui";

const PAGE_SIZE = 20;

/** 성적관리 > 수강과목별 성적조회: search/browse recorded scores. Entry (upload) lives on /scores/upload. */
export default function ScoresLookupPage() {
  const [filters, setFilters] = useState<FindStudentScoresQuery>({ sortBy: "studentNumber", order: "ASC" });
  const [page, setPage] = useState(1);

  const query = buildQuery({ ...filters, page, pageSize: PAGE_SIZE });
  const { data, isLoading } = useSWR<FindStudentScoresResponse>(`/student-scores${query}`, fetcher);

  function updateFilter<K extends keyof FindStudentScoresQuery>(key: K, value: FindStudentScoresQuery[K]) {
    setPage(1);
    setFilters((f) => ({ ...f, [key]: value }));
  }

  return (
    <div>
      <PageHeader title="수강과목별 성적조회" description="강의별 수강생 성적을 검색합니다." />

      <div className="mb-4 grid grid-cols-2 gap-3 rounded-lg border border-slate-200 bg-white p-4 sm:grid-cols-4">
        <div>
          <label className={label}>강의명</label>
          <input
            className={input}
            value={filters.lectureName ?? ""}
            onChange={(e) => updateFilter("lectureName", e.target.value)}
            placeholder="자료구조"
          />
        </div>
        <div>
          <label className={label}>학생 이름</label>
          <input
            className={input}
            value={filters.studentName ?? ""}
            onChange={(e) => updateFilter("studentName", e.target.value)}
            placeholder="홍길동"
          />
        </div>
        <div>
          <label className={label}>학번</label>
          <input
            className={input}
            value={filters.studentNumber ?? ""}
            onChange={(e) => updateFilter("studentNumber", e.target.value)}
            placeholder="20231234"
          />
        </div>
        <div>
          <label className={label}>학과명</label>
          <input
            className={input}
            value={filters.departmentName ?? ""}
            onChange={(e) => updateFilter("departmentName", e.target.value)}
            placeholder="컴퓨터공학과"
          />
        </div>
        <div>
          <label className={label}>정렬 기준</label>
          <select
            className={input}
            value={filters.sortBy}
            onChange={(e) => updateFilter("sortBy", e.target.value as FindStudentScoresQuery["sortBy"])}
          >
            <option value="studentNumber">학번</option>
            <option value="studentName">이름</option>
            <option value="departmentName">학과</option>
            <option value="totalScore">합계점수</option>
            <option value="grade">등급</option>
          </select>
        </div>
        <div>
          <label className={label}>정렬 방향</label>
          <select
            className={input}
            value={filters.order}
            onChange={(e) => updateFilter("order", e.target.value as FindStudentScoresQuery["order"])}
          >
            <option value="ASC">오름차순</option>
            <option value="DESC">내림차순</option>
          </select>
        </div>
      </div>

      <div className="overflow-hidden rounded-lg border border-slate-200 bg-white">
        {/* This table has many columns, so it needs its own horizontal scroll container
            separate from the pagination footer below, which should stay fixed in place. */}
        <div className="overflow-x-auto">
          <table className="w-full min-w-[900px] text-sm">
            <thead className="bg-slate-50 text-left text-slate-500">
              <tr>
                <th className="px-4 py-3 font-medium">학번</th>
                <th className="px-4 py-3 font-medium">이름</th>
                <th className="px-4 py-3 font-medium">학과</th>
                <th className="px-4 py-3 font-medium">강의</th>
                <th className="px-4 py-3 font-medium text-right">중간고사</th>
                <th className="px-4 py-3 font-medium text-right">중간과제</th>
                <th className="px-4 py-3 font-medium text-right">기말고사</th>
                <th className="px-4 py-3 font-medium text-right">기말과제</th>
                <th className="px-4 py-3 font-medium text-right">합계</th>
                <th className="px-4 py-3 font-medium">등급</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {isLoading && (
                <tr>
                  <td className="px-4 py-6 text-center text-slate-400" colSpan={10}>
                    불러오는 중...
                  </td>
                </tr>
              )}
              {!isLoading && data?.data.length === 0 && (
                <tr>
                  <td className="px-4 py-6 text-center text-slate-400" colSpan={10}>
                    조회된 성적이 없습니다.
                  </td>
                </tr>
              )}
              {data?.data.map((score) => (
                <tr key={score.id}>
                  <td className="px-4 py-3 text-slate-600">{score.studentNumber}</td>
                  <td className="px-4 py-3 text-slate-800">{score.studentName}</td>
                  <td className="px-4 py-3 text-slate-600">{score.department.name}</td>
                  <td className="px-4 py-3 text-slate-600">{score.lecture.name}</td>
                  <td className="px-4 py-3 text-right text-slate-600">{score.midtermExamScore}</td>
                  <td className="px-4 py-3 text-right text-slate-600">{score.midtermAssignmentScore}</td>
                  <td className="px-4 py-3 text-right text-slate-600">{score.finalExamScore}</td>
                  <td className="px-4 py-3 text-right text-slate-600">{score.finalAssignmentScore}</td>
                  <td className="px-4 py-3 text-right font-medium text-slate-800">{score.totalScore}</td>
                  <td className="px-4 py-3 font-semibold text-slate-800">{score.grade}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {data && data.totalPages > 1 && (
          <div className="flex flex-col gap-2 border-t border-slate-200 px-4 py-3 sm:flex-row sm:items-center sm:justify-between">
            <p className="text-xs text-slate-500">
              전체 {data.total}건 중 {(page - 1) * PAGE_SIZE + 1}-{Math.min(page * PAGE_SIZE, data.total)}건
            </p>
            <div className="flex gap-2">
              <button
                className={btnSecondary}
                disabled={page <= 1}
                onClick={() => setPage((p) => Math.max(1, p - 1))}
              >
                이전
              </button>
              <span className="px-2 py-2 text-sm text-slate-500">
                {page} / {data.totalPages}
              </span>
              <button
                className={btnSecondary}
                disabled={page >= data.totalPages}
                onClick={() => setPage((p) => Math.min(data.totalPages, p + 1))}
              >
                다음
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
