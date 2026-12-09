import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import branchLibraryServices from "@/services/branchLibrary.service";
import { LIBRARY_KEYS } from "@/constants/queryKeys";
import { handleMutationError } from "@/utils/errorHandler";
import type {
  BranchBookMutationResponse,
  CreateBranchBookPayload,
  DeleteBranchBookResponse,
  GetBranchBooksResponse,
  UpdateBranchBookPayload,
} from "@/types";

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
  useBranchBooks,
  useCreateBranchBook,
  useUpdateBranchBook,
  useDeleteBranchBook,
} as const;

export default branchLibraryHooks;
