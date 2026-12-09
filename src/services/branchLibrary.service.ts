import api from "@/config/axios";
import {
  LIBRARY_BOOKS_LIMIT,
  LIBRARY_FINANCES_LIMIT,
  LIBRARY_ISSUES_LIMIT,
} from "@/constants";
import type {
  BranchBookMutationResponse,
  BranchLibraryFinanceMutationResponse,
  BranchLibraryIssueMutationResponse,
  CollectLibraryFinePayload,
  CreateBookIssuePayload,
  CreateBranchBookPayload,
  CreateBranchLibraryAuthorResponse,
  CreateBranchLibraryCategoryResponse,
  CreateLibraryFinancePayload,
  DeleteBranchBookResponse,
  DeleteBranchLibraryFinanceResponse,
  DeleteBranchLibraryIssueResponse,
  GetBranchBooksResponse,
  GetBranchLibraryAuthorsResponse,
  GetBranchLibraryCategoriesResponse,
  GetBranchLibraryFinancesResponse,
  GetBranchLibraryIssuesResponse,
  GetBranchLibrarySummaryResponse,
  MarkBookLostPayload,
  ReturnBookIssuePayload,
  UpdateBranchBookPayload,
  UpdateLibraryFinancePayload,
} from "@/types";

const getCategories = async (
  branchId: string
): Promise<GetBranchLibraryCategoriesResponse> => {
  const response = await api.get<GetBranchLibraryCategoriesResponse>(
    `/branches/${branchId}/library/categories`
  );
  return response.data;
};

const createCategory = async (
  branchId: string,
  name: string
): Promise<CreateBranchLibraryCategoryResponse> => {
  const response = await api.post<CreateBranchLibraryCategoryResponse>(
    `/branches/${branchId}/library/categories`,
    { name }
  );
  return response.data;
};

const deleteCategory = async (
  branchId: string,
  categoryId: string
): Promise<DeleteBranchBookResponse> => {
  const response = await api.delete<DeleteBranchBookResponse>(
    `/branches/${branchId}/library/categories/${categoryId}`
  );
  return response.data;
};

const getAuthors = async (
  branchId: string
): Promise<GetBranchLibraryAuthorsResponse> => {
  const response = await api.get<GetBranchLibraryAuthorsResponse>(
    `/branches/${branchId}/library/authors`
  );
  return response.data;
};

const createAuthor = async (
  branchId: string,
  name: string
): Promise<CreateBranchLibraryAuthorResponse> => {
  const response = await api.post<CreateBranchLibraryAuthorResponse>(
    `/branches/${branchId}/library/authors`,
    { name }
  );
  return response.data;
};

const deleteAuthor = async (
  branchId: string,
  authorId: string
): Promise<DeleteBranchBookResponse> => {
  const response = await api.delete<DeleteBranchBookResponse>(
    `/branches/${branchId}/library/authors/${authorId}`
  );
  return response.data;
};

const getSummary = async (
  branchId: string
): Promise<GetBranchLibrarySummaryResponse> => {
  const response = await api.get<GetBranchLibrarySummaryResponse>(
    `/branches/${branchId}/library/summary`
  );
  return response.data;
};

const getBooks = async (
  branchId: string,
  filters: {
    page?: number;
    limit?: number;
    search?: string;
    category_id?: string;
    author_id?: string;
    availability?: string;
  } = {}
): Promise<GetBranchBooksResponse> => {
  const params = new URLSearchParams();
  params.append("page", String(filters.page ?? 1));
  params.append("limit", String(filters.limit ?? LIBRARY_BOOKS_LIMIT));
  if (filters.search?.trim()) params.append("search", filters.search.trim());
  if (filters.category_id) params.append("category_id", filters.category_id);
  if (filters.author_id) params.append("author_id", filters.author_id);
  if (filters.availability) params.append("availability", filters.availability);

  const response = await api.get<GetBranchBooksResponse>(
    `/branches/${branchId}/library/books?${params.toString()}`
  );
  return response.data;
};

const createBook = async (
  branchId: string,
  payload: CreateBranchBookPayload
): Promise<BranchBookMutationResponse> => {
  const response = await api.post<BranchBookMutationResponse>(
    `/branches/${branchId}/library/books`,
    payload
  );
  return response.data;
};

const updateBook = async (
  branchId: string,
  bookId: string,
  payload: UpdateBranchBookPayload
): Promise<BranchBookMutationResponse> => {
  const response = await api.patch<BranchBookMutationResponse>(
    `/branches/${branchId}/library/books/${bookId}`,
    payload
  );
  return response.data;
};

const deleteBook = async (
  branchId: string,
  bookId: string
): Promise<DeleteBranchBookResponse> => {
  const response = await api.delete<DeleteBranchBookResponse>(
    `/branches/${branchId}/library/books/${bookId}`
  );
  return response.data;
};

