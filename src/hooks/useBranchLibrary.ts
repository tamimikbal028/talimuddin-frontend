import {
  useInfiniteQuery,
  useMutation,
  useQuery,
  useQueryClient,
} from "@tanstack/react-query";
import { toast } from "sonner";
import branchLibraryServices from "@/services/branchLibrary.service";
import {
  LIBRARY_BOOKS_LIMIT,
  LIBRARY_FINANCES_LIMIT,
  LIBRARY_ISSUES_LIMIT,
  LIBRARY_KEYS,
} from "@/constants";
import { handleMutationError } from "@/utils/errorHandler";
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

const invalidateLibraryStockAndIssues = (
  queryClient: ReturnType<typeof useQueryClient>,
  branchId: string
) => {
  queryClient.invalidateQueries({ queryKey: [LIBRARY_KEYS.BOOKS, branchId] });
  queryClient.invalidateQueries({ queryKey: [LIBRARY_KEYS.ISSUES, branchId] });
  queryClient.invalidateQueries({ queryKey: [LIBRARY_KEYS.SUMMARY, branchId] });
  queryClient.invalidateQueries({ queryKey: [LIBRARY_KEYS.FINANCES, branchId] });
};

const useBranchLibraryCategories = (branchId: string) => {
  return useQuery<GetBranchLibraryCategoriesResponse>({
    queryKey: [LIBRARY_KEYS.CATEGORIES, branchId],
    queryFn: () => branchLibraryServices.getCategories(branchId),
    enabled: !!branchId,
    staleTime: 1000 * 60 * 5,
  });
};

const useCreateBranchLibraryCategory = (branchId: string) => {
  const queryClient = useQueryClient();

  return useMutation<CreateBranchLibraryCategoryResponse, unknown, string>({
    mutationFn: (name) => branchLibraryServices.createCategory(branchId, name),
    onSuccess: (response) => {
      toast.success(response.message || "ক্যাটাগরি তৈরি করা হয়েছে");
      queryClient.invalidateQueries({
        queryKey: [LIBRARY_KEYS.CATEGORIES, branchId],
      });
    },
    onError: handleMutationError("ক্যাটাগরি তৈরি করতে সমস্যা হয়েছে"),
  });
};

const useDeleteBranchLibraryCategory = (branchId: string) => {
  const queryClient = useQueryClient();

  return useMutation<DeleteBranchBookResponse, unknown, string>({
    mutationFn: (categoryId) =>
      branchLibraryServices.deleteCategory(branchId, categoryId),
    onSuccess: (response) => {
      toast.success(response.message || "ক্যাটাগরি ডিলিট করা হয়েছে");
      queryClient.invalidateQueries({
        queryKey: [LIBRARY_KEYS.CATEGORIES, branchId],
      });
      queryClient.invalidateQueries({
        queryKey: [LIBRARY_KEYS.BOOKS, branchId],
      });
    },
    onError: handleMutationError("ক্যাটাগরি ডিলিট করতে সমস্যা হয়েছে"),
  });
};

const useBranchLibraryAuthors = (branchId: string) => {
  return useQuery<GetBranchLibraryAuthorsResponse>({
    queryKey: [LIBRARY_KEYS.AUTHORS, branchId],
    queryFn: () => branchLibraryServices.getAuthors(branchId),
    enabled: !!branchId,
    staleTime: 1000 * 60 * 5,
  });
};

const useCreateBranchLibraryAuthor = (branchId: string) => {
  const queryClient = useQueryClient();

  return useMutation<CreateBranchLibraryAuthorResponse, unknown, string>({
    mutationFn: (name) => branchLibraryServices.createAuthor(branchId, name),
    onSuccess: (response) => {
      toast.success(response.message || "লেখক তৈরি করা হয়েছে");
      queryClient.invalidateQueries({
        queryKey: [LIBRARY_KEYS.AUTHORS, branchId],
      });
    },
    onError: handleMutationError("লেখক তৈরি করতে সমস্যা হয়েছে"),
  });
};

