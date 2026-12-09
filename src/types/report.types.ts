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
  book_id?: string | null;
  book_reading: string;
  remarks: string;
}

export interface StudentReportHistoryItem extends BranchMonthlyReportEntry {
  id: string;
  created_at: string;
  updated_at: string;
  report: {
    id: string;
    report_year: number;
    report_month: number;
    group_name: string;
    total_teaching_days: number;
    teacher_name: string;
    report_date: string;
    supervisor_name: string;
  } | null;
  book?: {
    id: string;
    title: string;
    author: string;
  } | null;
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

export interface UpsertStudentMonthlyReportPayload {
  member_id: string;
  report_year: number;
  report_month: number;
  attendance: string;
  qaida_quran: string;
  surah_memorized: string;
  dua: string;
  other_lessons: string;
  book_id?: string | null;
  book_reading: string;
  remarks: string;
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

export type UpsertStudentMonthlyReportResponse = ApiResponse<{
  report: BranchMonthlyReport;
  entry: BranchMonthlyReportEntry;
}>;

export type GetStudentReportHistoryResponse = ApiResponse<{
  reports: StudentReportHistoryItem[];
}>;

export type DeleteBranchMonthlyReportResponse = ApiResponse<{
  deleted: boolean;
}>;
