import type { ApiResponse } from "./common.types";

export interface BranchReportLevel {
  id: string;
  branch_id: string;
  name: string;
  created_by?: string | null;
  created_at: string;
  updated_at: string;
}

export interface StudentMonthlyReport {
  id: string;
  branch_id: string;
  member_id: string;
  report_year: number;
  report_month: number;
  attendance: string;
  qaida_quran_level_id?: string | null;
  qaida_quran: string;
  qaida_quran_level?: {
    id: string;
    name: string;
  } | null;
  surah_memorized: string;
  dua_level_id?: string | null;
  dua: string;
  dua_level?: {
    id: string;
    name: string;
  } | null;
  book_id?: string | null;
  book_ids?: string[];
  book_reading: string;
  remarks: string;
  created_by: string;
  updated_by?: string | null;
  created_at: string;
  updated_at: string;
  book?: {
    id: string;
    title: string;
    author: string;
  } | null;
  books?: Array<{
    id: string;
    title: string;
    author?: string;
  }>;
}

export interface UpsertStudentMonthlyReportPayload {
  member_id: string;
  report_year: number;
  report_month: number;
  attendance: string;
  qaida_quran_level_id?: string | null;
  qaida_quran: string;
  surah_memorized: string;
  dua_level_id?: string | null;
  dua: string;
  book_id?: string | null;
  book_ids?: string[];
  book_reading: string;
  remarks: string;
}

export type GetBranchReportLevelsResponse = ApiResponse<{
  levels: BranchReportLevel[];
}>;

export type CreateBranchReportLevelResponse = ApiResponse<{
  level: BranchReportLevel;
}>;

export type DeleteBranchReportLevelResponse = ApiResponse<{
  deleted: boolean;
}>;

export type UpsertStudentMonthlyReportResponse = ApiResponse<{
  report: StudentMonthlyReport;
}>;

export type GetStudentReportHistoryResponse = ApiResponse<{
  reports: StudentMonthlyReport[];
}>;

export type DeleteStudentMonthlyReportResponse = ApiResponse<{
  deleted: boolean;
}>;
