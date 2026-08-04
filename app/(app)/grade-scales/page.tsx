"use client";

import { useState } from "react";
import useSWR from "swr";
import { apiFetch, fetcher, ApiError } from "@/lib/api-client";
import type { CreateGradeScaleDto, GradeScale } from "@/lib/types";
import PageHeader from "@/components/PageHeader";
import Modal from "@/components/Modal";
import { btnPrimary, btnSecondary, btnDanger, input, label } from "@/lib/ui";

const EMPTY_FORM: CreateGradeScaleDto = { grade: "", gpa: 0, minScore: 0, maxScore: 0 };

/** 기준정보 관리 > 학점환산 기준 관리. */
export default function GradeScalesPage() {
  const { data, isLoading, mutate } = useSWR<GradeScale[]>("/grade-scales", fetcher);
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<GradeScale | null>(null);
  const [form, setForm] = useState<CreateGradeScaleDto>(EMPTY_FORM);
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const sorted = data ? [...data].sort((a, b) => b.gpa - a.gpa) : data;

  function openCreate() {
    setEditing(null);
    setForm(EMPTY_FORM);
    setError(null);
    setModalOpen(true);
  }

  function openEdit(scale: GradeScale) {
    setEditing(scale);
    setForm({ grade: scale.grade, gpa: scale.gpa, minScore: scale.minScore, maxScore: scale.maxScore });
    setError(null);
    setModalOpen(true);
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setSubmitting(true);
    setError(null);
    try {
      if (editing) {
        await apiFetch(`/grade-scales/${editing.id}`, { method: "PATCH", body: form });
      } else {
        await apiFetch("/grade-scales", { method: "POST", body: form });
      }
      await mutate();
      setModalOpen(false);
    } catch (err) {
      setError(err instanceof ApiError ? err.message : "저장에 실패했습니다.");
    } finally {
      setSubmitting(false);
    }
  }

  async function handleDelete(scale: GradeScale) {
    if (!confirm(`'${scale.grade}' 등급 기준을 삭제하시겠습니까?`)) return;
    try {
      await apiFetch(`/grade-scales/${scale.id}`, { method: "DELETE" });
      await mutate();
    } catch (err) {
      alert(err instanceof ApiError ? err.message : "삭제에 실패했습니다.");
    }
  }

  return (
    <div>
      <PageHeader
        title="학점환산 기준 관리"
        description="백분위 점수를 등급/평점으로 환산하는 기준을 관리합니다."
        action={
          <button className={btnPrimary} onClick={openCreate}>
            + 등급 추가
          </button>
        }
      />

      {/* overflow-x-auto lets the table scroll horizontally instead of clipping columns on narrow screens */}
      <div className="overflow-x-auto rounded-lg border border-slate-200 bg-white">
        <table className="w-full min-w-[480px] text-sm">
          <thead className="bg-slate-50 text-left text-slate-600">
            <tr>
              <th className="px-4 py-3 font-medium">등급</th>
              <th className="px-4 py-3 font-medium">평점(GPA)</th>
              <th className="px-4 py-3 font-medium">점수 범위</th>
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
            {!isLoading && sorted?.length === 0 && (
              <tr>
                <td className="px-4 py-6 text-center text-slate-400" colSpan={4}>
                  등록된 등급 기준이 없습니다.
                </td>
              </tr>
            )}
            {sorted?.map((scale) => (
              <tr key={scale.id}>
                <td className="px-4 py-3 font-semibold text-slate-800">{scale.grade}</td>
                <td className="px-4 py-3 text-slate-600">{scale.gpa}</td>
                <td className="px-4 py-3 text-slate-600">
                  {scale.minScore} ~ {scale.maxScore}
                </td>
                <td className="px-4 py-3 text-right">
                  <button className="mr-3 text-sm font-medium text-slate-600 hover:text-slate-900" onClick={() => openEdit(scale)}>
                    수정
                  </button>
                  <button className={btnDanger} onClick={() => handleDelete(scale)}>
                    삭제
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <Modal open={modalOpen} onClose={() => setModalOpen(false)} title={editing ? "등급 수정" : "등급 추가"}>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className={label}>등급</label>
            <input
              className={input}
              required
              value={form.grade}
              onChange={(e) => setForm((f) => ({ ...f, grade: e.target.value }))}
              placeholder="A+"
            />
          </div>
          <div>
            <label className={label}>평점(GPA)</label>
            <input
              type="number"
              step="0.01"
              className={input}
              required
              value={form.gpa}
              onChange={(e) => setForm((f) => ({ ...f, gpa: Number(e.target.value) }))}
              placeholder="4.5"
            />
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className={label}>최소 점수</label>
              <input
                type="number"
                min={0}
                max={100}
                className={input}
                required
                value={form.minScore}
                onChange={(e) => setForm((f) => ({ ...f, minScore: Number(e.target.value) }))}
              />
            </div>
            <div>
              <label className={label}>최대 점수</label>
              <input
                type="number"
                min={0}
                max={100}
                className={input}
                required
                value={form.maxScore}
                onChange={(e) => setForm((f) => ({ ...f, maxScore: Number(e.target.value) }))}
              />
            </div>
          </div>
          {error && <p className="text-sm text-red-600">{error}</p>}
          <div className="flex justify-end gap-2 pt-2">
            <button type="button" className={btnSecondary} onClick={() => setModalOpen(false)}>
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
