import { useMemo, useState } from "react";
import {
  FaEdit,
  FaHandHoldingHeart,
  FaPlus,
  FaSearch,
  FaTrash,
  FaWallet,
} from "react-icons/fa";
import { IoClose } from "react-icons/io5";
import branchLibraryHooks from "@/hooks/useBranchLibrary";
import useDebouncedValue from "@/hooks/common/useDebouncedValue";
import LoadMoreButton from "@/app/shared/Button/LoadMoreButton";
import { toBanglaDigits } from "@/constants/reportLevels";
import confirm from "@/utils/sweetAlert";
import type {
  BranchLibraryFinance,
  LibraryFinanceCategory,
  LibraryManualFinanceCategory,
} from "@/types";

interface LibraryFinanceViewProps {
  branchId: string;
}

const CATEGORY_LABELS: Record<LibraryFinanceCategory, string> = {
  FINE_INCOME: "জরিমানা আদায়",
  FINE_REFUND: "জরিমানা রিফান্ড",
  DONATION: "ডোনেশন",
  BOOK_PURCHASE: "বই ক্রয়",
  OTHER_INCOME: "অন্যান্য আয়",
  OTHER_EXPENSE: "অন্যান্য খরচ",
};

const MANUAL_CATEGORY_OPTIONS: ReadonlyArray<{
  value: LibraryManualFinanceCategory;
  label: string;
}> = [
  { value: "DONATION", label: "ডোনেশন (আয়)" },
  { value: "OTHER_INCOME", label: "অন্যান্য আয় (আয়)" },
  { value: "BOOK_PURCHASE", label: "বই ক্রয় (ব্যয়)" },
  { value: "OTHER_EXPENSE", label: "অন্যান্য খরচ (ব্যয়)" },
];

const TYPE_FILTER_OPTIONS: ReadonlyArray<{ value: string; label: string }> = [
  { value: "ALL", label: "সব" },
  { value: "INCOME", label: "আয়" },
  { value: "EXPENSE", label: "ব্যয়" },
];

const formatDateBn = (iso?: string | null): string => {
  if (!iso) return "-";
  const date = new Date(iso.includes("T") ? iso : `${iso}T00:00:00`);
  if (Number.isNaN(date.getTime())) return iso;
  const formatted = date.toLocaleDateString("bn-BD", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
  return toBanglaDigits(formatted);
};

const toLocalIsoDate = (date: Date): string => {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, "0");
  const d = String(date.getDate()).padStart(2, "0");
  return `${y}-${m}-${d}`;
};

