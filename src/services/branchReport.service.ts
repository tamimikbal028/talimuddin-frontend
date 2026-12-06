import api from "@/config/axios";
import type {
  GetBranchMonthlyReportResponse,
  GetSavedReportMonthsResponse,
  SaveBranchMonthlyReportPayload,
  SaveBranchMonthlyReportResponse,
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
  deleteMonthlyReport,
} as const;

export default branchReportServices;
