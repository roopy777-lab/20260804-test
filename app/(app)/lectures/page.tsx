"use client";

import { useState } from "react";
import Link from "next/link";
import useSWR from "swr";
import { apiFetch, fetcher, ApiError } from "@/lib/api-client";
import type { Lecture } from "@/lib/types";
import PageHeader from "@/components/PageHeader";
import Modal from "@/components/Modal";
import LectureFormFields from "@/components/courses/LectureFormFields";
import { btnPrimary, btnSecondary, btnDanger, tableRow } from "@/lib/ui";

/** 수강과목 관리 > 목록: lecture list with inline edit/delete. Creation lives on its own page (/lectures/new). */
export default function LecturesPage() {
  const { data, isLoading, mutate } = useSWR<Lecture[]>("/lectures", fetcher);
  const [editing, setEditing] = useState<Lecture | null>(null);
  const [name, setName] = useState("");
  const [term, setTerm] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  function openEdit(lecture: Lecture) {
    setEditing(lecture);
    setName(lecture.name);
    setTerm(lecture.term);
    setError(null);
  }

  function closeEdit() {
    setEditing(null);
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!editing) return;
    setSubmitting(true);
    setError(null);
    try {
      await apiFetch(`/lectures/${editing.id}`, {
        method: "PATCH",
        body: { name, term: term || undefined },
      });
      await mutate();
      closeEdit();
    } catch (err) {
      setError(err instanceof ApiError ? err.message : "저장에 실패했습니다.");
    } finally {
      setSubmitting(false);
    }
  }

  async function handleDelete(lecture: Lecture) {
    if (!confirm(`'${lecture.name}' 강의를 삭제하시겠습니까?`)) return;
    try {
      await apiFetch(`/lectures/${lecture.id}`, { method: "DELETE" });
      await mutate();
    } catch (err) {
      alert(err instanceof ApiError ? err.message : "삭제에 실패했습니다.");
    }
  }

  return (
    <div>
      <PageHeader
        title="수강과목 목록"
        description="등록된 강의를 조회하고 학기를 관리합니다. 강의 생성은 별도 화면에서 진행합니다."
        action={
          <Link href="/lectures/new" className={btnPrimary}>
            + 강의 추가
          </Link>
        }
      />

      <div className="overflow-x-auto rounded-lg border border-slate-200 bg-white">
        <table className="w-full min-w-[560px] text-sm">
          <thead className="bg-slate-50 text-left text-slate-600">
            <tr>
              <th className="px-4 py-3 font-medium">강의 코드</th>
              <th className="px-4 py-3 font-medium">강의명</th>
              <th className="px-4 py-3 font-medium">학기</th>
              <th className="px-4 py-3"></th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {isLoading && (
              <tr>
                <td className="px-4 py-6 text-center text-slate-400" colSpan={4}>
                  불러오는 중...
                </td>
              </tr>
            )}
            {!isLoading && data?.length === 0 && (
              <tr>
                <td className="px-4 py-6 text-center text-slate-400" colSpan={4}>
                  등록된 강의가 없습니다.
                </td>
              </tr>
            )}
            {data?.map((lecture) => (
              <tr key={lecture.id} className={tableRow}>
                <td className="px-4 py-3 font-mono text-xs text-slate-600">{lecture.code}</td>
                <td className="px-4 py-3 text-slate-800">{lecture.name}</td>
                <td className="px-4 py-3 text-slate-500">{lecture.term}</td>
                <td className="px-4 py-3 text-right">
                  <button className="mr-3 text-sm font-medium text-slate-600 hover:text-slate-900" onClick={() => openEdit(lecture)}>
                    수정
                  </button>
                  <button className={btnDanger} onClick={() => handleDelete(lecture)}>
                    삭제
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <Modal open={editing !== null} onClose={closeEdit} title="강의 수정">
        <form onSubmit={handleSubmit} className="space-y-4">
          <LectureFormFields name={name} term={term} onNameChange={setName} onTermChange={setTerm} />
          {error && <p className="text-sm text-red-600">{error}</p>}
          <div className="flex justify-end gap-2 pt-2">
            <button type="button" className={btnSecondary} onClick={closeEdit}>
              취소
            </button>
            <button type="submit" className={btnPrimary} disabled={submitting}>
              {submitting ? "저장 중..." : "저장"}
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
