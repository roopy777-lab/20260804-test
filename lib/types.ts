// Type definitions mirrored from the backend's Swagger/OpenAPI spec
// (http://lecture.s-mart.kr/api — note the actual API base has no "/api"
// prefix, that path only hosts the Swagger UI itself). Field names and
// nullability are copied 1:1 from the DTO schemas so the shapes stay a
// direct, verifiable reflection of the backend rather than a guess.

/** `GET /users/me` response shape. */
export interface User {
  id: string;
  loginId: string;
  email: string;
  name: string;
  employeeNo: string;
  lastLoginAt: string | null;
  createdAt: string;
  updatedAt: string;
}

/** The `user` field nested inside `LoginResponse` — a trimmed-down `User`. */
export interface LoginUser {
  id: string;
  loginId: string;
  email: string;
  name: string | null;
}

/** `POST /auth/login` response body. */
export interface LoginResponse {
  accessToken: string;
  user: LoginUser;
}

export interface Department {
  id: string;
  code: string;
  name: string;
  createdAt: string;
  updatedAt: string;
  /** Set when soft-deleted; `DELETE /departments/{id}` never hard-deletes. */
  deletedAt: string | null;
}

export interface CreateDepartmentDto {
  code: string;
  name: string;
}

/** `PATCH /departments/{id}` body — same shape as create, all fields optional. */
export type UpdateDepartmentDto = Partial<CreateDepartmentDto>;

export interface Lecture {
  id: string;
  /** Server-generated, e.g. "LEC-0001" — never set from the client. */
  code: string;
  name: string;
  /** Term code in YYnn form (YY10/YY20 = regular semesters, YY11/YY21 = intersessions). */
  term: string;
  createdAt: string;
  updatedAt: string;
  deletedAt: string | null;
}

export interface CreateLectureDto {
  name: string;
  /** Optional — the backend defaults to "2610" when omitted. */
  term?: string;
}

export type UpdateLectureDto = Partial<CreateLectureDto>;

export interface GradeScale {
  id: string;
  grade: string;
  /** Grade point on a 4.5 scale. */
  gpa: number;
  minScore: number;
  maxScore: number;
  createdAt: string;
  updatedAt: string;
  deletedAt: string | null;
}

export interface CreateGradeScaleDto {
  grade: string;
  gpa: number;
  minScore: number;
  maxScore: number;
}

export type UpdateGradeScaleDto = Partial<CreateGradeScaleDto>;

/** One row that failed to parse during a score Excel upload. */
export interface FailedRow {
  /** 1-based Excel row number. */
  row: number;
  reason: string;
}

/** `POST /student-scores/upload` response — the rows not listed in `failedRows` were saved. */
export interface UploadExcelResponse {
  createdCount: number;
  failedRows: FailedRow[];
}

export interface StudentScore {
  id: string;
  studentNumber: string;
  studentName: string;
  lecture: Lecture;
  department: Department;
  midtermExamScore: number;
  midtermAssignmentScore: number;
  finalExamScore: number;
  finalAssignmentScore: number;
  /** Server-computed sum of the four component scores. */
  totalScore: number;
  /** Server-computed letter grade derived from `totalScore` via the grade scale table. */
  grade: string;
  createdAt: string;
  updatedAt: string;
}

/** `GET /student-scores` response — paginated. */
export interface FindStudentScoresResponse {
  data: StudentScore[];
  total: number;
  page: number;
  totalPages: number;
}

/** Query params accepted by `GET /student-scores`. */
export interface FindStudentScoresQuery {
  page?: number;
  pageSize?: number;
  /** Partial match. */
  lectureName?: string;
  /** Partial match. */
  studentName?: string;
  /** Exact match. */
  studentNumber?: string;
  /** Partial match. */
  departmentName?: string;
  sortBy?: "studentNumber" | "studentName" | "departmentName" | "totalScore" | "grade";
  order?: "ASC" | "DESC";
}

