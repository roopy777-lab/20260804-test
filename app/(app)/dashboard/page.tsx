"use client";

import { useState } from "react";
import PageHeader from "@/components/PageHeader";
import FilterBar from "@/components/dashboard/FilterBar";
import SummarySection from "@/components/dashboard/sections/SummarySection";
import DepartmentAchievementSection from "@/components/dashboard/sections/DepartmentAchievementSection";
import LectureDifficultySection from "@/components/dashboard/sections/LectureDifficultySection";
import ComponentAnalysisSection from "@/components/dashboard/sections/ComponentAnalysisSection";
import ScoreHistogramSection from "@/components/dashboard/sections/ScoreHistogramSection";
import TermTrendSection from "@/components/dashboard/sections/TermTrendSection";
import DepartmentLectureMatrixSection from "@/components/dashboard/sections/DepartmentLectureMatrixSection";
import StudentRankingSection from "@/components/dashboard/sections/StudentRankingSection";
import AtRiskStudentsSection from "@/components/dashboard/sections/AtRiskStudentsSection";
import type { DashboardCommonFilter } from "@/lib/types";

export default function DashboardPage() {
  const [filter, setFilter] = useState<DashboardCommonFilter>({});

  return (
    <div>
      <PageHeader title="대시보드" description="전체 학과/강의/성적 현황과 통계를 확인합니다." />

      <div className="mb-6">
        <SummarySection />
      </div>

      <FilterBar filter={filter} onChange={setFilter} />

      <div className="space-y-6">
        <DepartmentAchievementSection filter={filter} />
        <LectureDifficultySection filter={filter} />
        <ComponentAnalysisSection filter={filter} />
        <ScoreHistogramSection filter={filter} />
        <TermTrendSection filter={filter} />
        <DepartmentLectureMatrixSection filter={filter} />
        <StudentRankingSection filter={filter} />
        <AtRiskStudentsSection filter={filter} />
      </div>
    </div>
  );
}
