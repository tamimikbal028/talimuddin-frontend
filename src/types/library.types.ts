import type { ApiResponse } from "./common.types";

export interface BranchLibraryBook {
  id: string;
  branch_id: string;
  title: string;
  author: string;
  category: string;
  description: string;
  is_active: boolean;
  created_by: string;
  created_at: string;
  updated_at: string;
}

export interface CreateBranchBookPayload {
  title: string;
  author?: string;
  category?: string;
  description?: string;
}

export interface UpdateBranchBookPayload {
  title?: string;
  author?: string;
  category?: string;
  description?: string;
}

export type GetBranchBooksResponse = ApiResponse<{
  books: BranchLibraryBook[];
}>;

export type BranchBookMutationResponse = ApiResponse<{
  book: BranchLibraryBook;
}>;

export type DeleteBranchBookResponse = ApiResponse<{
  deleted: boolean;
}>;
