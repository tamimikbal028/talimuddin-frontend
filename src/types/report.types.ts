import type { ApiResponse } from "./common.types";

export interface BranchMonthlyReport {
  id: string;
  branch_id: string;
  report_year: number;
  report_month: number;
  group_name: string;
  total_teaching_days: number;
  teacher_name: string;
  report_date: string;
  supervisor_name: string;
  created_by: string;
  updated_by?: string | null;
  created_at: string;
  updated_at: string;
}

export interface BranchMonthlyReportEntry {
  id?: string;
  report_id?: string;
  branch_id?: string;
  member_id: string | null;
  row_order: number;
  admission_no: string;
  student_name: string;
  attendance: string;
  qaida_quran: string;
  surah_memorized: string;
  dua: string;
  other_lessons: string;
  book_reading: string;
  remarks: string;
}

export interface BranchReportStudent {
  member_id: string;
  admission_no: string;
  student_name: string;
}

export interface SavedReportMonthSummary {
  id: string;
  report_year: number;
  report_month: number;
  group_name: string;
  total_teaching_days: number;
  updated_at: string;
}

export interface SaveBranchMonthlyReportPayload {
  report_year: number;
  report_month: number;
  group_name: string;
  total_teaching_days: number;
  teacher_name: string;
  report_date: string;
  supervisor_name: string;
  entries: BranchMonthlyReportEntry[];
}

export type GetBranchMonthlyReportResponse = ApiResponse<{
  report: BranchMonthlyReport | null;
  entries: BranchMonthlyReportEntry[];
  students: BranchReportStudent[];
}>;

export type GetSavedReportMonthsResponse = ApiResponse<{
  months: SavedReportMonthSummary[];
}>;

export type SaveBranchMonthlyReportResponse = ApiResponse<{
  report: BranchMonthlyReport;
  entries: BranchMonthlyReportEntry[];
}>;

export type DeleteBranchMonthlyReportResponse = ApiResponse<{
  deleted: boolean;
}>;
