import api from "@/config/axios";
import type {
  DeleteStudentMonthlyReportResponse,
  GetStudentReportHistoryResponse,
  UpsertStudentMonthlyReportPayload,
  UpsertStudentMonthlyReportResponse,
} from "@/types";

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
): Promise<DeleteStudentMonthlyReportResponse> => {
  const response = await api.delete<DeleteStudentMonthlyReportResponse>(
    `/branches/${branchId}/reports/student/${memberId}?year=${year}&month=${month}`
  );
  return response.data;
};

const branchReportServices = {
  upsertStudentMonthlyReport,
  getStudentReportHistory,
  deleteStudentMonthlyReport,
} as const;

export default branchReportServices;