const useDeleteBranchLibraryAuthor = (branchId: string) => {
  const queryClient = useQueryClient();

  return useMutation<DeleteBranchBookResponse, unknown, string>({
    mutationFn: (authorId) =>
      branchLibraryServices.deleteAuthor(branchId, authorId),
    onSuccess: (response) => {
      toast.success(response.message || "লেখক ডিলিট করা হয়েছে");
      queryClient.invalidateQueries({
        queryKey: [LIBRARY_KEYS.AUTHORS, branchId],
      });
      queryClient.invalidateQueries({
        queryKey: [LIBRARY_KEYS.BOOKS, branchId],
      });
    },
    onError: handleMutationError("লেখক ডিলিট করতে সমস্যা হয়েছে"),
  });
};

const useBranchLibrarySummary = (branchId: string, enabled = true) => {
  return useQuery<GetBranchLibrarySummaryResponse>({
    queryKey: [LIBRARY_KEYS.SUMMARY, branchId],
    queryFn: () => branchLibraryServices.getSummary(branchId),
    enabled: enabled && !!branchId,
    staleTime: 1000 * 60 * 2,
  });
};

const useBranchBooks = (
  branchId: string,
  filters: {
    search?: string;
    category_id?: string;
    author_id?: string;
    availability?: string;
    limit?: number;
  } = {},
  enabled = true
) => {
  const normalizedSearch = filters.search?.trim() || "";
  const categoryId = filters.category_id || "";
  const authorId = filters.author_id || "";
  const availability = filters.availability || "";
  const limit = filters.limit ?? LIBRARY_BOOKS_LIMIT;

  return useInfiniteQuery<GetBranchBooksResponse>({
    queryKey: [
      LIBRARY_KEYS.BOOKS,
      branchId,
      normalizedSearch,
      categoryId,
      authorId,
      availability,
      limit,
    ],
    queryFn: ({ pageParam }) =>
      branchLibraryServices.getBooks(branchId, {
        page: pageParam as number,
        limit,
        search: normalizedSearch,
        category_id: categoryId,
        author_id: authorId,
        availability,
      }),
    initialPageParam: 1,
    getNextPageParam: (lastPage) => {
      const { page, totalPages } = lastPage.data.pagination;
      return page < totalPages ? page + 1 : undefined;
    },
    enabled: enabled && !!branchId,
    staleTime: 1000 * 60 * 2,
  });
};

const useCreateBranchBook = (branchId: string) => {
  const queryClient = useQueryClient();

  return useMutation<
    BranchBookMutationResponse,
    unknown,
    CreateBranchBookPayload
  >({
    mutationFn: (payload) => branchLibraryServices.createBook(branchId, payload),
    onSuccess: (response) => {
      toast.success(response.message || "বই সফলভাবে যোগ করা হয়েছে");
      invalidateLibraryStockAndIssues(queryClient, branchId);
    },
    onError: handleMutationError("বই যোগ করতে সমস্যা হয়েছে"),
  });
};

const useUpdateBranchBook = (branchId: string) => {
  const queryClient = useQueryClient();

  return useMutation<
    BranchBookMutationResponse,
    unknown,
    { bookId: string; data: UpdateBranchBookPayload }
  >({
    mutationFn: ({ bookId, data }) =>
      branchLibraryServices.updateBook(branchId, bookId, data),
    onSuccess: (response) => {
      toast.success(response.message || "বইয়ের তথ্য আপডেট করা হয়েছে");
      invalidateLibraryStockAndIssues(queryClient, branchId);
    },
    onError: handleMutationError("বই আপডেট করতে সমস্যা হয়েছে"),
  });
};

const useDeleteBranchBook = (branchId: string) => {
  const queryClient = useQueryClient();

  return useMutation<DeleteBranchBookResponse, unknown, string>({
    mutationFn: (bookId) => branchLibraryServices.deleteBook(branchId, bookId),
    onSuccess: (response) => {
      toast.success(response.message || "বই ডিলিট করা হয়েছে");
      invalidateLibraryStockAndIssues(queryClient, branchId);
    },
    onError: handleMutationError("বই ডিলিট করতে সমস্যা হয়েছে"),
  });
};

