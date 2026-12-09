import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import branchLibraryServices from "@/services/branchLibrary.service";
import { LIBRARY_KEYS } from "@/constants/queryKeys";
import { handleMutationError } from "@/utils/errorHandler";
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
      toast.success(response.message || "ক্যাটাগরি মুছে ফেলা হয়েছে");
      queryClient.invalidateQueries({
        queryKey: [LIBRARY_KEYS.CATEGORIES, branchId],
      });
      queryClient.invalidateQueries({
        queryKey: [LIBRARY_KEYS.BOOKS, branchId],
      });
    },
    onError: handleMutationError("ক্যাটাগরি মুছে ফেলতে সমস্যা হয়েছে"),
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
      toast.success(response.message || "লেখক মুছে ফেলা হয়েছে");
      queryClient.invalidateQueries({
        queryKey: [LIBRARY_KEYS.AUTHORS, branchId],
      });
      queryClient.invalidateQueries({
        queryKey: [LIBRARY_KEYS.BOOKS, branchId],
      });
    },
    onError: handleMutationError("লেখক মুছে ফেলতে সমস্যা হয়েছে"),
  });
};

const useBranchBooks = (branchId: string, search?: string) => {
  const normalizedSearch = search?.trim() || "";
  return useQuery<GetBranchBooksResponse>({
    queryKey: [LIBRARY_KEYS.BOOKS, branchId, normalizedSearch],
    queryFn: () => branchLibraryServices.getBooks(branchId, normalizedSearch),
    enabled: !!branchId,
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
      queryClient.invalidateQueries({
        queryKey: [LIBRARY_KEYS.BOOKS, branchId],
      });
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
      queryClient.invalidateQueries({
        queryKey: [LIBRARY_KEYS.BOOKS, branchId],
      });
    },
    onError: handleMutationError("বই আপডেট করতে সমস্যা হয়েছে"),
  });
};

const useDeleteBranchBook = (branchId: string) => {
  const queryClient = useQueryClient();

  return useMutation<DeleteBranchBookResponse, unknown, string>({
    mutationFn: (bookId) => branchLibraryServices.deleteBook(branchId, bookId),
    onSuccess: (response) => {
      toast.success(response.message || "বই মুছে ফেলা হয়েছে");
      queryClient.invalidateQueries({
        queryKey: [LIBRARY_KEYS.BOOKS, branchId],
      });
    },
    onError: handleMutationError("বই মুছে ফেলতে সমস্যা হয়েছে"),
  });
};

const branchLibraryHooks = {
  useBranchLibraryCategories,
  useCreateBranchLibraryCategory,
  useDeleteBranchLibraryCategory,
  useBranchLibraryAuthors,
  useCreateBranchLibraryAuthor,
  useDeleteBranchLibraryAuthor,
  useBranchBooks,
  useCreateBranchBook,
  useUpdateBranchBook,
  useDeleteBranchBook,
} as const;

export default branchLibraryHooks;
