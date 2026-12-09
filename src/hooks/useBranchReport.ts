import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import branchReportServices from "@/services/branchReport.service";
import { REPORT_KEYS } from "@/constants/queryKeys";
import { handleMutationError } from "@/utils/errorHandler";
import type {
  DeleteBranchMonthlyReportResponse,
  GetBranchMonthlyReportResponse,
  GetSavedReportMonthsResponse,
  GetStudentReportHistoryResponse,
  SaveBranchMonthlyReportPayload,
  SaveBranchMonthlyReportResponse,
  UpsertStudentMonthlyReportPayload,
  UpsertStudentMonthlyReportResponse,
} from "@/types";

const useMonthlyReport = (branchId: string, year: number, month: number) => {
  return useQuery<GetBranchMonthlyReportResponse>({
    queryKey: [REPORT_KEYS.MONTHLY, branchId, year, month],
    queryFn: () => branchReportServices.getMonthlyReport(branchId, year, month),
    enabled: !!branchId && !!year && !!month,
  });
};

const useSavedReportMonths = (branchId: string) => {
  return useQuery<GetSavedReportMonthsResponse>({
    queryKey: [REPORT_KEYS.SAVED_MONTHS, branchId],
    queryFn: () => branchReportServices.getSavedReportMonths(branchId),
    enabled: !!branchId,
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

const useSaveMonthlyReport = (branchId: string) => {
  const queryClient = useQueryClient();

  return useMutation<
    SaveBranchMonthlyReportResponse,
    unknown,
    SaveBranchMonthlyReportPayload
  >({
    mutationFn: (payload) =>
      branchReportServices.saveMonthlyReport(branchId, payload),
    onSuccess: (response, variables) => {
      toast.success(response.message || "রিপোর্ট সংরক্ষণ করা হয়েছে");
      queryClient.invalidateQueries({
        queryKey: [
          REPORT_KEYS.MONTHLY,
          branchId,
          variables.report_year,
          variables.report_month,
        ],
      });
      queryClient.invalidateQueries({
        queryKey: [REPORT_KEYS.SAVED_MONTHS, branchId],
      });
      queryClient.invalidateQueries({
        queryKey: [REPORT_KEYS.STUDENT_HISTORY, branchId],
      });
    },
    onError: handleMutationError("রিপোর্ট সংরক্ষণ করতে সমস্যা হয়েছে"),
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
      queryClient.invalidateQueries({
        queryKey: [
          REPORT_KEYS.MONTHLY,
          branchId,
          variables.report_year,
          variables.report_month,
        ],
      });
      queryClient.invalidateQueries({
        queryKey: [REPORT_KEYS.SAVED_MONTHS, branchId],
      });
    },
    onError: handleMutationError("রিপোর্ট সংরক্ষণ করতে সমস্যা হয়েছে"),
  });
};

const useDeleteStudentMonthlyReport = (branchId: string) => {
  const queryClient = useQueryClient();

  return useMutation<
    DeleteBranchMonthlyReportResponse,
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
      queryClient.invalidateQueries({
        queryKey: [
          REPORT_KEYS.MONTHLY,
          branchId,
          variables.year,
          variables.month,
        ],
      });
      queryClient.invalidateQueries({
        queryKey: [REPORT_KEYS.SAVED_MONTHS, branchId],
      });
    },
    onError: handleMutationError("রিপোর্ট মুছে ফেলতে সমস্যা হয়েছে"),
  });
};

const useDeleteMonthlyReport = (branchId: string) => {
  const queryClient = useQueryClient();

  return useMutation<
    DeleteBranchMonthlyReportResponse,
    unknown,
    { year: number; month: number }
  >({
    mutationFn: ({ year, month }) =>
      branchReportServices.deleteMonthlyReport(branchId, year, month),
    onSuccess: (response, variables) => {
      toast.success(response.message || "রিপোর্ট মুছে ফেলা হয়েছে");
      queryClient.invalidateQueries({
        queryKey: [
          REPORT_KEYS.MONTHLY,
          branchId,
          variables.year,
          variables.month,
        ],
      });
      queryClient.invalidateQueries({
        queryKey: [REPORT_KEYS.SAVED_MONTHS, branchId],
      });
      queryClient.invalidateQueries({
        queryKey: [REPORT_KEYS.STUDENT_HISTORY, branchId],
      });
    },
    onError: handleMutationError("রিপোর্ট মুছে ফেলতে সমস্যা হয়েছে"),
  });
};

const branchReportHooks = {
  useMonthlyReport,
  useSavedReportMonths,
  useStudentReportHistory,
  useSaveMonthlyReport,
  useUpsertStudentMonthlyReport,
  useDeleteStudentMonthlyReport,
  useDeleteMonthlyReport,
} as const;

export default branchReportHooks;