const useBranchLibraryIssues = (
  branchId: string,
  filters: {
    status?: string;
    member_id?: string;
    book_id?: string;
    search?: string;
    limit?: number;
  } = {},
  enabled = true
) => {
  const status = filters.status || "ALL";
  const memberId = filters.member_id || "";
  const bookId = filters.book_id || "";
  const search = filters.search?.trim() || "";
  const limit = filters.limit ?? LIBRARY_ISSUES_LIMIT;

  return useInfiniteQuery<GetBranchLibraryIssuesResponse>({
    queryKey: [
      LIBRARY_KEYS.ISSUES,
      branchId,
      status,
      memberId,
      bookId,
      search,
      limit,
    ],
    queryFn: ({ pageParam }) =>
      branchLibraryServices.getIssues(branchId, {
        page: pageParam as number,
        limit,
        status,
        member_id: memberId,
        book_id: bookId,
        search,
      }),
    initialPageParam: 1,
    getNextPageParam: (lastPage) => {
      const { page, totalPages } = lastPage.data.pagination;
      return page < totalPages ? page + 1 : undefined;
    },
    enabled: enabled && !!branchId,
    staleTime: 1000 * 60 * 1,
  });
};

const useCreateBookIssue = (branchId: string) => {
  const queryClient = useQueryClient();

  return useMutation<
    BranchLibraryIssueMutationResponse,
    unknown,
    CreateBookIssuePayload
  >({
    mutationFn: (payload) =>
      branchLibraryServices.createIssue(branchId, payload),
    onSuccess: (response) => {
      toast.success(response.message || "বই সফলভাবে ইস্যু করা হয়েছে");
      invalidateLibraryStockAndIssues(queryClient, branchId);
    },
    onError: handleMutationError("বই ইস্যু করতে সমস্যা হয়েছে"),
  });
};

const useReturnBookIssue = (branchId: string) => {
  const queryClient = useQueryClient();

  return useMutation<
    BranchLibraryIssueMutationResponse,
    unknown,
    { issueId: string; data?: ReturnBookIssuePayload }
  >({
    mutationFn: ({ issueId, data }) =>
      branchLibraryServices.returnIssue(branchId, issueId, data),
    onSuccess: (response) => {
      toast.success(response.message || "বই ফেরত নেওয়া সম্পন্ন হয়েছে");
      invalidateLibraryStockAndIssues(queryClient, branchId);
    },
    onError: handleMutationError("বই ফেরত নিতে সমস্যা হয়েছে"),
  });
};

const useMarkBookIssueLost = (branchId: string) => {
  const queryClient = useQueryClient();

  return useMutation<
    BranchLibraryIssueMutationResponse,
    unknown,
    { issueId: string; data?: MarkBookLostPayload }
  >({
    mutationFn: ({ issueId, data }) =>
      branchLibraryServices.markIssueLost(branchId, issueId, data),
    onSuccess: (response) => {
      toast.success(response.message || "বইটি হারানো হিসেবে চিহ্নিত করা হয়েছে");
      invalidateLibraryStockAndIssues(queryClient, branchId);
    },
    onError: handleMutationError("হারানো মার্ক করতে সমস্যা হয়েছে"),
  });
};

const useCollectLibraryFine = (branchId: string) => {
  const queryClient = useQueryClient();

  return useMutation<
    BranchLibraryIssueMutationResponse,
    unknown,
    { issueId: string; data?: CollectLibraryFinePayload }
  >({
    mutationFn: ({ issueId, data }) =>
      branchLibraryServices.collectIssueFine(branchId, issueId, data),
    onSuccess: (response) => {
      toast.success(response.message || "জরিমানা আদায় সম্পন্ন হয়েছে");
      invalidateLibraryStockAndIssues(queryClient, branchId);
    },
    onError: handleMutationError("জরিমানা আদায় করতে সমস্যা হয়েছে"),
  });
};

const useDeleteBookIssue = (branchId: string) => {
  const queryClient = useQueryClient();

  return useMutation<DeleteBranchLibraryIssueResponse, unknown, string>({
    mutationFn: (issueId) =>
      branchLibraryServices.deleteIssue(branchId, issueId),
    onSuccess: (response) => {
      toast.success(response.message || "বই ইস্যু রেকর্ড ডিলিট করা হয়েছে");
      invalidateLibraryStockAndIssues(queryClient, branchId);
    },
    onError: handleMutationError("ইস্যু রেকর্ড ডিলিট করতে সমস্যা হয়েছে"),
  });
};

