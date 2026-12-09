import api from "@/config/axios";
import type {
  CategoriesListResponse,
  CreateCategoryResponse,
  CreateFinanceEntryResponse,
  FinanceEntriesResponse,
  FinanceCategoriesBreakdownResponse,
  FinanceSummaryResponse,
  FinanceMonthExportResponse,
  DeleteFinanceEntryResponse,
  CreateFinanceEntryRequest,
  RecordFinancePaymentRequest,
  RecordFinancePaymentResponse,
  FinancePaymentsResponse,
  BranchActionCodeResponse,
  FinanceScope,
} from "../types";

const getCategoriesList = async (
  branchId: string,
  scope: FinanceScope = "MAIN"
): Promise<CategoriesListResponse> => {
  const response = await api.get<CategoriesListResponse>(
    `/branches/${branchId}/finance/categories-list`,
    { params: { scope } }
  );
  return response.data;
};

const createCategory = async (
  branchId: string,
  data: { name: string; type: "INCOME" | "EXPENSE"; scope?: FinanceScope }
): Promise<CreateCategoryResponse> => {
  const response = await api.post<CreateCategoryResponse>(
    `/branches/${branchId}/finance/categories`,
    data
  );
  return response.data;
};

const createFinanceEntry = async (
  branchId: string,
  data: CreateFinanceEntryRequest
): Promise<CreateFinanceEntryResponse> => {
  const response = await api.post<CreateFinanceEntryResponse>(
    `/branches/${branchId}/finance`,
    data
  );
  return response.data;
};

const getFinanceEntries = async (
  branchId: string,
  filters: {
    scope?: FinanceScope;
    type?: string;
    category_id?: string;
    payment_status?: string;
    member_id?: string;
    page?: number;
    limit?: number;
    startDate?: string;
    endDate?: string;
  }
): Promise<FinanceEntriesResponse> => {
  const params = new URLSearchParams();
  params.append("scope", filters.scope || "MAIN");
  if (filters.type) params.append("type", filters.type);
  if (filters.category_id) params.append("category_id", filters.category_id);
  if (filters.payment_status)
    params.append("payment_status", filters.payment_status);
  if (filters.member_id) params.append("member_id", filters.member_id);
  if (filters.page) params.append("page", String(filters.page));
  if (filters.limit) params.append("limit", String(filters.limit));
  if (filters.startDate) params.append("startDate", filters.startDate);
  if (filters.endDate) params.append("endDate", filters.endDate);

  const response = await api.get<FinanceEntriesResponse>(
    `/branches/${branchId}/finance?${params.toString()}`
  );
  return response.data;
};

const getFinanceSummary = async (
  branchId: string,
  scope: FinanceScope = "MAIN"
): Promise<FinanceSummaryResponse> => {
  const response = await api.get<FinanceSummaryResponse>(
    `/branches/${branchId}/finance/summary`,
    { params: { scope } }
  );
  return response.data;
};

const getFinanceCategories = async (
  branchId: string,
  type?: "INCOME" | "EXPENSE",
  scope: FinanceScope = "MAIN"
): Promise<FinanceCategoriesBreakdownResponse> => {
  const params = new URLSearchParams();
  params.append("scope", scope);
  if (type) params.append("type", type);

  const response = await api.get<FinanceCategoriesBreakdownResponse>(
    `/branches/${branchId}/finance/categories?${params.toString()}`
  );
  return response.data;
};

const getFinanceMonthExport = async (
  branchId: string,
  year: number,
  month: number,
  scope: FinanceScope = "MAIN"
): Promise<FinanceMonthExportResponse> => {
  const response = await api.get<FinanceMonthExportResponse>(
    `/branches/${branchId}/finance/export/month`,
    { params: { year, month, scope } }
  );
  return response.data;
};

const deleteFinanceEntry = async (
  branchId: string,
  entryId: string,
  actionCode?: string,
  scope: FinanceScope = "MAIN"
): Promise<DeleteFinanceEntryResponse> => {
  const response = await api.delete<DeleteFinanceEntryResponse>(
    `/branches/${branchId}/finance/${entryId}`,
    {
      params: { scope },
      data: actionCode ? { actionCode, scope } : { scope },
      headers: actionCode ? { "x-action-code": actionCode } : undefined,
    }
  );
  return response.data;
};

const updateFinanceEntry = async (
  branchId: string,
  entryId: string,
  data: CreateFinanceEntryRequest
): Promise<CreateFinanceEntryResponse> => {
  const response = await api.put<CreateFinanceEntryResponse>(
    `/branches/${branchId}/finance/${entryId}`,
    data,
    {
      headers: data.actionCode
        ? { "x-action-code": data.actionCode }
        : undefined,
    }
  );
  return response.data;
};

const recordFinancePayment = async (
  branchId: string,
  entryId: string,
  data: RecordFinancePaymentRequest
): Promise<RecordFinancePaymentResponse> => {
  const response = await api.post<RecordFinancePaymentResponse>(
    `/branches/${branchId}/finance/${entryId}/payments`,
    data
  );
  return response.data;
};

const getFinancePayments = async (
  branchId: string,
  entryId: string,
  scope: FinanceScope = "MAIN"
): Promise<FinancePaymentsResponse> => {
  const response = await api.get<FinancePaymentsResponse>(
    `/branches/${branchId}/finance/${entryId}/payments`,
    { params: { scope } }
  );
  return response.data;
};

const getBranchActionCode = async (
  branchId: string
): Promise<BranchActionCodeResponse> => {
  const response = await api.get<BranchActionCodeResponse>(
    `/branches/${branchId}/finance/action-code`
  );
  return response.data;
};

const updateBranchActionCode = async (
  branchId: string,
  actionCode: string
): Promise<BranchActionCodeResponse> => {
  const response = await api.patch<BranchActionCodeResponse>(
    `/branches/${branchId}/finance/action-code`,
    { actionCode }
  );
  return response.data;
};

export const branchFinanceServices = {
  getCategoriesList,
  createCategory,
  createFinanceEntry,
  getFinanceEntries,
  getFinanceSummary,
  getFinanceCategories,
  getFinanceMonthExport,
  updateFinanceEntry,
  deleteFinanceEntry,
  recordFinancePayment,
  getFinancePayments,
  getBranchActionCode,
  updateBranchActionCode,
} as const;

export default branchFinanceServices;