const getIssues = async (
  branchId: string,
  filters: {
    page?: number;
    limit?: number;
    status?: string;
    member_id?: string;
    book_id?: string;
    search?: string;
  } = {}
): Promise<GetBranchLibraryIssuesResponse> => {
  const params = new URLSearchParams();
  params.append("page", String(filters.page ?? 1));
  params.append("limit", String(filters.limit ?? LIBRARY_ISSUES_LIMIT));
  if (filters.status && filters.status !== "ALL") {
    params.append("status", filters.status);
  }
  if (filters.member_id) params.append("member_id", filters.member_id);
  if (filters.book_id) params.append("book_id", filters.book_id);
  if (filters.search?.trim()) params.append("search", filters.search.trim());

  const response = await api.get<GetBranchLibraryIssuesResponse>(
    `/branches/${branchId}/library/issues?${params.toString()}`
  );
  return response.data;
};

const createIssue = async (
  branchId: string,
  payload: CreateBookIssuePayload
): Promise<BranchLibraryIssueMutationResponse> => {
  const response = await api.post<BranchLibraryIssueMutationResponse>(
    `/branches/${branchId}/library/issues`,
    payload
  );
  return response.data;
};

const returnIssue = async (
  branchId: string,
  issueId: string,
  payload: ReturnBookIssuePayload = {}
): Promise<BranchLibraryIssueMutationResponse> => {
  const response = await api.patch<BranchLibraryIssueMutationResponse>(
    `/branches/${branchId}/library/issues/${issueId}/return`,
    payload
  );
  return response.data;
};

const markIssueLost = async (
  branchId: string,
  issueId: string,
  payload: MarkBookLostPayload = {}
): Promise<BranchLibraryIssueMutationResponse> => {
  const response = await api.patch<BranchLibraryIssueMutationResponse>(
    `/branches/${branchId}/library/issues/${issueId}/lost`,
    payload
  );
  return response.data;
};

const collectIssueFine = async (
  branchId: string,
  issueId: string,
  payload: CollectLibraryFinePayload = {}
): Promise<BranchLibraryIssueMutationResponse> => {
  const response = await api.patch<BranchLibraryIssueMutationResponse>(
    `/branches/${branchId}/library/issues/${issueId}/collect-fine`,
    payload
  );
  return response.data;
};

const deleteIssue = async (
  branchId: string,
  issueId: string
): Promise<DeleteBranchLibraryIssueResponse> => {
  const response = await api.delete<DeleteBranchLibraryIssueResponse>(
    `/branches/${branchId}/library/issues/${issueId}`
  );
  return response.data;
};

const getFinances = async (
  branchId: string,
  filters: {
    page?: number;
    limit?: number;
    type?: string;
    category?: string;
    search?: string;
  } = {}
): Promise<GetBranchLibraryFinancesResponse> => {
  const params = new URLSearchParams();
  params.append("page", String(filters.page ?? 1));
  params.append("limit", String(filters.limit ?? LIBRARY_FINANCES_LIMIT));
  if (filters.type && filters.type !== "ALL") {
    params.append("type", filters.type);
  }
  if (filters.category && filters.category !== "ALL") {
    params.append("category", filters.category);
  }
  if (filters.search?.trim()) params.append("search", filters.search.trim());

  const response = await api.get<GetBranchLibraryFinancesResponse>(
    `/branches/${branchId}/library/finances?${params.toString()}`
  );
  return response.data;
};

const createFinance = async (
  branchId: string,
  payload: CreateLibraryFinancePayload
): Promise<BranchLibraryFinanceMutationResponse> => {
  const response = await api.post<BranchLibraryFinanceMutationResponse>(
    `/branches/${branchId}/library/finances`,
    payload
  );
  return response.data;
};

const updateFinance = async (
  branchId: string,
  financeId: string,
  payload: UpdateLibraryFinancePayload
): Promise<BranchLibraryFinanceMutationResponse> => {
  const response = await api.patch<BranchLibraryFinanceMutationResponse>(
    `/branches/${branchId}/library/finances/${financeId}`,
    payload
  );
  return response.data;
};

const deleteFinance = async (
  branchId: string,
  financeId: string
): Promise<DeleteBranchLibraryFinanceResponse> => {
  const response = await api.delete<DeleteBranchLibraryFinanceResponse>(
    `/branches/${branchId}/library/finances/${financeId}`
  );
  return response.data;
};

const branchLibraryServices = {
  getCategories,
  createCategory,
  deleteCategory,
  getAuthors,
  createAuthor,
  deleteAuthor,
  getSummary,
  getBooks,
  createBook,
  updateBook,
  deleteBook,
  getIssues,
  createIssue,
  returnIssue,
  markIssueLost,
  collectIssueFine,
  deleteIssue,
  getFinances,
  createFinance,
  updateFinance,
  deleteFinance,
} as const;

export default branchLibraryServices;