const useBranchLibraryFinances = (
  branchId: string,
  filters: {
    type?: string;
    category?: string;
    search?: string;
    limit?: number;
  } = {},
  enabled = true
) => {
  const type = filters.type || "ALL";
  const category = filters.category || "ALL";
  const search = filters.search?.trim() || "";
  const limit = filters.limit ?? LIBRARY_FINANCES_LIMIT;

  return useInfiniteQuery<GetBranchLibraryFinancesResponse>({
    queryKey: [LIBRARY_KEYS.FINANCES, branchId, type, category, search, limit],
    queryFn: ({ pageParam }) =>
      branchLibraryServices.getFinances(branchId, {
        page: pageParam as number,
        limit,
        type,
        category,
        search,
      }),
    initialPageParam: 1,
    getNextPageParam: (lastPage) => {
      const { page, totalPages } = lastPage.data.pagination;
      return page < totalPages ? page + 1 : undefined;
    },
    enabled: enabled && !!branchId,
    staleTime: 1000 * 60 * 1,
  });
};

const useCreateLibraryFinance = (branchId: string) => {
  const queryClient = useQueryClient();

  return useMutation<
    BranchLibraryFinanceMutationResponse,
    unknown,
    CreateLibraryFinancePayload
  >({
    mutationFn: (payload) =>
      branchLibraryServices.createFinance(branchId, payload),
    onSuccess: (response) => {
      toast.success(response.message || "লাইব্রেরি হিসাব সংরক্ষণ করা হয়েছে");
      queryClient.invalidateQueries({
        queryKey: [LIBRARY_KEYS.FINANCES, branchId],
      });
      queryClient.invalidateQueries({
        queryKey: [LIBRARY_KEYS.SUMMARY, branchId],
      });
    },
    onError: handleMutationError("হিসাব সংরক্ষণ করতে সমস্যা হয়েছে"),
  });
};

const useUpdateLibraryFinance = (branchId: string) => {
  const queryClient = useQueryClient();

  return useMutation<
    BranchLibraryFinanceMutationResponse,
    unknown,
    { financeId: string; data: UpdateLibraryFinancePayload }
  >({
    mutationFn: ({ financeId, data }) =>
      branchLibraryServices.updateFinance(branchId, financeId, data),
    onSuccess: (response) => {
      toast.success(response.message || "লাইব্রেরি হিসাব আপডেট করা হয়েছে");
      queryClient.invalidateQueries({
        queryKey: [LIBRARY_KEYS.FINANCES, branchId],
      });
      queryClient.invalidateQueries({
        queryKey: [LIBRARY_KEYS.SUMMARY, branchId],
      });
    },
    onError: handleMutationError("হিসাব আপডেট করতে সমস্যা হয়েছে"),
  });
};

const useDeleteLibraryFinance = (branchId: string) => {
  const queryClient = useQueryClient();

  return useMutation<DeleteBranchLibraryFinanceResponse, unknown, string>({
    mutationFn: (financeId) =>
      branchLibraryServices.deleteFinance(branchId, financeId),
    onSuccess: (response) => {
      toast.success(response.message || "লাইব্রেরি হিসাব ডিলিট করা হয়েছে");
      queryClient.invalidateQueries({
        queryKey: [LIBRARY_KEYS.FINANCES, branchId],
      });
      queryClient.invalidateQueries({
        queryKey: [LIBRARY_KEYS.SUMMARY, branchId],
      });
    },
    onError: handleMutationError("হিসাব ডিলিট করতে সমস্যা হয়েছে"),
  });
};

const branchLibraryHooks = {
  useBranchLibraryCategories,
  useCreateBranchLibraryCategory,
  useDeleteBranchLibraryCategory,
  useBranchLibraryAuthors,
  useCreateBranchLibraryAuthor,
  useDeleteBranchLibraryAuthor,
  useBranchLibrarySummary,
  useBranchBooks,
  useCreateBranchBook,
  useUpdateBranchBook,
  useDeleteBranchBook,
  useBranchLibraryIssues,
  useCreateBookIssue,
  useReturnBookIssue,
  useMarkBookIssueLost,
  useCollectLibraryFine,
  useDeleteBookIssue,
  useBranchLibraryFinances,
  useCreateLibraryFinance,
  useUpdateLibraryFinance,
  useDeleteLibraryFinance,
} as const;

export default branchLibraryHooks;
