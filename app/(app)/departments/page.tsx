"use client";

import { useState } from "react";
import useSWR from "swr";
import { apiFetch, fetcher, ApiError } from "@/lib/api-client";
import type { CreateDepartmentDto, Department } from "@/lib/types";
import PageHeader from "@/components/PageHeader";
import Modal from "@/components/Modal";
import { btnPrimary, btnSecondary, btnDanger, input, label, tableRow } from "@/lib/ui";

const EMPTY_FORM: CreateDepartmentDto = { code: "", name: "" };

export default function DepartmentsPage() {
  const { data, isLoading, mutate } = useSWR<Department[]>("/departments", fetcher);
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<Department | null>(null);
  const [form, setForm] = useState<CreateDepartmentDto>(EMPTY_FORM);
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  function openCreate() {
    setEditing(null);
    setForm(EMPTY_FORM);
    setError(null);
    setModalOpen(true);
  }

  function openEdit(dept: Department) {
    setEditing(dept);
    setForm({ code: dept.code, name: dept.name });
    setError(null);
    setModalOpen(true);
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setSubmitting(true);
    setError(null);
    try {
      if (editing) {
        await apiFetch(`/departments/${editing.id}`, { method: "PATCH", body: form });
      } else {
        await apiFetch("/departments", { method: "POST", body: form });
      }
      await mutate();
      setModalOpen(false);
    } catch (err) {
      setError(err instanceof ApiError ? err.message : "저장에 실패했습니다.");
    } finally {
      setSubmitting(false);
    }
  }

  async function handleDelete(dept: Department) {
    if (!confirm(`'${dept.name}' 학과를 삭제하시겠습니까?`)) return;
    try {
      await apiFetch(`/departments/${dept.id}`, { method: "DELETE" });
      await mutate();
    } catch (err) {
      alert(err instanceof ApiError ? err.message : "삭제에 실패했습니다.");
    }
  }

  return (
    <div>
      <PageHeader
        title="학과 관리"
        description="학과를 등록하고 코드/이름을 관리합니다."
        action={
          <button className={btnPrimary} onClick={openCreate}>
            + 학과 추가
          </button>
        }
      />

      {/* overflow-x-auto lets the table scroll horizontally instead of clipping columns on narrow screens */}
      <div className="overflow-x-auto rounded-lg border border-slate-200 bg-white">
        <table className="w-full min-w-[560px] text-sm">
          <thead className="bg-slate-50 text-left text-slate-600">
            <tr>
              <th className="px-4 py-3 font-medium">학과 코드</th>
              <th className="px-4 py-3 font-medium">학과명</th>
              <th className="px-4 py-3 font-medium">등록일</th>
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
                  등록된 학과가 없습니다.
                </td>
              </tr>
            )}
            {data?.map((dept) => (
              <tr key={dept.id} className={tableRow}>
                <td className="px-4 py-3 font-mono text-xs text-slate-600">{dept.code}</td>
                <td className="px-4 py-3 text-slate-800">{dept.name}</td>
                <td className="px-4 py-3 text-slate-500">
                  {new Date(dept.createdAt).toLocaleDateString("ko-KR")}
                </td>
                <td className="px-4 py-3 text-right">
                  <button className="mr-3 text-sm font-medium text-slate-600 hover:text-slate-900" onClick={() => openEdit(dept)}>
                    수정
                  </button>
                  <button className={btnDanger} onClick={() => handleDelete(dept)}>
                    삭제
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <Modal open={modalOpen} onClose={() => setModalOpen(false)} title={editing ? "학과 수정" : "학과 추가"}>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className={label}>학과 코드</label>
            <input
              className={input}
              required
              value={form.code}
              onChange={(e) => setForm((f) => ({ ...f, code: e.target.value }))}
              placeholder="CSE"
            />
          </div>
          <div>
            <label className={label}>학과명</label>
            <input
              className={input}
              required
              value={form.name}
              onChange={(e) => setForm((f) => ({ ...f, name: e.target.value }))}
              placeholder="컴퓨터공학과"
            />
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
