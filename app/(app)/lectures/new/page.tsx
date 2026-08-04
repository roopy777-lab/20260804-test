"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { apiFetch, ApiError } from "@/lib/api-client";
import type { CreateLectureDto } from "@/lib/types";
import PageHeader from "@/components/PageHeader";
import LectureFormFields from "@/components/courses/LectureFormFields";
import { btnPrimary, btnSecondary } from "@/lib/ui";

/** 수강과목 관리 > 생성: dedicated create screen (separate from the list page per the requested menu structure). */
export default function LectureCreatePage() {
  const router = useRouter();
  const [form, setForm] = useState<CreateLectureDto>({ name: "", term: "" });
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setSubmitting(true);
    setError(null);
    try {
      await apiFetch("/lectures", {
        method: "POST",
        body: { name: form.name, term: form.term || undefined },
      });
      router.push("/lectures");
    } catch (err) {
      setError(err instanceof ApiError ? err.message : "저장에 실패했습니다.");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div>
      <PageHeader title="강의 생성" description="새 수강과목(강의)을 등록합니다. 강의 코드는 자동으로 생성됩니다." />

      <div className="max-w-md rounded-lg border border-slate-200 bg-white p-6">
        <form onSubmit={handleSubmit} className="space-y-4">
          <LectureFormFields
            name={form.name}
            term={form.term ?? ""}
            onNameChange={(name) => setForm((f) => ({ ...f, name }))}
            onTermChange={(term) => setForm((f) => ({ ...f, term }))}
          />
          {error && <p className="text-sm text-red-600">{error}</p>}
          <div className="flex justify-end gap-2 pt-2">
            <button type="button" className={btnSecondary} onClick={() => router.push("/lectures")}>
              취소
            </button>
            <button type="submit" className={btnPrimary} disabled={submitting}>
              {submitting ? "저장 중..." : "저장"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
