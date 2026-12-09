import { useEffect, useMemo, useState } from "react";
import { IoClose } from "react-icons/io5";
import { FaCheck, FaPlus, FaSearch, FaTrash } from "react-icons/fa";
import { ALL_SURAHS, QUICK_PARA30_SURAHS } from "@/constants/surahs";
import {
  BANGLA_MONTHS,
  parseBanglaNumber,
  toBanglaDigits,
} from "@/constants/reportLevels";
import branchLibraryHooks from "@/hooks/useBranchLibrary";
import branchReportHooks from "@/hooks/useBranchReport";
import useDebouncedValue from "@/hooks/common/useDebouncedValue";
import confirm from "@/utils/sweetAlert";
import type { BranchReportLevel } from "@/types";

interface StudentReportModalProps {
  isOpen: boolean;
  onClose: () => void;
  branchId: string;
  student: {
    memberId: string;
    name: string;
    serialNo?: number | null;
  } | null;
  initialYear?: number;
  initialMonth?: number;
}

interface SelectedBookItem {
  id: string | null;
  title: string;
}

const parseSurahList = (raw: string): string[] =>
  raw
    .split(",")
    .map((item) => item.trim())
    .filter(Boolean);

interface BranchLevelSelectorProps {
  label: string;
  placeholder: string;
  levels: BranchReportLevel[];
  isLoading: boolean;
  selectedId: string;
  fallbackText: string;
  isCreating: boolean;
  onSelect: (id: string, name: string) => void;
  onCreate: (
    name: string,
    onCreated: (level: BranchReportLevel) => void
  ) => void;
  onDelete: (level: BranchReportLevel) => void;
}

const BranchLevelSelector = ({
  label,
  placeholder,
  levels,
  isLoading,
  selectedId,
  fallbackText,
  isCreating,
  onSelect,
  onCreate,
  onDelete,
}: BranchLevelSelectorProps) => {
  const [isAdding, setIsAdding] = useState(false);
  const [newName, setNewName] = useState("");

  const selectedLevel = levels.find((lvl) => lvl.id === selectedId) ?? null;

  const handleAdd = () => {
    const trimmed = newName.trim();
    if (!trimmed) return;
    onCreate(trimmed, (created) => {
      onSelect(created.id, created.name);
      setNewName("");
      setIsAdding(false);
    });
  };

  return (
    <div>
      <div className="mb-1 flex items-center justify-between gap-2">
        <label className="block text-xs font-bold text-gray-700">{label}</label>
        <button
          type="button"
          onClick={() => {
            setIsAdding((prev) => !prev);
            setNewName("");
          }}
          className={`inline-flex cursor-pointer items-center gap-1 text-[11px] font-semibold ${
            isAdding
              ? "text-red-600 hover:text-red-700"
              : "text-blue-600 hover:text-blue-700"
          }`}
        >
          {isAdding ? (
            <>
              <IoClose className="h-3.5 w-3.5" />
              <span>বাতিল</span>
            </>
          ) : (
            <>
              <FaPlus className="h-2.5 w-2.5" />
              <span>নতুন লেভেল</span>
            </>
          )}
        </button>
      </div>

      {isAdding ? (
        <div className="flex items-center gap-1.5">
          <input
            type="text"
            value={newName}
            onChange={(e) => setNewName(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter") {
                e.preventDefault();
                handleAdd();
              }
            }}
            placeholder={placeholder}
            className="min-w-0 flex-1 rounded-xl border border-blue-300 px-3 py-2 text-xs text-gray-900 focus:border-blue-500 focus:outline-none"
          />
          <button
            type="button"
            onClick={handleAdd}
            disabled={isCreating || !newName.trim()}
            className="shrink-0 cursor-pointer rounded-xl bg-blue-600 px-3 py-2 text-xs font-semibold text-white hover:bg-blue-700 disabled:opacity-50"
          >
            {isCreating ? "..." : "যোগ"}
          </button>
        </div>
      ) : (
        <div className="flex items-center gap-1.5">
          <select
            value={selectedId}
            onChange={(e) => {
              const id = e.target.value;
              const found = levels.find((lvl) => lvl.id === id);
              onSelect(id, found?.name ?? "");
            }}
            disabled={isLoading}
            className="min-w-0 flex-1 rounded-xl border border-gray-300 bg-white px-3 py-2 text-xs text-gray-800 focus:border-blue-500 focus:outline-none disabled:bg-gray-50"
          >
            <option value="">
              {isLoading
                ? "লোড হচ্ছে..."
                : levels.length === 0
                  ? "কোনো লেভেল নেই — নতুন যোগ করুন"
                  : "নির্বাচন করুন"}
            </option>
            {!selectedId && fallbackText && (
              <option value="" disabled>
                {fallbackText}
              </option>
            )}
            {levels.map((lvl) => (
              <option key={lvl.id} value={lvl.id}>
                {lvl.name}
              </option>
            ))}
          </select>

          {selectedLevel && (
            <button
              type="button"
              onClick={() => onDelete(selectedLevel)}
              title="নির্বাচিত লেভেল ডিলিট করুন"
              className="shrink-0 cursor-pointer rounded-xl border border-red-200 bg-white p-2 text-red-500 transition-colors hover:bg-red-50 hover:text-red-600"
            >
              <FaTrash className="h-3 w-3" />
            </button>
          )}
        </div>
      )}
    </div>
  );
};

