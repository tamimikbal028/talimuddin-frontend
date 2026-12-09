import api from "@/config/axios";
import type {
  BranchBookMutationResponse,
  CreateBranchBookPayload,
  CreateBranchLibraryAuthorResponse,
  CreateBranchLibraryCategoryResponse,
  DeleteBranchBookResponse,
  GetBranchBooksResponse,
  GetBranchLibraryAuthorsResponse,
  GetBranchLibraryCategoriesResponse,
  UpdateBranchBookPayload,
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
  getCategories,
  createCategory,
  deleteCategory,
  getAuthors,
  createAuthor,
  deleteAuthor,
  getBooks,
  createBook,
  updateBook,
  deleteBook,
} as const;

export default branchLibraryServices;
