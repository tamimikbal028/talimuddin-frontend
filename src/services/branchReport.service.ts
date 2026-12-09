import api from "@/config/axios";
import type {
  GetBranchMonthlyReportResponse,
  GetSavedReportMonthsResponse,
  GetStudentReportHistoryResponse,
  SaveBranchMonthlyReportPayload,
  SaveBranchMonthlyReportResponse,
  UpsertStudentMonthlyReportPayload,
  UpsertStudentMonthlyReportResponse,
  DeleteBranchMonthlyReportResponse,
} from "@/types";

const getMonthlyReport = async (
  branchId: string,
  year: number,
  month: number
): Promise<GetBranchMonthlyReportResponse> => {
  const response = await api.get<GetBranchMonthlyReportResponse>(
    `/branches/${branchId}/reports?year=${year}&month=${month}`
  );
  return response.data;
};

const getSavedReportMonths = async (
  branchId: string
): Promise<GetSavedReportMonthsResponse> => {
  const response = await api.get<GetSavedReportMonthsResponse>(
    `/branches/${branchId}/reports/months`
  );
  return response.data;
};

const saveMonthlyReport = async (
  branchId: string,
  payload: SaveBranchMonthlyReportPayload
): Promise<SaveBranchMonthlyReportResponse> => {
  const response = await api.put<SaveBranchMonthlyReportResponse>(
    `/branches/${branchId}/reports`,
    payload
  );
  return response.data;
};

const upsertStudentMonthlyReport = async (
  branchId: string,
  payload: UpsertStudentMonthlyReportPayload
): Promise<UpsertStudentMonthlyReportResponse> => {
  const response = await api.put<UpsertStudentMonthlyReportResponse>(
    `/branches/${branchId}/reports/student`,
    payload
  );
  return response.data;
};

const getStudentReportHistory = async (
  branchId: string,
  memberId: string
): Promise<GetStudentReportHistoryResponse> => {
  const response = await api.get<GetStudentReportHistoryResponse>(
    `/branches/${branchId}/reports/student/${memberId}`
  );
  return response.data;
};

const deleteStudentMonthlyReport = async (
  branchId: string,
  memberId: string,
  year: number,
  month: number
): Promise<DeleteBranchMonthlyReportResponse> => {
  const response = await api.delete<DeleteBranchMonthlyReportResponse>(
    `/branches/${branchId}/reports/student/${memberId}?year=${year}&month=${month}`
  );
  return response.data;
};

const deleteMonthlyReport = async (
  branchId: string,
  year: number,
  month: number
): Promise<DeleteBranchMonthlyReportResponse> => {
  const response = await api.delete<DeleteBranchMonthlyReportResponse>(
    `/branches/${branchId}/reports?year=${year}&month=${month}`
  );
  return response.data;
};

const branchReportServices = {
  getMonthlyReport,
  getSavedReportMonths,
  saveMonthlyReport,
  upsertStudentMonthlyReport,
  getStudentReportHistory,
  deleteStudentMonthlyReport,
  deleteMonthlyReport,
} as const;

export default branchReportServices;