/**
 * Filter params shared by every `/dashboard/*` endpoint. All optional and
 * combined with AND; an id that doesn't exist yields an empty result
 * rather than a 404 (per the backend's Swagger description).
 */
export interface DashboardCommonFilter {
  term?: string;
  departmentId?: string;
  lectureId?: string;
}

export interface GradeDistributionItem {
  grade: string;
  count: number;
  percentage: number;
}

export interface DepartmentStatItem {
  departmentName: string;
  studentCount: number;
  averageTotalScore: number;
}

export interface LectureStatItem {
  lectureName: string;
  term: string;
  studentCount: number;
  averageTotalScore: number;
}

export interface TermStatItem {
  term: string;
  studentCount: number;
  averageTotalScore: number;
}

/** `GET /dashboard/summary` response — the dashboard's top-level overview card data. */
export interface DashboardSummary {
  totalDepartments: number;
  totalLectures: number;
  totalStudentScores: number;
  averageTotalScore: number;
  /** Average GPA on the 4.5 scale. */
  averageGpa: number;
  gradeDistribution: GradeDistributionItem[];
  departmentStats: DepartmentStatItem[];
  lectureStats: LectureStatItem[];
  termStats: TermStatItem[];
}

export interface DepartmentGradeCountItem {
  grade: string;
  gpa: number;
  /** Always present even when 0 — every department reports the same set of grades. */
  count: number;
  percentage: number;
}

export interface DepartmentAchievementItem {
  departmentId: string;
  departmentName: string;
  studentCount: number;
  averageTotalScore: number;
  averagePercentage: number;
  /** `null` when there's no data to compute a median from. */
  medianTotalScore: number | null;
  medianPercentage: number | null;
  /** Sample standard deviation; `null` (not 0) when undefined for <=1 sample. */
  stddevTotalScore: number | null;
  minTotalScore: number;
  maxTotalScore: number;
  averageGpa: number;
  aGradeCount: number;
  aGradeRate: number;
  fGradeCount: number;
  fGradeRate: number;
  gradeCounts: DepartmentGradeCountItem[];
}

/**
 * `GET /dashboard/department-achievement` response. Departments with zero
 * scores are omitted from `items` — DepartmentAchievementSection merges
 * this against `GET /departments` to still show them with a 0 count.
 */
export interface DepartmentAchievementResponse {
  totalScoreMax: number;
  /** Grade axis for the cross-table, ordered by descending GPA. */
  grades: string[];
  items: DepartmentAchievementItem[];
}

export interface LectureDifficultyItem {
  lectureId: string;
  lectureName: string;
  term: string;
  studentCount: number;
  averageTotalScore: number;
  averagePercentage: number;
  stddevTotalScore: number | null;
  averageGpa: number;
  aGradeRate: number;
  fGradeRate: number;
  /** Positive means this lecture scores above the overall weighted average (i.e. easier). */
  deviationFromOverall: number;
  deviationPercentagePoint: number;
  /** True when the A-grade rate is >= 50%. */
  gradeInflation: boolean;
  /** Set when this lecture's average is >=10 percentage points off the overall average. */
  difficultyOutlier: "EASY" | "HARD" | null;
}

export interface LectureDifficultyResponse {
  totalScoreMax: number;
  overallAverageTotalScore: number;
  overallAveragePercentage: number;
  items: LectureDifficultyItem[];
}

/** Shared fields between the overall and per-lecture component breakdowns. */
export interface ComponentAverages {
  studentCount: number;
  midtermExamAverage: number;
  midtermAssignmentAverage: number;
  finalExamAverage: number;
  finalAssignmentAverage: number;
  examAverage: number;
  assignmentAverage: number;
  /** exam average minus assignment average; positive means students score higher on exams. */
  examVsAssignmentGap: number;
  midtermHalfAverage: number;
  finalHalfAverage: number;
  /** Second-half average minus first-half average; positive means scores improved over the term. */
  improvement: number;
  improvedStudentCount: number;
  improvedStudentRate: number;
}

