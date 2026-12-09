import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import branchReportServices from "@/services/branchReport.service";
import { REPORT_KEYS } from "@/constants/queryKeys";
import { handleMutationError } from "@/utils/errorHandler";
import type {
  DeleteStudentMonthlyReportResponse,
  GetStudentReportHistoryResponse,
  UpsertStudentMonthlyReportPayload,
  UpsertStudentMonthlyReportResponse,
} from "@/types";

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
  useStudentReportHistory,
  useUpsertStudentMonthlyReport,
  useDeleteStudentMonthlyReport,
} as const;

export default branchReportHooks;
