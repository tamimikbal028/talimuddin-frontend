import { useMemo } from "react";
import { FaReceipt } from "react-icons/fa";
import { useMemberFinanceEntries } from "@/hooks/useBranchFinance";
import { formatDateShort } from "@/utils/dateUtils";
import { formatCurrency } from "../finance/financeUtils";
import type { FinanceEntry } from "@/types";

interface StudentFinanceTabProps {
  branchId: string;
  memberId: string;
}

const StudentFinanceTab = ({ branchId, memberId }: StudentFinanceTabProps) => {
  const {
    data: financeData,
    isLoading: isFinanceLoading,
    isError: isFinanceError,
  } = useMemberFinanceEntries(branchId, memberId, true);

  const transactions: FinanceEntry[] = useMemo(() => {
    const entries = financeData?.data?.entries || [];

    const getSortTime = (entry: FinanceEntry) => {
      if (
        entry.salary_month &&
        /^\d{4}-(0[1-9]|1[0-2])$/.test(entry.salary_month)
      ) {
        const [year, month] = entry.salary_month.split("-").map(Number);
        return new Date(year, month - 1, 1).getTime();
      }
      const dateMs = new Date(entry.date).getTime();
      return Number.isNaN(dateMs) ? 0 : dateMs;
    };

    return [...entries].sort((a, b) => {
      const diff = getSortTime(b) - getSortTime(a);
      if (diff !== 0) return diff;

      const dateDiff =
        (new Date(b.date).getTime() || 0) - (new Date(a.date).getTime() || 0);
      if (dateDiff !== 0) return dateDiff;

      return (
        (new Date(b.created_at).getTime() || 0) -
        (new Date(a.created_at).getTime() || 0)
      );
    });
  }, [financeData?.data?.entries]);

  const totalPaid = transactions.reduce(
    (sum, t) => sum + (t.paid_amount ?? (t.type === "INCOME" ? t.amount : 0)),
    0
  );
  const totalDue = transactions.reduce(
    (sum, t) => sum + (t.due_amount ?? 0),
    0
  );

  return (
    <div className="rounded-2xl border border-gray-200 bg-white p-4 shadow-xs sm:p-5">
      <div className="mb-3.5 flex flex-wrap items-center justify-between gap-2 border-b border-gray-100 pb-3">
        <div className="flex items-center gap-2">
          <FaReceipt className="h-4 w-4 text-blue-600" />
          <span className="text-sm font-bold text-gray-900">
            আর্থিক লেনদেনের বিবরণী
          </span>
          <span className="rounded-full bg-blue-100 px-2 py-0.5 text-[11px] font-bold text-blue-800">
            {transactions.length} টি
          </span>
        </div>

        {transactions.length > 0 && (
          <div className="flex flex-wrap items-center gap-2 text-xs">
            <span className="rounded-lg border border-emerald-200 bg-emerald-50 px-2.5 py-1 font-bold text-emerald-700">
              মোট আদায়: ৳{formatCurrency(totalPaid)}
            </span>
            {totalDue > 0 && (
              <span className="rounded-lg border border-rose-200 bg-rose-50 px-2.5 py-1 font-bold text-rose-700">
                মোট বকেয়া: ৳{formatCurrency(totalDue)}
              </span>
            )}
          </div>
        )}
      </div>

      {isFinanceLoading ? (
        <div className="flex items-center justify-center gap-2 py-8 text-xs text-gray-500">
          <div className="h-4 w-4 animate-spin rounded-full border-2 border-blue-500 border-t-transparent" />
          <span>লেনদেনের তথ্য লোড হচ্ছে...</span>
        </div>
      ) : isFinanceError ? (
        <div className="rounded-xl border border-red-100 bg-red-50/70 py-4 text-center text-xs text-red-600">
          লেনদেনের তথ্য লোড করতে সমস্যা হয়েছে।
        </div>
      ) : transactions.length === 0 ? (
        <div className="flex flex-col items-center justify-center gap-1.5 rounded-xl border border-dashed border-gray-200 bg-gray-50/50 py-10 text-center text-gray-400">
          <FaReceipt className="h-7 w-7 text-gray-300" />
          <p className="text-xs font-medium text-gray-500">
            এই শিক্ষার্থীর নামে কোনো লেনদেনের রেকর্ড নেই
          </p>
        </div>
      ) : (
        <div className="space-y-2">
          {transactions.map((t) => (
            <div
              key={t.id}
              className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-gray-200/80 bg-gray-50/60 px-3.5 py-2.5 text-xs transition-colors hover:bg-gray-100/70"
            >
              <div className="min-w-0 flex-1">
                <div className="flex flex-wrap items-center gap-1.5">
                  <span className="font-bold text-gray-900">
                    {t.category?.name || "ক্যাটাগরি"}
                  </span>
                  <span
                    className={`rounded-full px-1.5 py-0.5 text-[10px] font-bold ${
                      t.type === "INCOME"
                        ? "bg-green-100 text-green-700"
                        : "bg-red-100 text-red-700"
                    }`}
                  >
                    {t.type === "INCOME" ? "জমা" : "খরচ"}
                  </span>
                  {t.payment_status === "PAID" && (
                    <span className="rounded-full border border-emerald-200 bg-emerald-50 px-1.5 py-0.5 text-[10px] font-bold text-emerald-700">
                      পরিশোধিত
                    </span>
                  )}
                  {t.payment_status === "PARTIAL" && (
                    <span className="rounded-full border border-amber-200 bg-amber-50 px-1.5 py-0.5 text-[10px] font-bold text-amber-800">
                      আংশিক বাকি
                    </span>
                  )}
                  {t.payment_status === "DUE" && (
                    <span className="rounded-full border border-rose-200 bg-rose-50 px-1.5 py-0.5 text-[10px] font-bold text-rose-800">
                      সম্পূর্ণ বাকি
                    </span>
                  )}
                </div>
                <div className="mt-1 flex flex-wrap items-center gap-2 text-[11px] text-gray-500">
                  <span>{formatDateShort(t.date)}</span>
                  {t.salary_month && (
                    <span className="inline-flex items-center rounded-md border border-emerald-200 bg-emerald-50 px-2 py-0.5 font-semibold text-emerald-700">
                      {new Intl.DateTimeFormat("bn-BD", {
                        month: "long",
                        year: "numeric",
                      }).format(
                        new Date(
                          Number(t.salary_month.split("-")[0]),
                          Number(t.salary_month.split("-")[1]) - 1,
                          1
                        )
                      )}
                    </span>
                  )}
                  {t.note && (
                    <span className="max-w-72 truncate text-gray-600">
                      • {t.note}
                    </span>
                  )}
                </div>
              </div>

              <div className="shrink-0 text-right">
                <span
                  className={`text-sm font-black ${
                    t.type === "INCOME" ? "text-green-600" : "text-red-600"
                  }`}
                >
                  {t.type === "INCOME" ? "+" : "-"}৳
                  {formatCurrency(t.total_amount ?? t.amount)}
                </span>
                {(t.due_amount ?? 0) > 0 && (
                  <p className="text-[11px] font-bold text-rose-600">
                    বকেয়া: ৳{formatCurrency(t.due_amount ?? 0)}
                  </p>
                )}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default StudentFinanceTab;
