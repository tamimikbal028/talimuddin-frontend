import { useState } from "react";
import {
  FaClipboardList,
  FaPlus,
  FaEdit,
  FaTrash,
  FaCalendarAlt,
} from "react-icons/fa";
import branchReportHooks from "@/hooks/useBranchReport";
import { BANGLA_MONTHS, toBanglaDigits } from "@/constants/reportLevels";
import confirm from "@/utils/sweetAlert";
import StudentReportModal from "./StudentReportModal";
import type { StudentReportHistoryItem } from "@/types";

interface StudentReportTabProps {
  branchId: string;
  student: {
    memberId: string;
    name: string;
    serialNo?: number | null;
  };
}

const StudentReportTab = ({ branchId, student }: StudentReportTabProps) => {
  const [modalPeriod, setModalPeriod] = useState<{
    isOpen: boolean;
    year?: number;
    month?: number;
  }>({ isOpen: false });

  const {
    data: historyData,
    isLoading,
    isError,
  } = branchReportHooks.useStudentReportHistory(branchId, student.memberId);

  const { mutate: deleteStudentReport } =
    branchReportHooks.useDeleteStudentMonthlyReport(branchId);

  const reports: StudentReportHistoryItem[] = historyData?.data?.reports ?? [];

  const handleDelete = async (item: StudentReportHistoryItem) => {
    const year = item.report?.report_year;
    const month = item.report?.report_month;
    if (!year || !month) return;

    const ok = await confirm({
      title: "রিপোর্ট মুছে ফেলবেন?",
      text: `${BANGLA_MONTHS[month - 1]} ${toBanglaDigits(year)} মাসের রিপোর্টটি মুছে ফেলা হবে।`,
      confirmButtonText: "হ্যাঁ, মুছে ফেলুন",
      icon: "warning",
    });

    if (ok) {
      deleteStudentReport({
        memberId: student.memberId,
        year,
        month,
      });
    }
  };

  return (
    <div className="space-y-4">
      <div className="rounded-2xl border border-gray-200 bg-white p-4 shadow-xs sm:p-5">
        {/* Header */}
        <div className="mb-4 flex flex-wrap items-center justify-between gap-2 border-b border-gray-100 pb-3">
          <div className="flex items-center gap-2">
            <FaClipboardList className="h-4 w-4 text-blue-600" />
            <span className="text-sm font-bold text-gray-900">
              মাসিক রিপোর্টসমূহ
            </span>
            <span className="rounded-full bg-blue-100 px-2 py-0.5 text-[11px] font-bold text-blue-800">
              {toBanglaDigits(reports.length)} টি
            </span>
          </div>

          <button
            type="button"
            onClick={() => setModalPeriod({ isOpen: true })}
            className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl bg-blue-600 px-3.5 py-2 text-xs font-semibold text-white shadow-xs transition-colors hover:bg-blue-700"
          >
            <FaPlus className="h-3 w-3" />
            <span>রিপোর্ট যোগ করুন</span>
          </button>
        </div>

        {/* Body */}
        {isLoading ? (
          <div className="flex items-center justify-center gap-2 py-8 text-xs text-gray-500">
            <div className="h-4 w-4 animate-spin rounded-full border-2 border-blue-500 border-t-transparent" />
            <span>রিপোর্টের তথ্য লোড হচ্ছে...</span>
          </div>
        ) : isError ? (
          <div className="rounded-xl border border-red-100 bg-red-50/70 py-4 text-center text-xs text-red-600">
            রিপোর্ট লোড করতে সমস্যা হয়েছে।
          </div>
        ) : reports.length === 0 ? (
          <div className="flex flex-col items-center justify-center gap-2 rounded-xl border border-dashed border-gray-200 bg-gray-50/50 py-10 text-center text-gray-400">
            <FaClipboardList className="h-7 w-7 text-gray-300" />
            <p className="text-xs font-medium text-gray-500">
              এই শিক্ষার্থীর এখনো কোনো মাসিক রিপোর্ট যোগ করা হয়নি
            </p>
            <button
              type="button"
              onClick={() => setModalPeriod({ isOpen: true })}
              className="mt-1 inline-flex cursor-pointer items-center gap-1.5 rounded-lg border border-blue-200 bg-blue-50 px-3 py-1.5 text-xs font-semibold text-blue-700 hover:bg-blue-100"
            >
              <FaPlus className="h-3 w-3" />
              <span>প্রথম রিপোর্ট যোগ করুন</span>
            </button>
          </div>
        ) : (
          <div className="space-y-3">
            {reports.map((item) => {
              const reportYear = item.report?.report_year;
              const reportMonth = item.report?.report_month;
              const periodLabel =
                reportYear && reportMonth
                  ? `${BANGLA_MONTHS[reportMonth - 1]} ${toBanglaDigits(reportYear)}`
                  : "মাসিক রিপোর্ট";

              return (
                <div
                  key={item.id}
                  className="rounded-xl border border-gray-200 bg-gray-50/50 p-4 transition-colors hover:border-blue-200"
                >
                  {/* Card Header */}
                  <div className="mb-3 flex flex-wrap items-center justify-between gap-2 border-b border-gray-200/80 pb-2.5">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="inline-flex items-center gap-1.5 rounded-lg bg-blue-50 px-2.5 py-1 text-xs font-bold text-blue-700">
                        <FaCalendarAlt className="h-3 w-3" />
                        <span>{periodLabel}</span>
                      </span>
                      {item.attendance && (
                        <span className="rounded-lg border border-emerald-200 bg-emerald-50 px-2.5 py-1 text-xs font-semibold text-emerald-700">
                          উপস্থিতি: {item.attendance}
                        </span>
                      )}
                    </div>

                    <div className="flex items-center gap-1.5">
                      {reportYear && reportMonth && (
                        <>
                          <button
                            type="button"
                            onClick={() =>
                              setModalPeriod({
                                isOpen: true,
                                year: reportYear,
                                month: reportMonth,
                              })
                            }
                            className="inline-flex cursor-pointer items-center gap-1 rounded-lg border border-gray-200 bg-white px-2.5 py-1 text-xs font-semibold text-gray-700 hover:bg-gray-100"
                          >
                            <FaEdit className="h-3 w-3 text-blue-600" />
                            <span>এডিট</span>
                          </button>
                          <button
                            type="button"
                            onClick={() => handleDelete(item)}
                            className="inline-flex cursor-pointer items-center gap-1 rounded-lg border border-red-200 bg-white px-2.5 py-1 text-xs font-semibold text-red-600 hover:bg-red-50"
                          >
                            <FaTrash className="h-3 w-3" />
                            <span>মুছুন</span>
                          </button>
                        </>
                      )}
                    </div>
                  </div>

                  {/* Report Fields Grid */}
                  <div className="grid grid-cols-1 gap-2.5 text-xs sm:grid-cols-2 lg:grid-cols-3">
                    <div className="rounded-lg border border-gray-200/70 bg-white p-2.5">
                      <p className="text-[11px] font-bold text-gray-400">
                        কায়দা / কুরআন
                      </p>
                      <p className="mt-0.5 font-semibold text-gray-800">
                        {item.qaida_quran || "-"}
                      </p>
                    </div>

                    <div className="rounded-lg border border-gray-200/70 bg-white p-2.5">
                      <p className="text-[11px] font-bold text-gray-400">দুআ</p>
                      <p className="mt-0.5 font-semibold text-gray-800">
                        {item.dua || "-"}
                      </p>
                    </div>

                    <div className="rounded-lg border border-gray-200/70 bg-white p-2.5">
                      <p className="text-[11px] font-bold text-gray-400">
                        অন্যান্য পড়া
                      </p>
                      <p className="mt-0.5 font-semibold text-gray-800">
                        {item.other_lessons || "-"}
                      </p>
                    </div>

                    <div className="rounded-lg border border-gray-200/70 bg-white p-2.5 sm:col-span-2">
                      <p className="text-[11px] font-bold text-gray-400">
                        সূরা মুখস্থ
                      </p>
                      <p className="mt-0.5 font-semibold text-gray-800">
                        {item.surah_memorized || "-"}
                      </p>
                    </div>

                    <div className="rounded-lg border border-gray-200/70 bg-white p-2.5">
                      <p className="text-[11px] font-bold text-gray-400">
                        বই পাঠ
                      </p>
                      <p className="mt-0.5 font-semibold text-gray-800">
                        {item.book?.title || item.book_reading || "-"}
                      </p>
                    </div>

                    {item.remarks && (
                      <div className="rounded-lg border border-amber-200/80 bg-amber-50/50 p-2.5 sm:col-span-2 lg:col-span-3">
                        <p className="text-[11px] font-bold text-amber-700">
                          মন্তব্য
                        </p>
                        <p className="mt-0.5 font-medium text-amber-900">
                          {item.remarks}
                        </p>
                      </div>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      <StudentReportModal
        isOpen={modalPeriod.isOpen}
        onClose={() => setModalPeriod({ isOpen: false })}
        branchId={branchId}
        student={student}
        initialYear={modalPeriod.year}
        initialMonth={modalPeriod.month}
      />
    </div>
  );
};

export default StudentReportTab;
