import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import branchReportServices from "@/services/branchReport.service";
import { REPORT_KEYS } from "@/constants/queryKeys";
import { handleMutationError } from "@/utils/errorHandler";
import type {
  CreateBranchReportLevelResponse,
  DeleteBranchReportLevelResponse,
  DeleteStudentMonthlyReportResponse,
  GetBranchReportLevelsResponse,
  GetStudentReportHistoryResponse,
  UpsertStudentMonthlyReportPayload,
  UpsertStudentMonthlyReportResponse,
} from "@/types";

const useQaidaQuranLevels = (branchId: string, enabled = true) => {
  return useQuery<GetBranchReportLevelsResponse>({
    queryKey: [REPORT_KEYS.QAIDA_QURAN_LEVELS, branchId],
    queryFn: () => branchReportServices.getQaidaQuranLevels(branchId),
    enabled: enabled && !!branchId,
    staleTime: 1000 * 60 * 5,
  });
};

const useCreateQaidaQuranLevel = (branchId: string) => {
  const queryClient = useQueryClient();

  return useMutation<CreateBranchReportLevelResponse, unknown, string>({
    mutationFn: (name) =>
      branchReportServices.createQaidaQuranLevel(branchId, name),
    onSuccess: (response) => {
      toast.success(response.message || "কায়দা/কুরআন লেভেল তৈরি করা হয়েছে");
      queryClient.invalidateQueries({
        queryKey: [REPORT_KEYS.QAIDA_QURAN_LEVELS, branchId],
      });
    },
    onError: handleMutationError("কায়দা/কুরআন লেভেল তৈরি করতে সমস্যা হয়েছে"),
  });
};

const useDeleteQaidaQuranLevel = (branchId: string) => {
  const queryClient = useQueryClient();

  return useMutation<DeleteBranchReportLevelResponse, unknown, string>({
    mutationFn: (levelId) =>
      branchReportServices.deleteQaidaQuranLevel(branchId, levelId),
    onSuccess: (response) => {
      toast.success(response.message || "কায়দা/কুরআন লেভেল মুছে ফেলা হয়েছে");
      queryClient.invalidateQueries({
        queryKey: [REPORT_KEYS.QAIDA_QURAN_LEVELS, branchId],
      });
    },
    onError: handleMutationError("কায়দা/কুরআন লেভেল মুছে ফেলতে সমস্যা হয়েছে"),
  });
};

const useDuaLevels = (branchId: string, enabled = true) => {
  return useQuery<GetBranchReportLevelsResponse>({
    queryKey: [REPORT_KEYS.DUA_LEVELS, branchId],
    queryFn: () => branchReportServices.getDuaLevels(branchId),
    enabled: enabled && !!branchId,
    staleTime: 1000 * 60 * 5,
  });
};

const useCreateDuaLevel = (branchId: string) => {
  const queryClient = useQueryClient();

  return useMutation<CreateBranchReportLevelResponse, unknown, string>({
    mutationFn: (name) => branchReportServices.createDuaLevel(branchId, name),
    onSuccess: (response) => {
      toast.success(response.message || "দুআ লেভেল তৈরি করা হয়েছে");
      queryClient.invalidateQueries({
        queryKey: [REPORT_KEYS.DUA_LEVELS, branchId],
      });
    },
    onError: handleMutationError("দুআ লেভেল তৈরি করতে সমস্যা হয়েছে"),
  });
};

const useDeleteDuaLevel = (branchId: string) => {
  const queryClient = useQueryClient();

  return useMutation<DeleteBranchReportLevelResponse, unknown, string>({
    mutationFn: (levelId) =>
      branchReportServices.deleteDuaLevel(branchId, levelId),
    onSuccess: (response) => {
      toast.success(response.message || "দুআ লেভেল মুছে ফেলা হয়েছে");
      queryClient.invalidateQueries({
        queryKey: [REPORT_KEYS.DUA_LEVELS, branchId],
      });
    },
    onError: handleMutationError("দুআ লেভেল মুছে ফেলতে সমস্যা হয়েছে"),
  });
};

const useStudentReportHistory = (branchId: string, memberId: string) => {
  return useQuery<GetStudentReportHistoryResponse>({
    queryKey: [REPORT_KEYS.STUDENT_HISTORY, branchId, memberId],
    queryFn: () =>
      branchReportServices.getStudentReportHistory(branchId, memberId),
    enabled: !!branchId && !!memberId,
  });
};

const useUpsertStudentMonthlyReport = (branchId: string) => {
  const queryClient = useQueryClient();

  return useMutation<
    UpsertStudentMonthlyReportResponse,
    unknown,
    UpsertStudentMonthlyReportPayload
  >({
    mutationFn: (payload) =>
      branchReportServices.upsertStudentMonthlyReport(branchId, payload),
    onSuccess: (response, variables) => {
      toast.success(
        response.message || "শিক্ষার্থীর মাসিক রিপোর্ট সংরক্ষণ করা হয়েছে"
      );
      queryClient.invalidateQueries({
        queryKey: [
          REPORT_KEYS.STUDENT_HISTORY,
          branchId,
          variables.member_id,
        ],
      });
    },
    onError: handleMutationError("রিপোর্ট সংরক্ষণ করতে সমস্যা হয়েছে"),
  });
};

const useDeleteStudentMonthlyReport = (branchId: string) => {
  const queryClient = useQueryClient();

  return useMutation<
    DeleteStudentMonthlyReportResponse,
    unknown,
    { memberId: string; year: number; month: number }
  >({
    mutationFn: ({ memberId, year, month }) =>
      branchReportServices.deleteStudentMonthlyReport(
        branchId,
        memberId,
        year,
        month
      ),
    onSuccess: (response, variables) => {
      toast.success(response.message || "রিপোর্ট মুছে ফেলা হয়েছে");
      queryClient.invalidateQueries({
        queryKey: [REPORT_KEYS.STUDENT_HISTORY, branchId, variables.memberId],
      });
    },
    onError: handleMutationError("রিপোর্ট মুছে ফেলতে সমস্যা হয়েছে"),
  });
};

const branchReportHooks = {
  useQaidaQuranLevels,
  useCreateQaidaQuranLevel,
  useDeleteQaidaQuranLevel,
  useDuaLevels,
  useCreateDuaLevel,
  useDeleteDuaLevel,
  useStudentReportHistory,
  useUpsertStudentMonthlyReport,
  useDeleteStudentMonthlyReport,
} as const;

export default branchReportHooks;