const LibraryFinanceView = ({ branchId }: LibraryFinanceViewProps) => {
  const [typeFilter, setTypeFilter] = useState<string>("ALL");
  const [categoryFilter, setCategoryFilter] = useState<string>("ALL");
  const [search, setSearch] = useState("");

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingEntry, setEditingEntry] = useState<BranchLibraryFinance | null>(
    null
  );

  const [category, setCategory] =
    useState<LibraryManualFinanceCategory>("DONATION");
  const [amount, setAmount] = useState("");
  const [transactionDate, setTransactionDate] = useState(
    toLocalIsoDate(new Date())
  );
  const [personName, setPersonName] = useState("");
  const [personPhone, setPersonPhone] = useState("");
  const [note, setNote] = useState("");

  const debouncedSearch = useDebouncedValue(search, 300);

  const {
    data: financesData,
    isLoading,
    isError,
    fetchNextPage,
    hasNextPage,
    isFetchingNextPage,
  } = branchLibraryHooks.useBranchLibraryFinances(branchId, {
    type: typeFilter,
    category: categoryFilter,
    search: debouncedSearch,
  });

  const { mutate: createFinance, isPending: isCreating } =
    branchLibraryHooks.useCreateLibraryFinance(branchId);
  const { mutate: updateFinance, isPending: isUpdating } =
    branchLibraryHooks.useUpdateLibraryFinance(branchId);
  const { mutate: deleteFinance } =
    branchLibraryHooks.useDeleteLibraryFinance(branchId);

  const finances = useMemo(
    () => financesData?.pages.flatMap((page) => page.data.finances) ?? [],
    [financesData]
  );
  const summary = financesData?.pages[0]?.data?.summary;

  const openAddModal = () => {
    setEditingEntry(null);
    setCategory("DONATION");
    setAmount("");
    setTransactionDate(toLocalIsoDate(new Date()));
    setPersonName("");
    setPersonPhone("");
    setNote("");
    setIsModalOpen(true);
  };

  const openEditModal = (entry: BranchLibraryFinance) => {
    const manualCat = MANUAL_CATEGORY_OPTIONS.some(
      (opt) => opt.value === entry.category
    )
      ? (entry.category as LibraryManualFinanceCategory)
      : "DONATION";
    setEditingEntry(entry);
    setCategory(manualCat);
    setAmount(String(entry.amount ?? ""));
    setTransactionDate(entry.transaction_date || toLocalIsoDate(new Date()));
    setPersonName(entry.person_name || "");
    setPersonPhone(entry.person_phone || "");
    setNote(entry.note || "");
    setIsModalOpen(true);
  };

  const closeModal = () => {
    setIsModalOpen(false);
    setEditingEntry(null);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const parsedAmount = Number(amount);
    if (!parsedAmount || parsedAmount <= 0) return;

    const payload = {
      category,
      amount: parsedAmount,
      transaction_date: transactionDate || toLocalIsoDate(new Date()),
      person_name: personName.trim(),
      person_phone: personPhone.trim(),
      note: note.trim(),
    };

    if (editingEntry) {
      updateFinance(
        { financeId: editingEntry.id, data: payload },
        { onSuccess: closeModal }
      );
    } else {
      createFinance(payload, { onSuccess: closeModal });
    }
  };

  const handleDelete = async (entry: BranchLibraryFinance) => {
    const ok = await confirm({
      title: "হিসাব ডিলিট করবেন?",
      text: `${CATEGORY_LABELS[entry.category]} (${toBanglaDigits(entry.amount)}) এন্ট্রিটি ডিলিট করা হবে।`,
      confirmButtonText: "হ্যাঁ, ডিলিট করুন",
      icon: "warning",
    });

    if (ok) {
      deleteFinance(entry.id);
    }
  };

  return (
    <div className="space-y-4">
      {/* Finance Summary Cards */}
      {summary && (
        <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-3 lg:grid-cols-5">
          <div className="rounded-2xl border border-emerald-200 bg-emerald-50/50 p-3.5">
            <p className="text-[11px] font-bold text-emerald-700">মোট আয়</p>
            <p className="mt-1 text-base font-bold text-emerald-900">
              {toBanglaDigits(summary.totalIncome)}
            </p>
          </div>
          <div className="rounded-2xl border border-red-200 bg-red-50/50 p-3.5">
            <p className="text-[11px] font-bold text-red-700">মোট ব্যয়</p>
            <p className="mt-1 text-base font-bold text-red-900">
              {toBanglaDigits(summary.totalExpense)}
            </p>
          </div>
          <div className="rounded-2xl border border-blue-200 bg-blue-50/60 p-3.5">
            <p className="text-[11px] font-bold text-blue-700">
              বর্তমান ব্যালেন্স
            </p>
            <p className="mt-1 text-base font-bold text-blue-900">
              {toBanglaDigits(summary.balance)}
            </p>
          </div>
          <div className="rounded-2xl border border-indigo-200 bg-indigo-50/50 p-3.5">
            <p className="text-[11px] font-bold text-indigo-700">ডোনেশন</p>
            <p className="mt-1 text-base font-bold text-indigo-900">
              {toBanglaDigits(summary.totalDonations)}
            </p>
          </div>
          <div className="col-span-2 rounded-2xl border border-amber-200 bg-amber-50/50 p-3.5 sm:col-span-1">
            <p className="text-[11px] font-bold text-amber-800">নিট জরিমানা</p>
            <p className="mt-1 text-base font-bold text-amber-950">
              {toBanglaDigits(summary.netFines)}
            </p>
          </div>
        </div>
      )}

      {/* Search, Filters & Add Button */}
      <div className="rounded-2xl border border-gray-200 bg-white p-4 shadow-2xs">
        <div className="flex flex-col gap-2.5 sm:flex-row sm:items-center">
          <div className="relative flex-1">
            <FaSearch className="pointer-events-none absolute top-1/2 left-3.5 h-3.5 w-3.5 -translate-y-1/2 text-gray-400" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="নাম, মোবাইল নম্বর বা নোট দিয়ে খুঁজুন..."
              className="w-full rounded-xl border border-gray-300 bg-white py-2 pr-14 pl-9 text-xs text-gray-800 focus:border-blue-500 focus:outline-none sm:text-sm"
            />
            {search && (
              <button
                type="button"
                onClick={() => setSearch("")}
                className="absolute top-1/2 right-3 -translate-y-1/2 cursor-pointer text-xs font-semibold text-gray-400 hover:text-gray-600"
              >
                ক্লিয়ার
              </button>
            )}
          </div>

          <select
            value={categoryFilter}
            onChange={(e) => setCategoryFilter(e.target.value)}
            className="w-full rounded-xl border border-gray-300 bg-white px-3 py-2 text-xs font-medium text-gray-700 focus:border-blue-500 focus:outline-none sm:w-44 sm:text-sm"
          >
            <option value="ALL">সকল ধরন</option>
            {Object.entries(CATEGORY_LABELS).map(([key, label]) => (
              <option key={key} value={key}>
                {label}
              </option>
            ))}
          </select>

          <button
            type="button"
            onClick={openAddModal}
            className="inline-flex shrink-0 cursor-pointer items-center justify-center gap-1.5 rounded-xl bg-blue-600 px-4 py-2 text-xs font-semibold text-white hover:bg-blue-700"
          >
            <FaPlus className="h-3 w-3" />
            <span>হিসাব যোগ করুন</span>
          </button>
        </div>

        {/* Type Pills */}
        <div className="mt-3 flex flex-wrap gap-1.5">
          {TYPE_FILTER_OPTIONS.map((opt) => (
            <button
              key={opt.value}
              type="button"
              onClick={() => setTypeFilter(opt.value)}
              className={`cursor-pointer rounded-lg border px-3 py-1 text-xs font-semibold transition-colors ${
                typeFilter === opt.value
                  ? "border-blue-300 bg-blue-50 text-blue-700"
                  : "border-gray-200 bg-gray-50 text-gray-600 hover:bg-gray-100"
              }`}
            >
              {opt.label}
            </button>
          ))}
        </div>
      </div>

      {/* Finance Entries List */}
      {isLoading ? (
        <div className="space-y-3">
          {[1, 2, 3].map((i) => (
            <div
              key={i}
              className="h-24 animate-pulse rounded-2xl border border-gray-200 bg-white p-4"
            />
          ))}
        </div>
      ) : isError ? (
        <div className="rounded-2xl border border-red-200 bg-red-50 p-6 text-center text-sm text-red-700">
          লাইব্রেরি ফিন্যান্স লোড করতে সমস্যা হয়েছে।
        </div>
      ) : finances.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-gray-300 bg-white p-10 text-center text-gray-500">
          <FaWallet className="mx-auto mb-2 h-8 w-8 text-gray-300" />
          <p className="text-sm font-semibold text-gray-600">
            লাইব্রেরি ফিন্যান্সে এখনো কোনো হিসাব নেই
          </p>
        </div>
      ) : (
        <div className="space-y-3">
          {finances.map((entry) => {
            const isIncome = entry.type === "INCOME";
            return (
              <div
                key={entry.id}
                className="rounded-2xl border border-gray-200 bg-white p-4 shadow-2xs"
              >
                <div className="flex flex-col gap-2.5 sm:flex-row sm:items-start sm:justify-between">
                  <div className="min-w-0 flex-1 space-y-1">
                    <div className="flex flex-wrap items-center gap-1.5">
                      <span
                        className={`rounded-full border px-2.5 py-0.5 text-[11px] font-bold ${
                          isIncome
                            ? "border-emerald-200 bg-emerald-50 text-emerald-700"
                            : "border-red-200 bg-red-50 text-red-700"
                        }`}
                      >
                        {isIncome ? "আয়" : "ব্যয়"}
                      </span>

                      <span className="rounded-full border border-indigo-200 bg-indigo-50 px-2.5 py-0.5 text-[11px] font-semibold text-indigo-700">
                        {CATEGORY_LABELS[entry.category]}
                      </span>

                      {entry.is_auto && (
                        <span className="rounded-full border border-gray-200 bg-gray-100 px-2 py-0.5 text-[10px] font-semibold text-gray-600">
                          অটো
                        </span>
                      )}
                    </div>

                    <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-gray-600">
                      <span>তারিখ: {formatDateBn(entry.transaction_date)}</span>
                      {entry.person_name && (
                        <span className="font-semibold text-gray-800">
                          {entry.category === "DONATION" ? "দাতা:" : "ব্যক্তি:"}{" "}
                          {entry.person_name}
                          {entry.person_phone ? ` (${entry.person_phone})` : ""}
                        </span>
                      )}
                    </div>

                    {entry.note && (
                      <p className="text-xs text-gray-600">{entry.note}</p>
                    )}
                  </div>

                  <div className="shrink-0 sm:text-right">
                    <p
                      className={`text-base font-bold ${
                        isIncome ? "text-emerald-700" : "text-red-600"
                      }`}
                    >
                      {isIncome ? "+" : "-"}
                      {toBanglaDigits(entry.amount)}
                    </p>
                  </div>
                </div>

                {/* Manual Entries Only: Edit & Delete Footer (Auto entries are protected) */}
                {!entry.is_auto && (
                  <div className="mt-3 flex items-center justify-end gap-2 border-t border-gray-100 pt-2.5">
                    <button
                      type="button"
                      onClick={() => openEditModal(entry)}
                      className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg border border-gray-200 bg-white px-3 py-1.5 text-xs font-semibold text-gray-700 hover:bg-gray-50"
                    >
                      <FaEdit className="h-3 w-3 text-blue-600" />
                      <span>এডিট</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => handleDelete(entry)}
                      className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg border border-red-200 bg-white px-3 py-1.5 text-xs font-semibold text-red-600 hover:bg-red-50"
                    >
                      <FaTrash className="h-3 w-3" />
                      <span>ডিলিট</span>
                    </button>
                  </div>
                )}
              </div>
            );
          })}

          {hasNextPage && (
            <LoadMoreButton
              onClick={() => fetchNextPage()}
              isLoading={isFetchingNextPage}
              label="আরও হিসাব লোড করুন"
              loadingLabel="লোড হচ্ছে..."
            />
          )}
        </div>
      )}

      {/* Add / Edit Library Finance Modal */}
      {isModalOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 backdrop-blur-xs"
          onClick={closeModal}
        >
          <div
            className="w-full max-w-md rounded-2xl border border-gray-200 bg-white shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between border-b border-gray-100 px-5 py-4">
              <div className="flex items-center gap-2">
                <FaHandHoldingHeart className="h-4 w-4 text-blue-600" />
                <h2 className="text-base font-bold text-gray-900">
                  {editingEntry
                    ? "লাইব্রেরি হিসাব এডিট করুন"
                    : "নতুন হিসাব যোগ করুন"}
                </h2>
              </div>
              <button
                type="button"
                onClick={closeModal}
                className="rounded-lg p-1 text-gray-400 hover:bg-gray-100 hover:text-gray-600"
              >
                <IoClose className="h-5 w-5" />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="space-y-3.5 p-5">
              <div>
                <label className="mb-1 block text-xs font-bold text-gray-700">
                  হিসাবের ধরন <span className="text-red-500">*</span>
                </label>
                <select
                  value={category}
                  onChange={(e) =>
                    setCategory(e.target.value as LibraryManualFinanceCategory)
                  }
                  className="w-full rounded-xl border border-gray-300 bg-white px-3.5 py-2 text-sm text-gray-900 focus:border-blue-500 focus:outline-none"
                >
                  {MANUAL_CATEGORY_OPTIONS.map((opt) => (
                    <option key={opt.value} value={opt.value}>
                      {opt.label}
                    </option>
                  ))}
                </select>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="mb-1 block text-xs font-bold text-gray-700">
                    টাকার পরিমাণ <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="number"
                    min={1}
                    step="any"
                    required
                    value={amount}
                    onChange={(e) => setAmount(e.target.value)}
                    placeholder="যেমন: ৫০০"
                    className="w-full rounded-xl border border-gray-300 px-3.5 py-2 text-sm text-gray-900 focus:border-blue-500 focus:outline-none"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-bold text-gray-700">
                    তারিখ
                  </label>
                  <input
                    type="date"
                    value={transactionDate}
                    onChange={(e) => setTransactionDate(e.target.value)}
                    className="w-full rounded-xl border border-gray-300 px-3 py-2 text-sm text-gray-900 focus:border-blue-500 focus:outline-none"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <div>
                  <label className="mb-1 block text-xs font-bold text-gray-700">
                    {category === "DONATION"
                      ? "দাতার নাম (ঐচ্ছিক)"
                      : "ব্যক্তি/প্রতিষ্ঠান (ঐচ্ছিক)"}
                  </label>
                  <input
                    type="text"
                    value={personName}
                    onChange={(e) => setPersonName(e.target.value)}
                    placeholder="নাম লিখুন..."
                    className="w-full rounded-xl border border-gray-300 px-3.5 py-2 text-sm text-gray-900 focus:border-blue-500 focus:outline-none"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-bold text-gray-700">
                    মোবাইল নম্বর (ঐচ্ছিক)
                  </label>
                  <input
                    type="text"
                    value={personPhone}
                    onChange={(e) => setPersonPhone(e.target.value)}
                    placeholder="০১..."
                    className="w-full rounded-xl border border-gray-300 px-3.5 py-2 text-sm text-gray-900 focus:border-blue-500 focus:outline-none"
                  />
                </div>
              </div>

              <div>
                <label className="mb-1 block text-xs font-bold text-gray-700">
                  বিবরণ / নোট (ঐচ্ছিক)
                </label>
                <textarea
                  rows={2}
                  value={note}
                  onChange={(e) => setNote(e.target.value)}
                  placeholder="যেমন: নতুন বই কেনার জন্য হাদিয়া..."
                  className="w-full rounded-xl border border-gray-300 px-3.5 py-2 text-sm text-gray-900 focus:border-blue-500 focus:outline-none"
                />
              </div>

              <div className="flex items-center justify-end gap-2 border-t border-gray-100 pt-3">
                <button
                  type="button"
                  onClick={closeModal}
                  className="cursor-pointer rounded-xl border border-gray-200 bg-white px-4 py-2 text-xs font-semibold text-gray-700 hover:bg-gray-50"
                >
                  বাতিল
                </button>
                <button
                  type="submit"
                  disabled={
                    isCreating || isUpdating || !amount || Number(amount) <= 0
                  }
                  className="cursor-pointer rounded-xl bg-blue-600 px-5 py-2 text-xs font-semibold text-white hover:bg-blue-700 disabled:opacity-50"
                >
                  {isCreating || isUpdating
                    ? "সংরক্ষণ হচ্ছে..."
                    : editingEntry
                      ? "আপডেট করুন"
                      : "সংরক্ষণ করুন"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default LibraryFinanceView;