const StudentReportModal = ({
  isOpen,
  onClose,
  branchId,
  student,
  initialYear,
  initialMonth,
}: StudentReportModalProps) => {
  const currentYear = new Date().getFullYear();
  const currentMonth = new Date().getMonth() + 1;

  const [year, setYear] = useState<number>(initialYear ?? currentYear);
  const [month, setMonth] = useState<number>(initialMonth ?? currentMonth);
  const [attendance, setAttendance] = useState<string>("");
  const [selectedSurahs, setSelectedSurahs] = useState<string[]>([]);
  const [surahSearch, setSurahSearch] = useState<string>("");
  const [isSurahDropdownOpen, setIsSurahDropdownOpen] =
    useState<boolean>(false);
  const [qaidaQuranLevelId, setQaidaQuranLevelId] = useState<string>("");
  const [qaidaQuran, setQaidaQuran] = useState<string>("");
  const [duaLevelId, setDuaLevelId] = useState<string>("");
  const [dua, setDua] = useState<string>("");
  const [selectedBooks, setSelectedBooks] = useState<SelectedBookItem[]>([]);
  const [bookSearch, setBookSearch] = useState<string>("");
  const [isBookDropdownOpen, setIsBookDropdownOpen] = useState<boolean>(false);
  const [remarks, setRemarks] = useState<string>("");

  const years = useMemo(
    () => Array.from({ length: 6 }, (_, idx) => currentYear + 1 - idx),
    [currentYear]
  );

  // Sync initial period when modal opens
  useEffect(() => {
    if (isOpen) {
      setYear(initialYear ?? currentYear);
      setMonth(initialMonth ?? currentMonth);
      setSurahSearch("");
      setIsSurahDropdownOpen(false);
      setBookSearch("");
      setIsBookDropdownOpen(false);
    }
  }, [isOpen, initialYear, initialMonth, currentYear, currentMonth]);

  // Fetch this student's saved report history to pre-fill if selected (year, month) already exists
  const { data: studentHistoryData, isFetching: isFetchingMonth } =
    branchReportHooks.useStudentReportHistory(
      isOpen ? branchId : "",
      isOpen && student?.memberId ? student.memberId : ""
    );

  const debouncedBookSearch = useDebouncedValue(bookSearch, 300);

  // Fetch branch-wise Kaida/Quran levels & Dua levels
  const { data: qaidaLevelsData, isLoading: isQaidaLevelsLoading } =
    branchReportHooks.useQaidaQuranLevels(branchId, isOpen);
  const { data: duaLevelsData, isLoading: isDuaLevelsLoading } =
    branchReportHooks.useDuaLevels(branchId, isOpen);

  const { mutate: createQaidaLevel, isPending: isCreatingQaidaLevel } =
    branchReportHooks.useCreateQaidaQuranLevel(branchId);
  const { mutate: deleteQaidaLevel } =
    branchReportHooks.useDeleteQaidaQuranLevel(branchId);

  const { mutate: createDuaLevel, isPending: isCreatingDuaLevel } =
    branchReportHooks.useCreateDuaLevel(branchId);
  const { mutate: deleteDuaLevel } =
    branchReportHooks.useDeleteDuaLevel(branchId);

  const qaidaLevels = useMemo(
    () => qaidaLevelsData?.data?.levels ?? [],
    [qaidaLevelsData]
  );
  const duaLevels = useMemo(
    () => duaLevelsData?.data?.levels ?? [],
    [duaLevelsData]
  );

  // Fetch branch library books (paginated + searchable) for "বই পাঠ" dropdown
  const {
    data: booksData,
    isLoading: isBooksLoading,
    fetchNextPage: fetchMoreBooks,
    hasNextPage: hasMoreBooks,
    isFetchingNextPage: isFetchingMoreBooks,
  } = branchLibraryHooks.useBranchBooks(
    branchId,
    { search: debouncedBookSearch },
    isOpen
  );

  const books = useMemo(
    () => booksData?.pages.flatMap((page) => page.data.books) ?? [],
    [booksData]
  );

  const existingEntry = useMemo(() => {
    const reports = studentHistoryData?.data?.reports ?? [];
    return (
      reports.find((r) => r.report_year === year && r.report_month === month) ??
      null
    );
  }, [studentHistoryData, year, month]);

  useEffect(() => {
    if (!isOpen) return;
    if (existingEntry) {
      const cleanedAttendance = (existingEntry.attendance || "").replace(
        /[^0-9০-৯]/g,
        ""
      );
      setAttendance(
        cleanedAttendance
          ? String(parseBanglaNumber(cleanedAttendance, 31))
          : ""
      );
      setSelectedSurahs(parseSurahList(existingEntry.surah_memorized || ""));
      const qaidaText =
        existingEntry.qaida_quran_level?.name ||
        existingEntry.qaida_quran ||
        "";
      const matchedQaidaId =
        existingEntry.qaida_quran_level_id ||
        qaidaLevels.find((l) => l.name === qaidaText)?.id ||
        "";
      setQaidaQuranLevelId(matchedQaidaId);
      setQaidaQuran(qaidaText);

      const duaText = existingEntry.dua_level?.name || existingEntry.dua || "";
      const matchedDuaId =
        existingEntry.dua_level_id ||
        duaLevels.find((l) => l.name === duaText)?.id ||
        "";
      setDuaLevelId(matchedDuaId);
      setDua(duaText);
      if (existingEntry.books && existingEntry.books.length > 0) {
        setSelectedBooks(
          existingEntry.books.map((b) => ({ id: b.id, title: b.title }))
        );
      } else if (existingEntry.book?.id) {
        setSelectedBooks([
          { id: existingEntry.book.id, title: existingEntry.book.title },
        ]);
      } else if (existingEntry.book_reading) {
        setSelectedBooks(
          existingEntry.book_reading
            .split(",")
            .map((t) => t.trim())
            .filter(Boolean)
            .map((t) => ({ id: null, title: t }))
        );
      } else {
        setSelectedBooks([]);
      }
      setRemarks(existingEntry.remarks || "");
    } else {
      setAttendance("");
      setSelectedSurahs([]);
      setQaidaQuranLevelId("");
      setQaidaQuran("");
      setDuaLevelId("");
      setDua("");
      setSelectedBooks([]);
      setRemarks("");
    }
  }, [
    isOpen,
    existingEntry,
    year,
    month,
    student?.memberId,
    qaidaLevels,
    duaLevels,
  ]);

  const { mutate: upsertReport, isPending: isSaving } =
    branchReportHooks.useUpsertStudentMonthlyReport(branchId);

  const filteredSurahs = useMemo(() => {
    const q = surahSearch.trim().toLowerCase();
    if (!q) return ALL_SURAHS;
    return ALL_SURAHS.filter(
      (s) =>
        s.banglaName.toLowerCase().includes(q) ||
        s.englishName.toLowerCase().includes(q) ||
        String(s.number).includes(q) ||
        toBanglaDigits(s.number).includes(q)
    );
  }, [surahSearch]);

  if (!isOpen || !student) return null;

  const toggleSurah = (banglaName: string) => {
    setSelectedSurahs((prev) =>
      prev.includes(banglaName)
        ? prev.filter((name) => name !== banglaName)
        : [...prev, banglaName]
    );
  };

  const toggleBook = (book: { id: string; title: string }) => {
    setSelectedBooks((prev) => {
      const exists = prev.some((item) => item.id === book.id);
      if (exists) {
        return prev.filter((item) => item.id !== book.id);
      }
      return [...prev, { id: book.id, title: book.title }];
    });
  };

  const removeBook = (bookToRemove: SelectedBookItem) => {
    setSelectedBooks((prev) =>
      prev.filter((item) =>
        bookToRemove.id
          ? item.id !== bookToRemove.id
          : item.title !== bookToRemove.title
      )
    );
  };

  const handleDeleteLevel = async (
    level: BranchReportLevel,
    type: "qaida" | "dua"
  ) => {
    const ok = await confirm({
      title: "লেভেল ডিলিট করবেন?",
      text: `"${level.name}" লেভেলটি এই শাখা থেকে ডিলিট করা হবে।`,
      confirmButtonText: "হ্যাঁ, ডিলিট করুন",
      icon: "warning",
    });
    if (!ok) return;

    if (type === "qaida") {
      deleteQaidaLevel(level.id, {
        onSuccess: () => {
          if (qaidaQuranLevelId === level.id) {
            setQaidaQuranLevelId("");
            setQaidaQuran("");
          }
        },
      });
    } else {
      deleteDuaLevel(level.id, {
        onSuccess: () => {
          if (duaLevelId === level.id) {
            setDuaLevelId("");
            setDua("");
          }
        },
      });
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const bookIds = selectedBooks
      .map((b) => b.id)
      .filter((id): id is string => Boolean(id));

    upsertReport(
      {
        member_id: student.memberId,
        report_year: year,
        report_month: month,
        attendance: attendance.trim(),
        qaida_quran_level_id: qaidaQuranLevelId || null,
        qaida_quran: qaidaQuran.trim(),
        surah_memorized: selectedSurahs.join(", "),
        dua_level_id: duaLevelId || null,
        dua: dua.trim(),
        book_id: bookIds[0] || null,
        book_ids: bookIds,
        book_reading: selectedBooks.map((b) => b.title).join(", "),
        remarks: remarks.trim(),
      },
      {
        onSuccess: () => {
          onClose();
        },
      }
    );
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-3 backdrop-blur-xs sm:p-4"
      onClick={onClose}
    >
      <div
        className="flex max-h-[92vh] w-full max-w-2xl flex-col overflow-hidden rounded-2xl border border-gray-200 bg-white shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-center justify-between border-b border-gray-100 px-4 py-3 sm:px-5 sm:py-4">
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-2">
              <h2 className="text-base font-bold text-gray-900 sm:text-lg">
                শিক্ষার্থীর মাসিক রিপোর্ট
              </h2>
              {existingEntry ? (
                <span className="rounded-full bg-emerald-50 px-2.5 py-0.5 text-[11px] font-semibold text-emerald-700">
                  বিদ্যমান রিপোর্ট এডিট
                </span>
              ) : (
                <span className="rounded-full bg-blue-50 px-2.5 py-0.5 text-[11px] font-semibold text-blue-700">
                  নতুন রিপোর্ট
                </span>
              )}
            </div>
            <p className="mt-0.5 truncate text-xs font-medium text-gray-500">
              {student.serialNo != null
                ? `#${toBanglaDigits(student.serialNo)} • `
                : ""}
              {student.name}
            </p>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="rounded-lg p-1.5 text-gray-400 transition-colors hover:bg-gray-100 hover:text-gray-600"
            aria-label="Close modal"
          >
            <IoClose className="h-5 w-5" />
          </button>
        </div>

        {/* Form */}
        <form
          onSubmit={handleSubmit}
          className="flex-1 space-y-4 overflow-y-auto px-4 py-3.5 sm:px-5 sm:py-4"
        >
          {/* Month & Year */}
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="mb-1 block text-xs font-bold text-gray-700">
                মাস
              </label>
              <select
                value={month}
                onChange={(e) => setMonth(Number(e.target.value))}
                className="w-full rounded-xl border border-gray-300 bg-white px-3 py-2 text-xs font-medium text-gray-800 focus:border-blue-500 focus:outline-none sm:text-sm"
              >
                {BANGLA_MONTHS.map((label, idx) => (
                  <option key={label} value={idx + 1}>
                    {label}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="mb-1 block text-xs font-bold text-gray-700">
                বছর
              </label>
              <select
                value={year}
                onChange={(e) => setYear(Number(e.target.value))}
                className="w-full rounded-xl border border-gray-300 bg-white px-3 py-2 text-xs font-medium text-gray-800 focus:border-blue-500 focus:outline-none sm:text-sm"
              >
                {years.map((y) => (
                  <option key={y} value={y}>
                    {toBanglaDigits(y)}
                  </option>
                ))}
              </select>
            </div>
            {isFetchingMonth && (
              <p className="col-span-2 text-[11px] font-medium text-blue-600">
                এই মাসের রিপোর্ট তথ্য যাচাই হচ্ছে...
              </p>
            )}
          </div>

          {/* Attendance (Numeric Only, 0-31) */}
          <div>
            <label className="mb-1 block text-xs font-bold text-gray-700">
              উপস্থিতি (দিন)
            </label>
            <div className="relative flex items-center">
              <input
                type="text"
                inputMode="numeric"
                value={attendance ? toBanglaDigits(attendance) : ""}
                onChange={(e) => {
                  const digitsOnly = e.target.value.replace(/[^0-9০-৯]/g, "");
                  if (!digitsOnly) {
                    setAttendance("");
                    return;
                  }
                  setAttendance(String(parseBanglaNumber(digitsOnly, 31)));
                }}
                placeholder="যেমন: ১৮"
                className="w-full rounded-xl border border-gray-300 py-2 pr-12 pl-3.5 text-sm text-gray-900 focus:border-blue-500 focus:ring-2 focus:ring-blue-500/15 focus:outline-none"
              />
              <span className="pointer-events-none absolute right-3.5 text-xs font-semibold text-gray-500">
                দিন
              </span>
            </div>
          </div>

          {/* Memorized Surahs (30th Para Quick Select + Searchable 114 Surahs) */}
          <div className="space-y-2.5 rounded-xl border border-gray-200 p-3.5">
            <div className="flex items-center justify-between gap-2">
              <label className="text-xs font-bold text-gray-800">
                সূরা মুখস্থ
              </label>
              <span className="text-[11px] font-semibold text-blue-600">
                নির্বাচিত: {toBanglaDigits(selectedSurahs.length)} টি
              </span>
            </div>

            {/* Selected Surahs Tags */}
            {selectedSurahs.length > 0 && (
              <div className="flex flex-wrap gap-1.5">
                {selectedSurahs.map((name) => (
                  <button
                    key={name}
                    type="button"
                    onClick={() => toggleSurah(name)}
                    className="inline-flex cursor-pointer items-center gap-1 rounded-full border border-blue-200 bg-blue-50 px-2.5 py-0.5 text-xs font-semibold text-blue-700 hover:bg-blue-100"
                    title="ক্লিক করে বাদ দিন"
                  >
                    <span>{name}</span>
                    <span className="text-blue-500">×</span>
                  </button>
                ))}
              </div>
            )}

            {/* Quick Select: 30th Para Ending Surahs */}
            <div>
              <p className="mb-1.5 text-[11px] font-semibold text-gray-500">
                দ্রুত নির্বাচন (ফাতিহা ও ৩০তম পারার শেষের সূরাসমূহ):
              </p>
              <div className="flex max-h-28 flex-wrap gap-1.5 overflow-y-auto pr-1">
                {QUICK_PARA30_SURAHS.map((surah) => {
                  const isSelected = selectedSurahs.includes(surah.banglaName);
                  return (
                    <button
                      key={surah.number}
                      type="button"
                      onClick={() => toggleSurah(surah.banglaName)}
                      className={`inline-flex cursor-pointer items-center gap-1 rounded-lg border px-2 py-1 text-[11px] font-semibold transition-colors ${
                        isSelected
                          ? "border-emerald-300 bg-emerald-50 text-emerald-800"
                          : "border-gray-200 bg-gray-50 text-gray-700 hover:border-blue-200 hover:bg-blue-50/60"
                      }`}
                    >
                      {isSelected && <FaCheck className="h-2.5 w-2.5" />}
                      <span>
                        {toBanglaDigits(surah.number)}. {surah.banglaName}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Searchable All 114 Surahs Dropdown */}
            <div className="relative">
              <div className="relative flex items-center">
                <FaSearch className="pointer-events-none absolute left-3 h-3.5 w-3.5 text-gray-400" />
                <input
                  type="text"
                  value={surahSearch}
                  onFocus={() => setIsSurahDropdownOpen(true)}
                  onChange={(e) => {
                    setSurahSearch(e.target.value);
                    setIsSurahDropdownOpen(true);
                  }}
                  placeholder="সব ১১৪টি সূরা থেকে খুঁজুন (যেমন: মুলক, ইয়াসীন, 67)..."
                  className="w-full rounded-lg border border-gray-300 bg-white py-2 pr-16 pl-9 text-xs text-gray-800 focus:border-blue-500 focus:outline-none"
                />
                <button
                  type="button"
                  onClick={() => setIsSurahDropdownOpen((prev) => !prev)}
                  className="absolute right-2 cursor-pointer rounded px-2 py-0.5 text-[11px] font-semibold text-blue-600 hover:bg-blue-50"
                >
                  {isSurahDropdownOpen ? "বন্ধ" : "তালিকা"}
                </button>
              </div>

              {isSurahDropdownOpen && (
                <div className="mt-1.5 max-h-44 overflow-y-auto rounded-lg border border-gray-200 bg-white shadow-md">
                  {filteredSurahs.length === 0 ? (
                    <p className="py-3 text-center text-xs text-gray-400">
                      কোনো সূরা পাওয়া যায়নি
                    </p>
                  ) : (
                    filteredSurahs.map((surah) => {
                      const isSelected = selectedSurahs.includes(
                        surah.banglaName
                      );
                      return (
                        <button
                          key={surah.number}
                          type="button"
                          onClick={() => toggleSurah(surah.banglaName)}
                          className={`flex w-full cursor-pointer items-center justify-between border-b border-gray-50 px-3 py-2 text-left text-xs transition-colors last:border-b-0 ${
                            isSelected
                              ? "bg-emerald-50/70 font-bold text-emerald-800"
                              : "text-gray-700 hover:bg-gray-50"
                          }`}
                        >
                          <span>
                            {toBanglaDigits(surah.number)}. {surah.banglaName}{" "}
                            <span className="text-[11px] font-normal text-gray-400">
                              ({surah.englishName})
                            </span>
                          </span>
                          {isSelected && (
                            <FaCheck className="h-3 w-3 text-emerald-600" />
                          )}
                        </button>
                      );
                    })
                  )}
                </div>
              )}
            </div>
          </div>

          {/* Branch-wise Kaida/Quran & Dua Level Selectors */}
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <BranchLevelSelector
              label="কায়দা / কুরআন"
              placeholder="নতুন কায়দা/কুরআন লেভেল..."
              levels={qaidaLevels}
              isLoading={isQaidaLevelsLoading}
              selectedId={qaidaQuranLevelId}
              fallbackText={qaidaQuran}
              isCreating={isCreatingQaidaLevel}
              onSelect={(id, name) => {
                setQaidaQuranLevelId(id);
                setQaidaQuran(name);
              }}
              onCreate={(name, onCreated) => {
                createQaidaLevel(name, {
                  onSuccess: (res) => {
                    if (res.data?.level) {
                      onCreated(res.data.level);
                    }
                  },
                });
              }}
              onDelete={(level) => handleDeleteLevel(level, "qaida")}
            />

            <BranchLevelSelector
              label="দুআ"
              placeholder="নতুন দুআ লেভেল..."
              levels={duaLevels}
              isLoading={isDuaLevelsLoading}
              selectedId={duaLevelId}
              fallbackText={dua}
              isCreating={isCreatingDuaLevel}
              onSelect={(id, name) => {
                setDuaLevelId(id);
                setDua(name);
              }}
              onCreate={(name, onCreated) => {
                createDuaLevel(name, {
                  onSuccess: (res) => {
                    if (res.data?.level) {
                      onCreated(res.data.level);
                    }
                  },
                });
              }}
              onDelete={(level) => handleDeleteLevel(level, "dua")}
            />
          </div>

          {/* Book Reading (Multi-Select Searchable & Paginated Dropdown from Library DB) */}
          <div className="space-y-2 rounded-xl border border-gray-200 p-3.5">
            <div className="flex items-center justify-between gap-2">
              <label className="flex items-center gap-1.5 text-xs font-bold text-gray-700">
                <span>বই পাঠ (লাইব্রেরি থেকে)</span>
              </label>
              <span className="text-[11px] font-semibold text-blue-600">
                নির্বাচিত: {toBanglaDigits(selectedBooks.length)} টি
              </span>
            </div>

            {selectedBooks.length > 0 && (
              <div className="flex flex-wrap gap-1.5">
                {selectedBooks.map((item) => (
                  <button
                    key={item.id || item.title}
                    type="button"
                    onClick={() => removeBook(item)}
                    className="inline-flex cursor-pointer items-center gap-1 rounded-full border border-blue-200 bg-blue-50 px-2.5 py-0.5 text-xs font-semibold text-blue-700 hover:bg-blue-100"
                    title="ক্লিক করে বাদ দিন"
                  >
                    <span>{item.title}</span>
                    <span className="text-blue-500">×</span>
                  </button>
                ))}
              </div>
            )}

            <div className="relative">
              <div className="relative flex items-center">
                <FaSearch className="pointer-events-none absolute left-3 h-3.5 w-3.5 text-gray-400" />
                <input
                  type="text"
                  value={bookSearch}
                  onFocus={() => setIsBookDropdownOpen(true)}
                  onChange={(e) => {
                    setBookSearch(e.target.value);
                    setIsBookDropdownOpen(true);
                  }}
                  placeholder="বইয়ের নাম বা লেখক দিয়ে খুঁজুন..."
                  className="w-full rounded-lg border border-gray-300 bg-white py-2 pr-16 pl-9 text-xs text-gray-800 focus:border-blue-500 focus:outline-none"
                />
                <button
                  type="button"
                  onClick={() => setIsBookDropdownOpen((prev) => !prev)}
                  className="absolute right-2 cursor-pointer rounded px-2 py-0.5 text-[11px] font-semibold text-blue-600 hover:bg-blue-50"
                >
                  {isBookDropdownOpen ? "বন্ধ" : "তালিকা"}
                </button>
              </div>

              {isBookDropdownOpen && (
                <div className="mt-1.5 max-h-44 overflow-y-auto rounded-lg border border-gray-200 bg-white shadow-md">
                  {isBooksLoading ? (
                    <p className="py-3 text-center text-xs text-gray-400">
                      বইয়ের তালিকা লোড হচ্ছে...
                    </p>
                  ) : books.length === 0 ? (
                    <p className="py-3 text-center text-xs text-gray-400">
                      {bookSearch.trim()
                        ? "খোঁজার সাথে মিলিয়ে কোনো বই পাওয়া যায়নি"
                        : "লাইব্রেরিতে এখনো কোনো বই যোগ করা হয়নি"}
                    </p>
                  ) : (
                    <>
                      {books.map((book) => {
                        const isSelected = selectedBooks.some(
                          (item) => item.id === book.id
                        );
                        return (
                          <button
                            key={book.id}
                            type="button"
                            onClick={() => toggleBook(book)}
                            className={`flex w-full cursor-pointer items-center justify-between border-b border-gray-50 px-3 py-2 text-left text-xs transition-colors last:border-b-0 ${
                              isSelected
                                ? "bg-emerald-50/70 font-bold text-emerald-800"
                                : "text-gray-700 hover:bg-gray-50"
                            }`}
                          >
                            <span className="truncate">
                              {book.title}
                              {book.author && (
                                <span className="text-[11px] font-normal text-gray-400">
                                  {" "}
                                  — {book.author}
                                </span>
                              )}
                            </span>
                            {isSelected && (
                              <FaCheck className="h-3 w-3 shrink-0 text-emerald-600" />
                            )}
                          </button>
                        );
                      })}

                      {hasMoreBooks && (
                        <button
                          type="button"
                          onClick={() => fetchMoreBooks()}
                          disabled={isFetchingMoreBooks}
                          className="w-full cursor-pointer border-t border-gray-100 bg-gray-50 py-2 text-center text-[11px] font-semibold text-blue-600 hover:bg-blue-50 disabled:opacity-50"
                        >
                          {isFetchingMoreBooks
                            ? "লোড হচ্ছে..."
                            : "আরও বই লোড করুন"}
                        </button>
                      )}
                    </>
                  )}
                </div>
              )}
            </div>
          </div>

          {/* Remarks */}
          <div>
            <label className="mb-1 block text-xs font-bold text-gray-700">
              মন্তব্য
            </label>
            <textarea
              rows={2}
              value={remarks}
              onChange={(e) => setRemarks(e.target.value)}
              placeholder="শিক্ষার্থীর পড়াশোনা ও আচরণ সম্পর্কে মন্তব্য লিখুন..."
              className="w-full rounded-xl border border-gray-300 px-3.5 py-2 text-xs text-gray-900 focus:border-blue-500 focus:ring-2 focus:ring-blue-500/15 focus:outline-none sm:text-sm"
            />
          </div>

          {/* Footer Buttons */}
          <div className="flex items-center justify-end gap-2.5 border-t border-gray-100 pt-3">
            <button
              type="button"
              onClick={onClose}
              className="cursor-pointer rounded-xl border border-gray-200 bg-white px-4 py-2 text-xs font-semibold text-gray-700 hover:bg-gray-50"
            >
              বাতিল
            </button>
            <button
              type="submit"
              disabled={isSaving}
              className="cursor-pointer rounded-xl bg-blue-600 px-5 py-2 text-xs font-semibold text-white shadow-xs transition-colors hover:bg-blue-700 disabled:opacity-50"
            >
              {isSaving ? "সংরক্ষণ হচ্ছে..." : "রিপোর্ট সংরক্ষণ করুন"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default StudentReportModal;
