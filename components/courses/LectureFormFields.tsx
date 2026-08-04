import { label, input } from "@/lib/ui";

/**
 * Shared name/term fields for creating or editing a lecture. Used by both
 * the dedicated "생성" page (app/(app)/lectures/new) and the edit modal on
 * the list page (app/(app)/lectures) so the two forms can't drift apart.
 */
export default function LectureFormFields({
  name,
  term,
  onNameChange,
  onTermChange,
}: {
  name: string;
  term: string;
  onNameChange: (value: string) => void;
  onTermChange: (value: string) => void;
}) {
  return (
    <>
      <div>
        <label className={label}>강의명</label>
        <input
          className={input}
          required
          value={name}
          onChange={(e) => onNameChange(e.target.value)}
          placeholder="자료구조"
        />
      </div>
      <div>
        <label className={label}>개설학기 코드</label>
        <input
          className={input}
          value={term}
          onChange={(e) => onTermChange(e.target.value)}
          placeholder="2610 (미입력 시 기본값 2610)"
        />
        <p className="mt-1 text-xs text-slate-400">YY10=1학기, YY11=계절학기, YY20=2학기, YY21=계절학기</p>
      </div>
    </>
  );
}
