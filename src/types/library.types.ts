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
  book_code: string;
  shelf_location: string;
  price: number;
  total_copies: number;
  available_copies: number;
  lost_copies: number;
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
  book_code?: string;
  shelf_location?: string;
  price?: number;
  total_copies?: number;
  author_id?: string | null;
  category_id?: string | null;
  description?: string;
}

export interface UpdateBranchBookPayload {
  title?: string;
  book_code?: string;
  shelf_location?: string;
  price?: number;
  total_copies?: number;
  author_id?: string | null;
  category_id?: string | null;
  description?: string;
}

export type LibraryIssueStatus = "ISSUED" | "RETURNED" | "LOST";
export type LibraryFineStatus =
  | "NONE"
  | "UNPAID"
  | "PAID"
  | "WAIVED"
  | "REFUNDED";

export interface BranchLibraryIssue {
  id: string;
  branch_id: string;
  serial_no?: number | null;
  book_id: string;
  member_id?: string | null;
  borrower_name: string;
  borrower_phone: string;
  borrower_display_name: string;
  borrower_display_phone: string;
  member_serial_no?: number | null;
  copies_count: number;
  issue_date: string;
  due_date: string;
  returned_at?: string | null;
  lost_at?: string | null;
  status: LibraryIssueStatus;
  is_overdue: boolean;
  is_deleted: boolean;
  deleted_at?: string | null;
  fine_amount: number;
  fine_status: LibraryFineStatus;
  fine_paid_at?: string | null;
  notes: string;
  issued_by?: string | null;
  returned_by?: string | null;
  created_at: string;
  updated_at: string;
  book?: BranchLibraryBook | null;
}

export interface BranchLibrarySummary {
  totalBooks: number;
  totalCopies: number;
  availableCopies: number;
  issuedCopies: number;
  lostCopies: number;
  overdueIssuesCount: number;
  unpaidFineCount: number;
  unpaidFineTotal: number;
}

export interface CreateBookIssuePayload {
  book_id: string;
  member_id?: string | null;
  borrower_name?: string;
  borrower_phone?: string;
  copies_count?: number;
  issue_date?: string;
  due_date: string;
  notes?: string;
}

export interface MarkBookLostPayload {
  fine_amount?: number;
  notes?: string;
}

export interface CollectLibraryFinePayload {
  fine_amount?: number;
  notes?: string;
}

export interface ReturnBookIssuePayload {
  notes?: string;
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

export type GetBranchLibrarySummaryResponse = ApiResponse<{
  summary: BranchLibrarySummary;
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

export type GetBranchLibraryIssuesResponse = ApiResponse<{
  issues: BranchLibraryIssue[];
  pagination: Pagination;
}>;

export type BranchLibraryIssueMutationResponse = ApiResponse<{
  issue: BranchLibraryIssue;
}>;

export type DeleteBranchLibraryIssueResponse = ApiResponse<{
  deleted: boolean;
}>;
