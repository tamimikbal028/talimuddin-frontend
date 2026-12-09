import type { ApiResponse } from "./common.types";

export interface StudentMonthlyReport {
  id: string;
  branch_id: string;
  member_id: string;
  report_year: number;
  report_month: number;
  attendance: string;
  qaida_quran: string;
  surah_memorized: string;
  dua: string;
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
  qaida_quran: string;
  surah_memorized: string;
  dua: string;
  book_id?: string | null;
  book_ids?: string[];
  book_reading: string;
  remarks: string;
}

export type UpsertStudentMonthlyReportResponse = ApiResponse<{
  report: StudentMonthlyReport;
}>;

export type GetStudentReportHistoryResponse = ApiResponse<{
  reports: StudentMonthlyReport[];
}>;

export type DeleteStudentMonthlyReportResponse = ApiResponse<{
  deleted: boolean;
}>;
