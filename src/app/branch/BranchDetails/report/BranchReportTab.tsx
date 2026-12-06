import { useEffect, useMemo, useState } from "react";
import { useParams } from "react-router-dom";
import {
  FaClipboardList,
  FaPlus,
  FaPrint,
  FaSave,
  FaSyncAlt,
  FaTrash,
  FaCheckCircle,
  FaExclamationTriangle,
} from "react-icons/fa";
import Swal from "sweetalert2";
import branchHooks from "@/hooks/useBranch";
import branchReportHooks from "@/hooks/useBranchReport";
import type {
  BranchMonthlyReportEntry,
  BranchReportStudent,
} from "@/types";

const BANGLA_MONTHS = [
  "জানুয়ারি",
  "ফেব্রুয়ারি",
  "মার্চ",
  "এপ্রিল",
  "মে",
  "জুন",
  "জুলাই",
  "আগস্ট",
  "সেপ্টেম্বর",
  "অক্টোবর",
  "নভেম্বর",
  "ডিসেম্বর",
] as const;

const toBanglaDigits = (value: string | number): string => {
  const banglaDigits = ["০", "১", "২", "৩", "৪", "৫", "৬", "৭", "৮", "৯"];
  return String(value).replace(/\d/g, (digit) => banglaDigits[Number(digit)]);
};

const parseNumericDays = (value: string): number => {
  const banglaMap: Record<string, string> = {
    "০": "0",
    "১": "1",
    "২": "2",
    "৩": "3",
    "৪": "4",
    "৫": "5",
    "৬": "6",
    "৭": "7",
    "৮": "8",
    "৯": "9",
  };
  const ascii = value
    .replace(/[০-৯]/g, (ch) => banglaMap[ch] ?? ch)
    .replace(/\D/g, "");
  if (!ascii) return 0;
  return Math.max(0, Math.min(31, Number(ascii)));
};

const createEmptyEntry = (rowOrder: number): BranchMonthlyReportEntry => ({
  member_id: null,
  row_order: rowOrder,
  admission_no: "",
  student_name: "",
  attendance: "",
  qaida_quran: "",
  surah_memorized: "",
  dua: "",
  other_lessons: "",
  book_reading: "",
  remarks: "",
});

const mapStudentsToEntries = (
  students: BranchReportStudent[]
): BranchMonthlyReportEntry[] =>
  students.map((student, index) => ({
    member_id: student.member_id,
    row_order: index + 1,
    admission_no: student.admission_no ? toBanglaDigits(student.admission_no) : "",
    student_name: student.student_name,
    attendance: "",
    qaida_quran: "",
    surah_memorized: "",
    dua: "",
    other_lessons: "",
    book_reading: "",
    remarks: "",
  }));

