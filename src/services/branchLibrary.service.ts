import api from "@/config/axios";
import type {
  BranchBookMutationResponse,
  CreateBranchBookPayload,
  DeleteBranchBookResponse,
  GetBranchBooksResponse,
  UpdateBranchBookPayload,
} from "@/types";

const getBooks = async (
  branchId: string,
  search?: string
): Promise<GetBranchBooksResponse> => {
  const query = search?.trim()
    ? `?search=${encodeURIComponent(search.trim())}`
    : "";
  const response = await api.get<GetBranchBooksResponse>(
    `/branches/${branchId}/library/books${query}`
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

const branchLibraryServices = {
  getBooks,
  createBook,
  updateBook,
  deleteBook,
} as const;

export default branchLibraryServices;
