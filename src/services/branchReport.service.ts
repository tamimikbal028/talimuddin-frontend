import api from "@/config/axios";
import type {
  CreateBranchReportLevelResponse,
  DeleteBranchReportLevelResponse,
  DeleteStudentMonthlyReportResponse,
  GetBranchReportLevelsResponse,
  GetStudentReportHistoryResponse,
  UpsertStudentMonthlyReportPayload,
  UpsertStudentMonthlyReportResponse,
} from "@/types";

const getQaidaQuranLevels = async (
  branchId: string
): Promise<GetBranchReportLevelsResponse> => {
  const response = await api.get<GetBranchReportLevelsResponse>(
    `/branches/${branchId}/reports/qaida-quran-levels`
  );
  return response.data;
};

const createQaidaQuranLevel = async (
  branchId: string,
  name: string
): Promise<CreateBranchReportLevelResponse> => {
  const response = await api.post<CreateBranchReportLevelResponse>(
    `/branches/${branchId}/reports/qaida-quran-levels`,
    { name }
  );
  return response.data;
};

const deleteQaidaQuranLevel = async (
  branchId: string,
  levelId: string
): Promise<DeleteBranchReportLevelResponse> => {
  const response = await api.delete<DeleteBranchReportLevelResponse>(
    `/branches/${branchId}/reports/qaida-quran-levels/${levelId}`
  );
  return response.data;
};

const getDuaLevels = async (
  branchId: string
): Promise<GetBranchReportLevelsResponse> => {
  const response = await api.get<GetBranchReportLevelsResponse>(
    `/branches/${branchId}/reports/dua-levels`
  );
  return response.data;
};

const createDuaLevel = async (
  branchId: string,
  name: string
): Promise<CreateBranchReportLevelResponse> => {
  const response = await api.post<CreateBranchReportLevelResponse>(
    `/branches/${branchId}/reports/dua-levels`,
    { name }
  );
  return response.data;
};

const deleteDuaLevel = async (
  branchId: string,
  levelId: string
): Promise<DeleteBranchReportLevelResponse> => {
  const response = await api.delete<DeleteBranchReportLevelResponse>(
    `/branches/${branchId}/reports/dua-levels/${levelId}`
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
): Promise<DeleteStudentMonthlyReportResponse> => {
  const response = await api.delete<DeleteStudentMonthlyReportResponse>(
    `/branches/${branchId}/reports/student/${memberId}?year=${year}&month=${month}`
  );
  return response.data;
};

const branchReportServices = {
  getQaidaQuranLevels,
  createQaidaQuranLevel,
  deleteQaidaQuranLevel,
  getDuaLevels,
  createDuaLevel,
  deleteDuaLevel,
  upsertStudentMonthlyReport,
  getStudentReportHistory,
  deleteStudentMonthlyReport,
} as const;

export default branchReportServices;