export interface LectureComponentAverages extends ComponentAverages {
  lectureId: string;
  lectureName: string;
  term: string;
}

/** `GET /dashboard/component-analysis` response. */
export interface ComponentAnalysisResponse {
  totalScoreMax: number;
  overall: ComponentAverages;
  byLecture: LectureComponentAverages[];
}

export interface ScoreHistogramBucket {
  bucketIndex: number;
  /** Display label for the bucket range, e.g. "90 ~ 100". */
  label: string;
  minScore: number;
  /** Upper bound; the last bucket's max is clamped to the score cap. */
  maxScore: number;
  /** Always present, even 0, for buckets with no data. */
  count: number;
  percentage: number;
}

/** `GET /dashboard/score-histogram` response. */
export interface ScoreHistogramResponse {
  totalScoreMax: number;
  bucketSize: number;
  totalCount: number;
  buckets: ScoreHistogramBucket[];
}

export interface TermTrendPoint {
  term: string;
  studentCount: number;
  averageTotalScore: number;
  averagePercentage: number;
  averageGpa: number;
}

export interface DepartmentTermSeries {
  departmentId: string;
  departmentName: string;
  /** Ascending by term; a term with no scores for this department is simply absent, not zero-filled. */
  points: TermTrendPoint[];
}

/**
 * `GET /dashboard/term-trend` response. `departmentSeries` is only
 * populated when the request was made with `breakdown=department`.
 */
export interface TermTrendResponse {
  totalScoreMax: number;
  points: TermTrendPoint[];
  departmentSeries: DepartmentTermSeries[];
}

export interface DepartmentLectureCell {
  departmentId: string;
  departmentName: string;
  studentCount: number;
  averageTotalScore: number;
  averagePercentage: number;
  /** Deviation from this row's (lecture's) own average — isolates department effect from lecture difficulty. */
  deviationFromLectureAverage: number;
}

export interface DepartmentLectureMatrixRow {
  lectureId: string;
  lectureName: string;
  term: string;
  studentCount: number;
  averageTotalScore: number;
  averagePercentage: number;
  cells: DepartmentLectureCell[];
}

/** `GET /dashboard/department-lecture-matrix` response — lectures as rows, departments as columns. */
export interface DepartmentLectureMatrixResponse {
  totalScoreMax: number;
  rows: DepartmentLectureMatrixRow[];
}

export interface StudentRankingItem {
  /** SQL RANK() — ties share a rank and the next rank is skipped. */
  rank: number;
  studentNumber: string;
  /** Mode (most frequent value) across this student's score records, since there's no student master table. */
  studentName: string;
  /** Mode across this student's score records — a display value, not a guaranteed enrollment. */
  departmentName: string;
  lectureCount: number;
  averageGpa: number;
  averageTotalScore: number;
  averagePercentage: number;
}

/** `GET /dashboard/student-ranking` response. */
export interface StudentRankingResponse {
  totalScoreMax: number;
  /** Descending by averageGpa, then by averageTotalScore for ties. */
  items: StudentRankingItem[];
}

export interface AtRiskStudentItem {
  studentNumber: string;
  studentName: string;
  departmentName: string;
  lectureCount: number;
  failCount: number;
  averageGpa: number;
  averageTotalScore: number;
  averagePercentage: number;
  /** Human-readable reasons this student was flagged, e.g. "F학점 2개". */
  riskReasons: string[];
}

/** `GET /dashboard/at-risk-students` response. */
export interface AtRiskStudentsResponse {
  totalScoreMax: number;
  /** The averageBelow threshold that was actually applied (echoes the request param/default). */
  averageBelow: number;
  failCountAtLeast: number;
  items: AtRiskStudentItem[];
}