const BranchReportTab = () => {
  const { branchId } = useParams<{ branchId: string }>();
  const currentYear = new Date().getFullYear();
  const currentMonth = new Date().getMonth() + 1;

  const [year, setYear] = useState<number>(currentYear);
  const [month, setMonth] = useState<number>(currentMonth);

  const [groupName, setGroupName] = useState<string>("");
  const [totalTeachingDays, setTotalTeachingDays] = useState<number>(0);
  const [teacherName, setTeacherName] = useState<string>("");
  const [reportDate, setReportDate] = useState<string>("");
  const [supervisorName, setSupervisorName] = useState<string>("");
  const [entries, setEntries] = useState<BranchMonthlyReportEntry[]>([]);
  const [isDirty, setIsDirty] = useState<boolean>(false);

  const years = useMemo(
    () => Array.from({ length: 5 }, (_, idx) => currentYear - idx),
    [currentYear]
  );

  const { data: branchDetailsData } = branchHooks.useBranchDetails();
  const branch = branchDetailsData?.data?.branch;

  const {
    data: reportData,
    isLoading,
    isFetching,
    error: reportError,
  } = branchReportHooks.useMonthlyReport(branchId as string, year, month);

  const { data: savedMonthsData } = branchReportHooks.useSavedReportMonths(
    branchId as string
  );

  const { mutate: saveReport, isPending: isSaving } =
    branchReportHooks.useSaveMonthlyReport(branchId as string);
  const { mutate: deleteReport, isPending: isDeleting } =
    branchReportHooks.useDeleteMonthlyReport(branchId as string);

  const savedReport = reportData?.data?.report ?? null;
  const students = useMemo(
    () => reportData?.data?.students ?? [],
    [reportData?.data?.students]
  );
  const savedMonths = savedMonthsData?.data?.months ?? [];

  // Hydrate local editable sheet whenever fetched data changes for selected year/month
  useEffect(() => {
    if (!reportData?.data) return;

    const fetchedReport = reportData.data.report;
    const fetchedEntries = reportData.data.entries ?? [];
    const fetchedStudents = reportData.data.students ?? [];

    if (fetchedReport) {
      setGroupName(fetchedReport.group_name ?? "");
      setTotalTeachingDays(fetchedReport.total_teaching_days ?? 0);
      setTeacherName(fetchedReport.teacher_name ?? "");
      setReportDate(fetchedReport.report_date ?? "");
      setSupervisorName(fetchedReport.supervisor_name ?? "");
      setEntries(
        fetchedEntries.length > 0
          ? fetchedEntries
          : [createEmptyEntry(1)]
      );
    } else {
      setGroupName("");
      setTotalTeachingDays(0);
      setTeacherName("");
      setReportDate("");
      setSupervisorName("");
      setEntries(
        fetchedStudents.length > 0
          ? mapStudentsToEntries(fetchedStudents)
          : [createEmptyEntry(1)]
      );
    }

    setIsDirty(false);
  }, [reportData, year, month]);

  const handleCellChange = (
    rowIndex: number,
    field: keyof BranchMonthlyReportEntry,
    value: string
  ) => {
    setEntries((prev) =>
      prev.map((row, idx) =>
        idx === rowIndex ? { ...row, [field]: value } : row
      )
    );
    setIsDirty(true);
  };

  const handleAddRow = () => {
    setEntries((prev) => [...prev, createEmptyEntry(prev.length + 1)]);
    setIsDirty(true);
  };

  const handleRemoveRow = (rowIndex: number) => {
    setEntries((prev) => {
      const updated = prev
        .filter((_, idx) => idx !== rowIndex)
        .map((row, idx) => ({ ...row, row_order: idx + 1 }));
      return updated.length > 0 ? updated : [createEmptyEntry(1)];
    });
    setIsDirty(true);
  };

  const handleSyncStudents = () => {
    if (students.length === 0) return;

    const existingMemberIds = new Set(
      entries.map((e) => e.member_id).filter(Boolean)
    );
    const missingStudents = students.filter(
      (s) => !existingMemberIds.has(s.member_id)
    );

    if (missingStudents.length === 0) {
      return;
    }

    setEntries((prev) => {
      // Remove trailing completely blank placeholder row if present
      const nonEmptyPrev = prev.filter(
        (row) =>
          row.member_id ||
          row.admission_no.trim() ||
          row.student_name.trim() ||
          row.attendance.trim() ||
          row.qaida_quran.trim() ||
          row.surah_memorized.trim() ||
          row.dua.trim() ||
          row.other_lessons.trim() ||
          row.book_reading.trim() ||
          row.remarks.trim()
      );
      const newRows = mapStudentsToEntries(missingStudents);
      return [...nonEmptyPrev, ...newRows].map((row, idx) => ({
        ...row,
        row_order: idx + 1,
      }));
    });
    setIsDirty(true);
  };

  const handleSave = () => {
    saveReport(
      {
        report_year: year,
        report_month: month,
        group_name: groupName.trim(),
        total_teaching_days: Number(totalTeachingDays) || 0,
        teacher_name: teacherName.trim(),
        report_date: reportDate.trim(),
        supervisor_name: supervisorName.trim(),
        entries: entries.map((entry, idx) => ({
          ...entry,
          row_order: idx + 1,
        })),
      },
      {
        onSuccess: () => {
          setIsDirty(false);
        },
      }
    );
  };

  const handleDelete = async () => {
    const result = await Swal.fire({
      title: "রিপোর্ট মুছে ফেলবেন?",
      text: `${BANGLA_MONTHS[month - 1]} ${toBanglaDigits(year)} মাসের সংরক্ষিত রিপোর্টটি মুছে ফেলা হবে।`,
      icon: "warning",
      showCancelButton: true,
      confirmButtonColor: "#dc2626",
      cancelButtonColor: "#6b7280",
      confirmButtonText: "হ্যাঁ, মুছে ফেলুন",
      cancelButtonText: "বাতিল",
    });

    if (result.isConfirmed) {
      deleteReport({ year, month });
    }
  };

  const handlePrint = () => {
    window.print();
  };

  const missingStudentsCount = useMemo(() => {
    const existingMemberIds = new Set(
      entries.map((e) => e.member_id).filter(Boolean)
    );
    return students.filter((s) => !existingMemberIds.has(s.member_id)).length;
  }, [entries, students]);

  if (reportError) {
    const errMsg =
      (reportError as { response?: { data?: { message?: string } } })?.response
        ?.data?.message || "রিপোর্ট লোড করতে সমস্যা হয়েছে";
    return (
      <div className="rounded-2xl border border-red-200 bg-red-50 p-6 text-center">
        <div className="mx-auto mb-3 flex h-12 w-12 items-center justify-center rounded-full bg-red-100">
          <FaExclamationTriangle className="h-5 w-5 text-red-600" />
        </div>
        <h3 className="text-base font-bold text-red-900">
          রিপোর্ট লোড করা যায়নি
        </h3>
        <p className="mt-1 text-sm text-red-700">{errMsg}</p>
      </div>
    );
  }

  return (
    <div className="space-y-4 pb-8">
      <style>{`
        @page {
          size: A4 landscape;
          margin: 8mm;
        }
        @media print {
          html, body {
            margin: 0 !important;
            padding: 0 !important;
            background: #ffffff !important;
          }
          body * {
            visibility: hidden;
          }
          #report-print-area, #report-print-area * {
            visibility: visible;
            -webkit-print-color-adjust: exact !important;
            print-color-adjust: exact !important;
          }
          #report-print-area {
            position: absolute;
            left: 0;
            top: 0;
            width: 100% !important;
            margin: 0 !important;
            padding: 4mm !important;
            border: none !important;
            box-shadow: none !important;
            border-radius: 0 !important;
          }
          #report-print-area input {
            border: none !important;
            background: transparent !important;
            padding: 1px 2px !important;
            box-shadow: none !important;
          }
          #report-print-area input::placeholder {
            color: transparent !important;
          }
          .no-print {
            display: none !important;
          }
        }
      `}</style>

      {/* Top Controls Bar (hidden when printing) */}
      <div className="no-print rounded-xl border border-gray-100 bg-white p-4 shadow-xs">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-gray-100 pb-3.5">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-full bg-blue-50">
              <FaClipboardList className="h-5 w-5 text-blue-600" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h1 className="text-base font-bold text-gray-950 sm:text-lg">
                  শিক্ষার্থীদের মাসিক রিপোর্ট
                </h1>
                {savedReport ? (
                  <span className="inline-flex items-center gap-1 rounded-full bg-green-50 px-2 py-0.5 text-[11px] font-semibold text-green-700">
                    <FaCheckCircle className="h-3 w-3" />
                    সংরক্ষিত
                  </span>
                ) : (
                  <span className="inline-flex items-center rounded-full bg-amber-50 px-2 py-0.5 text-[11px] font-semibold text-amber-700">
                    খসড়া
                  </span>
                )}
                {isDirty && (
                  <span className="inline-flex items-center rounded-full bg-blue-50 px-2 py-0.5 text-[11px] font-semibold text-blue-700">
                    অসংরক্ষিত পরিবর্তন
                  </span>
                )}
              </div>
              <p className="text-xs font-medium text-gray-500">
                প্রতি মাসের শাখা রিপোর্ট পূরণ, সংরক্ষণ ও প্রিন্ট করুন
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {missingStudentsCount > 0 && (
              <button
                type="button"
                onClick={handleSyncStudents}
                className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg border border-blue-200 bg-blue-50 px-3 py-1.5 text-xs font-semibold text-blue-700 transition-colors hover:bg-blue-100"
                title="Students তালিকায় নতুন যুক্ত হওয়া ছাত্রদের রিপোর্টে যোগ করুন"
              >
                <FaSyncAlt className="h-3 w-3" />
                <span>নতুন ছাত্র যোগ ({toBanglaDigits(missingStudentsCount)})</span>
              </button>
            )}

            <button
              type="button"
              onClick={handleAddRow}
              className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg border border-gray-200 bg-white px-3 py-1.5 text-xs font-semibold text-gray-700 transition-colors hover:bg-gray-50"
            >
              <FaPlus className="h-3 w-3" />
              <span>নতুন সারি</span>
            </button>

            <button
              type="button"
              onClick={handlePrint}
              disabled={isLoading}
              className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg border border-gray-200 bg-white px-3 py-1.5 text-xs font-semibold text-gray-700 transition-colors hover:bg-gray-50 disabled:opacity-50"
            >
              <FaPrint className="h-3.5 w-3.5" />
              <span>প্রিন্ট</span>
            </button>

            {savedReport && (
              <button
                type="button"
                onClick={handleDelete}
                disabled={isDeleting || isSaving}
                className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg border border-red-200 bg-red-50 px-3 py-1.5 text-xs font-semibold text-red-700 transition-colors hover:bg-red-100 disabled:opacity-50"
              >
                <FaTrash className="h-3 w-3" />
                <span>মুছুন</span>
              </button>
            )}

            <button
              type="button"
              onClick={handleSave}
              disabled={isSaving || isLoading}
              className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg bg-blue-600 px-4 py-1.5 text-xs font-semibold text-white shadow-xs transition-colors hover:bg-blue-700 disabled:opacity-50"
            >
              <FaSave className="h-3.5 w-3.5" />
              <span>{isSaving ? "সংরক্ষণ হচ্ছে..." : "সংরক্ষণ করুন"}</span>
            </button>
          </div>
        </div>

        {/* Period Filters + Saved Month Quick Pills */}
        <div className="mt-3.5 flex flex-wrap items-end justify-between gap-3">
          <div className="flex flex-wrap items-end gap-3">
            <div>
              <label className="mb-1 block text-[11px] font-bold text-gray-500">
                মাস
              </label>
              <select
                value={month}
                onChange={(e) => setMonth(Number(e.target.value))}
                className="rounded-lg border border-gray-300 bg-white px-3 py-1.5 text-xs font-medium text-gray-800 focus:border-blue-500 focus:outline-none"
              >
                {BANGLA_MONTHS.map((label, idx) => (
                  <option key={label} value={idx + 1}>
                    {label}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="mb-1 block text-[11px] font-bold text-gray-500">
                বছর
              </label>
              <select
                value={year}
                onChange={(e) => setYear(Number(e.target.value))}
                className="rounded-lg border border-gray-300 bg-white px-3 py-1.5 text-xs font-medium text-gray-800 focus:border-blue-500 focus:outline-none"
              >
                {years.map((y) => (
                  <option key={y} value={y}>
                    {toBanglaDigits(y)}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {savedMonths.length > 0 && (
            <div className="flex flex-wrap items-center gap-1.5">
              <span className="text-[11px] font-semibold text-gray-400">
                সংরক্ষিত মাস:
              </span>
              {savedMonths.slice(0, 6).map((item) => {
                const isSelected =
                  item.report_year === year && item.report_month === month;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => {
                      setYear(item.report_year);
                      setMonth(item.report_month);
                    }}
                    className={`cursor-pointer rounded-full border px-2.5 py-0.5 text-[11px] font-semibold transition-colors ${
                      isSelected
                        ? "border-blue-300 bg-blue-50 text-blue-700"
                        : "border-gray-200 bg-gray-50 text-gray-600 hover:bg-gray-100"
                    }`}
                  >
                    {BANGLA_MONTHS[item.report_month - 1]}{" "}
                    {toBanglaDigits(item.report_year)}
                  </button>
                );
              })}
            </div>
          )}
        </div>
      </div>

      {/* Main Sheet Area (Printable Demo Format) */}
      {isLoading ? (
        <div className="space-y-3 rounded-xl border border-gray-100 bg-white p-6 shadow-xs">
          <div className="mx-auto h-7 w-56 animate-pulse rounded bg-gray-200" />
          <div className="mx-auto h-5 w-72 animate-pulse rounded bg-gray-100" />
          <div className="h-64 w-full animate-pulse rounded-lg bg-gray-100" />
        </div>
      ) : (
        <div
          id="report-print-area"
          className={`rounded-xl border border-gray-200 bg-white p-4 shadow-xs transition-opacity sm:p-6 ${
            isFetching ? "opacity-75" : "opacity-100"
          }`}
        >
          {/* Sheet Header */}
          <div className="mb-4 text-center">
            <div className="inline-block rounded-lg border-2 border-gray-900 px-6 py-1.5 shadow-2xs">
              <h2 className="text-base font-extrabold text-gray-950 sm:text-lg">
                শিক্ষার্থীদের মাসিক রিপোর্ট
              </h2>
            </div>
            <p className="mt-1.5 text-sm font-bold text-gray-800 sm:text-base">
              {branch?.name || "তালীমুদ্দীন একাডেমি"}
            </p>
          </div>

          {/* Group, Month, Teaching Days */}
          <div className="mb-4 grid grid-cols-1 gap-3 border-b border-gray-300 pb-3 text-xs font-semibold text-gray-900 sm:grid-cols-3 sm:text-sm">
            <div className="flex items-center gap-2">
              <span className="shrink-0">গ্রুপ:</span>
              <input
                type="text"
                value={groupName}
                onChange={(e) => {
                  setGroupName(e.target.value);
                  setIsDirty(true);
                }}
                placeholder="যেমন: নূরাণী"
                className="w-full border-b border-dashed border-gray-400 bg-transparent px-1.5 py-0.5 text-xs font-medium text-gray-900 focus:border-blue-600 focus:outline-none sm:text-sm"
              />
            </div>

            <div className="flex items-center gap-2 sm:justify-center">
              <span className="shrink-0">মাস:</span>
              <span className="border-b border-dashed border-gray-400 px-2 py-0.5 font-bold text-gray-950">
                {BANGLA_MONTHS[month - 1]} {toBanglaDigits(year)}
              </span>
            </div>

            <div className="flex items-center gap-2 sm:justify-end">
              <span className="shrink-0">মোট শিক্ষা দিবস:</span>
              <input
                type="text"
                inputMode="numeric"
                value={
                  totalTeachingDays > 0 ? toBanglaDigits(totalTeachingDays) : ""
                }
                onChange={(e) => {
                  setTotalTeachingDays(parseNumericDays(e.target.value));
                  setIsDirty(true);
                }}
                placeholder="২০"
                className="w-14 border-b border-dashed border-gray-400 bg-transparent px-1.5 py-0.5 text-center text-xs font-semibold text-gray-900 focus:border-blue-600 focus:outline-none sm:text-sm"
              />
              <span>দিন</span>
            </div>
          </div>

          {/* 10-Column Register Table */}
          <div className="overflow-x-auto">
            <table className="w-full min-w-225 border-collapse border border-gray-800 text-xs">
              <thead>
                <tr className="bg-gray-100 text-center font-bold text-gray-950">
                  <th className="w-10 border border-gray-800 px-1.5 py-2">
                    ক্র.
                  </th>
                  <th className="w-20 border border-gray-800 px-1.5 py-2">
                    ভর্তি নং
                  </th>
                  <th className="w-40 border border-gray-800 px-2 py-2">নাম</th>
                  <th className="w-20 border border-gray-800 px-1.5 py-2">
                    উপস্থিতি
                  </th>
                  <th className="w-28 border border-gray-800 px-1.5 py-2">
                    কায়দা/কুরআন
                  </th>
                  <th className="w-28 border border-gray-800 px-1.5 py-2">
                    সূরা মুখস্থ
                  </th>
                  <th className="w-24 border border-gray-800 px-1.5 py-2">
                    দুআ
                  </th>
                  <th className="w-28 border border-gray-800 px-1.5 py-2">
                    অন্যান্য পড়া
                  </th>
                  <th className="w-24 border border-gray-800 px-1.5 py-2">
                    বই পাঠ
                  </th>
                  <th className="w-28 border border-gray-800 px-1.5 py-2">
                    মন্তব্য
                  </th>
                  <th className="no-print w-10 border border-gray-800 px-1 py-2">
                    বাদ
                  </th>
                </tr>
              </thead>
              <tbody>
                {entries.map((entry, idx) => (
                  <tr key={entry.id || entry.member_id || `row-${idx}`}>
                    <td className="border border-gray-800 px-1.5 py-1.5 text-center font-semibold text-gray-800">
                      {toBanglaDigits(idx + 1)}
                    </td>
                    <td className="border border-gray-800 p-0.5">
                      <input
                        type="text"
                        value={entry.admission_no}
                        onChange={(e) =>
                          handleCellChange(idx, "admission_no", e.target.value)
                        }
                        placeholder="নং"
                        className="w-full rounded px-1.5 py-1 text-center text-xs text-gray-900 focus:bg-blue-50/50 focus:outline-none"
                      />
                    </td>
                    <td className="border border-gray-800 p-0.5">
                      <input
                        type="text"
                        value={entry.student_name}
                        onChange={(e) =>
                          handleCellChange(idx, "student_name", e.target.value)
                        }
                        placeholder="শিক্ষার্থীর নাম"
                        className="w-full rounded px-1.5 py-1 text-xs font-medium text-gray-900 focus:bg-blue-50/50 focus:outline-none"
                      />
                    </td>
                    <td className="border border-gray-800 p-0.5">
                      <input
                        type="text"
                        value={entry.attendance}
                        onChange={(e) =>
                          handleCellChange(idx, "attendance", e.target.value)
                        }
                        placeholder="যেমন: ১০ দিন"
                        className="w-full rounded px-1.5 py-1 text-center text-xs text-gray-900 focus:bg-blue-50/50 focus:outline-none"
                      />
                    </td>
                    <td className="border border-gray-800 p-0.5">
                      <input
                        type="text"
                        value={entry.qaida_quran}
                        onChange={(e) =>
                          handleCellChange(idx, "qaida_quran", e.target.value)
                        }
                        placeholder="অ — হ"
                        className="w-full rounded px-1.5 py-1 text-center text-xs text-gray-900 focus:bg-blue-50/50 focus:outline-none"
                      />
                    </td>
                    <td className="border border-gray-800 p-0.5">
                      <input
                        type="text"
                        value={entry.surah_memorized}
                        onChange={(e) =>
                          handleCellChange(
                            idx,
                            "surah_memorized",
                            e.target.value
                          )
                        }
                        placeholder="সূরা"
                        className="w-full rounded px-1.5 py-1 text-xs text-gray-900 focus:bg-blue-50/50 focus:outline-none"
                      />
                    </td>
                    <td className="border border-gray-800 p-0.5">
                      <input
                        type="text"
                        value={entry.dua}
                        onChange={(e) =>
                          handleCellChange(idx, "dua", e.target.value)
                        }
                        placeholder="দুআ"
                        className="w-full rounded px-1.5 py-1 text-xs text-gray-900 focus:bg-blue-50/50 focus:outline-none"
                      />
                    </td>
                    <td className="border border-gray-800 p-0.5">
                      <input
                        type="text"
                        value={entry.other_lessons}
                        onChange={(e) =>
                          handleCellChange(idx, "other_lessons", e.target.value)
                        }
                        placeholder="অন্যান্য"
                        className="w-full rounded px-1.5 py-1 text-xs text-gray-900 focus:bg-blue-50/50 focus:outline-none"
                      />
                    </td>
                    <td className="border border-gray-800 p-0.5">
                      <input
                        type="text"
                        value={entry.book_reading}
                        onChange={(e) =>
                          handleCellChange(idx, "book_reading", e.target.value)
                        }
                        placeholder="বই পাঠ"
                        className="w-full rounded px-1.5 py-1 text-xs text-gray-900 focus:bg-blue-50/50 focus:outline-none"
                      />
                    </td>
                    <td className="border border-gray-800 p-0.5">
                      <input
                        type="text"
                        value={entry.remarks}
                        onChange={(e) =>
                          handleCellChange(idx, "remarks", e.target.value)
                        }
                        placeholder="মন্তব্য"
                        className="w-full rounded px-1.5 py-1 text-xs text-gray-900 focus:bg-blue-50/50 focus:outline-none"
                      />
                    </td>
                    <td className="no-print border border-gray-800 p-1 text-center">
                      <button
                        type="button"
                        onClick={() => handleRemoveRow(idx)}
                        className="inline-flex cursor-pointer items-center justify-center rounded p-1 text-gray-400 transition-colors hover:bg-red-50 hover:text-red-600"
                        title="সারি মুছুন"
                      >
                        <FaTrash className="h-3 w-3" />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* Sheet Footer (Teacher & Education Dept Supervisor Signatures) */}
          <div className="mt-8 grid grid-cols-1 gap-6 pt-4 text-xs font-semibold text-gray-900 sm:grid-cols-2">
            <div className="space-y-2">
              <div className="flex flex-wrap items-center gap-2">
                <input
                  type="text"
                  value={teacherName}
                  onChange={(e) => {
                    setTeacherName(e.target.value);
                    setIsDirty(true);
                  }}
                  placeholder="উস্তাদের নাম লিখুন"
                  className="w-44 border-b border-dashed border-gray-400 bg-transparent px-1 py-0.5 text-xs font-medium text-gray-900 focus:border-blue-600 focus:outline-none"
                />
                <input
                  type="text"
                  value={reportDate}
                  onChange={(e) => {
                    setReportDate(e.target.value);
                    setIsDirty(true);
                  }}
                  placeholder="তারিখ (যেমন: ৩১/১০/২০২৬)"
                  className="w-40 border-b border-dashed border-gray-400 bg-transparent px-1 py-0.5 text-xs font-medium text-gray-900 focus:border-blue-600 focus:outline-none"
                />
              </div>
              <div className="w-64 border-t border-gray-700 pt-1">
                উস্তাদের নাম স্বাক্ষর ও তারিখ
              </div>
            </div>

            <div className="flex flex-col items-start space-y-2 sm:items-end">
              <input
                type="text"
                value={supervisorName}
                onChange={(e) => {
                  setSupervisorName(e.target.value);
                  setIsDirty(true);
                }}
                placeholder="জিম্মাদারের নাম (ঐচ্ছিক)"
                className="w-52 border-b border-dashed border-gray-400 bg-transparent px-1 py-0.5 text-xs font-medium text-gray-900 focus:border-blue-600 focus:outline-none sm:text-right"
              />
              <div className="w-64 border-t border-gray-700 pt-1 sm:text-right">
                শিক্ষা বিভাগের জিম্মাদারের স্বাক্ষর
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default BranchReportTab;
