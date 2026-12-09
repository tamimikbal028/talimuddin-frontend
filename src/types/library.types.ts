import type { ApiResponse, Pagination } from "./common.types";

export interface BranchLibraryCategory {
  id: string;
  branch_id: string;
  name: string;
  created_by: string;
  created_at: string;
  updated_at: string;
}

export interface BranchLibraryAuthor {
  id: string;
  branch_id: string;
  name: string;
  created_by: string;
  created_at: string;
  updated_at: string;
}

export interface BranchLibraryBook {
  id: string;
  branch_id: string;
  title: string;
  author_id?: string | null;
  author: string;
  category_id?: string | null;
  category: string;
  description: string;
  is_active: boolean;
  created_by: string;
  created_at: string;
  updated_at: string;
}

export interface CreateBranchBookPayload {
  title: string;
  author_id?: string | null;
  category_id?: string | null;
  description?: string;
}

export interface UpdateBranchBookPayload {
  title?: string;
  author_id?: string | null;
  category_id?: string | null;
  description?: string;
}

export type GetBranchLibraryCategoriesResponse = ApiResponse<{
  categories: BranchLibraryCategory[];
}>;

export type CreateBranchLibraryCategoryResponse = ApiResponse<{
  category: BranchLibraryCategory;
}>;

export type GetBranchLibraryAuthorsResponse = ApiResponse<{
  authors: BranchLibraryAuthor[];
}>;

export type CreateBranchLibraryAuthorResponse = ApiResponse<{
  author: BranchLibraryAuthor;
}>;

export type GetBranchBooksResponse = ApiResponse<{
  books: BranchLibraryBook[];
  pagination: Pagination;
}>;

export type BranchBookMutationResponse = ApiResponse<{
  book: BranchLibraryBook;
}>;

export type DeleteBranchBookResponse = ApiResponse<{
  deleted: boolean;
}>;
