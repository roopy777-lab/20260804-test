"use client";

import { useState } from "react";
import { apiFetch, ApiError } from "@/lib/api-client";
import type { UploadExcelResponse } from "@/lib/types";
import PageHeader from "@/components/PageHeader";
import { btnPrimary, btnSecondary, input, label } from "@/lib/ui";

/** 성적관리 > 성적입력: bulk score entry via Excel upload (previously a modal on the scores page). */
export default function ScoresUploadPage() {
  const [file, setFile] = useState<File | null>(null);
  const [lectureName, setLectureName] = useState("");
  const [term, setTerm] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<UploadExcelResponse | null>(null);

  function reset() {
    setFile(null);
    setLectureName("");
    setTerm("");
    setError(null);
    setResult(null);
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!file || !lectureName) return;
    setSubmitting(true);
    setError(null);
    try {
      const formData = new FormData();
      formData.append("file", file);
      formData.append("lectureName", lectureName);
      if (term) formData.append("term", term);
      const res = await apiFetch<UploadExcelResponse>("/student-scores/upload", {
        method: "POST",
        body: formData,
      });
      setResult(res);
    } catch (err) {
      setError(err instanceof ApiError ? err.message : "업로드에 실패했습니다.");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div>
      <PageHeader title="성적입력" description="강의별 수강생 성적을 엑셀로 일괄 등록합니다." />

      <div className="max-w-lg rounded-lg border border-slate-200 bg-white p-6">
        {result ? (
          <div className="space-y-3">
            <p className="text-sm text-slate-700">
              <span className="font-semibold text-green-600">{result.createdCount}건</span> 등록되었습니다.
            </p>
            {result.failedRows.length > 0 && (
              <div className="rounded-md border border-amber-200 bg-amber-50 p-3">
                <p className="mb-2 text-sm font-medium text-amber-800">건너뛴 행 {result.failedRows.length}건</p>
                <ul className="space-y-1 text-xs text-amber-700">
                  {result.failedRows.map((row) => (
                    <li key={row.row}>
                      {row.row}행: {row.reason}
                    </li>
                  ))}
                </ul>
              </div>
            )}
            <div className="flex justify-end pt-2">
              <button className={btnPrimary} onClick={reset}>
                계속 입력
              </button>
            </div>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-4">
            <p className="text-xs text-slate-500">
              엑셀 컬럼 순서: 학번 / 이름 / 학과 / 중간고사점수 / 중간과제점수 / 기말고사점수 / 기말과제점수.
              대상 강의는 미리 등록되어 있어야 하며, 이미 성적이 등록된 강의는 업로드할 수 없습니다.
            </p>
            <div>
              <label className={label}>강의명</label>
              <input
                className={input}
                required
                value={lectureName}
                onChange={(e) => setLectureName(e.target.value)}
                placeholder="자료구조"
              />
            </div>
            <div>
              <label className={label}>개설학기 코드</label>
              <input
                className={input}
                value={term}
                onChange={(e) => setTerm(e.target.value)}
                placeholder="2610 (미입력 시 기본값 2610)"
              />
            </div>
            <div>
              <label className={label}>엑셀 파일</label>
              <input
                type="file"
                accept=".xlsx,.xls"
                required
                className={input}
                onChange={(e) => setFile(e.target.files?.[0] ?? null)}
              />
            </div>
            {error && <p className="text-sm text-red-600">{error}</p>}
            <div className="flex justify-end gap-2 pt-2">
              <button type="button" className={btnSecondary} onClick={reset}>
                초기화
              </button>
              <button type="submit" className={btnPrimary} disabled={submitting}>
                {submitting ? "업로드 중..." : "업로드"}
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
}
