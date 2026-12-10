import { useMemo, useState } from "react";
import {
  FaBookOpen,
  FaCheckCircle,
  FaExclamationTriangle,
  FaPlus,
  FaSearch,
  FaTrash,
  FaUndo,
} from "react-icons/fa";
import { IoClose } from "react-icons/io5";
import { BsThreeDotsVertical } from "react-icons/bs";
import branchLibraryHooks from "@/hooks/useBranchLibrary";
import useDebouncedValue from "@/hooks/common/useDebouncedValue";
import dropdownHooks from "@/hooks/useDropdown";
import LoadMoreButton from "@/app/shared/Button/LoadMoreButton";
import { toBanglaDigits } from "@/constants/reportLevels";
import { formatDateShort } from "@/utils/dateUtils";
import confirm from "@/utils/sweetAlert";
import type { BranchLibraryIssue } from "@/types";

interface LibraryIssuesViewProps {
  branchId: string;
  memberId?: string;
  onOpenIssueModal?: () => void;
}

type IssueFilterType =
  | "ALL"
  | "ISSUED"
  | "OVERDUE"
  | "LOST"
  | "UNPAID_FINE"
  | "RETURNED";

const FILTER_OPTIONS: ReadonlyArray<{ value: IssueFilterType; label: string }> =
  [
    { value: "ALL", label: "সব" },
    { value: "ISSUED", label: "ইস্যুকৃত" },
    { value: "OVERDUE", label: "সময় পেরোনো" },
    { value: "LOST", label: "হারিয়ে ফেলেছে" },
    { value: "UNPAID_FINE", label: "জরিমানা" },
    { value: "RETURNED", label: "ফেরত দিয়েছে" },
  ];

const getFineStatusBadge = (issue: BranchLibraryIssue) => {
  if (issue.fine_status === "UNPAID") {
    return (
      <span className="rounded-full border border-red-200 bg-red-50 px-2.5 py-0.5 text-[11px] font-bold text-red-700">
        জরিমানা: {toBanglaDigits(issue.fine_amount)}
      </span>
    );
  }
  if (issue.fine_status === "PAID" && issue.status !== "RETURNED") {
    return (
      <span className="rounded-full border border-emerald-200 bg-emerald-50 px-2.5 py-0.5 text-[11px] font-semibold text-emerald-700">
        জরিমানা পরিশোধিত: {toBanglaDigits(issue.fine_amount)}
      </span>
    );
  }
  return null;
};

type ActionModalState = { type: "collect_fine"; issue: BranchLibraryIssue } | null;

const getIssueStatusBadges = (issue: BranchLibraryIssue) => {
  if (issue.is_deleted) {
    return (
      <span className="rounded-full border border-red-200 bg-red-50 px-2.5 py-0.5 text-[11px] font-bold text-red-600">
        ডিলিট করা হয়েছে
      </span>
    );
  }

  return (
    <>
      {getFineStatusBadge(issue)}
      {issue.status === "ISSUED" && issue.is_overdue && (
        <span className="inline-flex items-center gap-1 rounded-full border border-red-200 bg-red-50 px-2.5 py-0.5 text-[11px] font-bold text-red-700">
          <FaExclamationTriangle className="h-2.5 w-2.5" />
          <span>সময় পেরোনো</span>
        </span>
      )}
      {issue.status === "ISSUED" && !issue.is_overdue && (
        <span className="rounded-full border border-blue-200 bg-blue-50 px-2.5 py-0.5 text-[11px] font-bold text-blue-700">
          ইস্যুকৃত
        </span>
      )}
      {issue.status === "LOST" && (
        <span className="rounded-full border border-amber-300 bg-amber-50 px-2.5 py-0.5 text-[11px] font-bold text-amber-800">
          হারিয়ে ফেলেছে
        </span>
      )}
      {issue.status === "RETURNED" && (
        <span className="inline-flex items-center gap-1 rounded-full border border-emerald-200 bg-emerald-50 px-2.5 py-0.5 text-[11px] font-bold text-emerald-700">
          <FaCheckCircle className="h-2.5 w-2.5" />
          <span>ফেরত দিয়েছে</span>
        </span>
      )}
    </>
  );
};

interface IssueCardProps {
  issue: BranchLibraryIssue;
  memberId?: string;
  isReturning: boolean;
  isMarkingLost: boolean;
  onQuickReturn: (issue: BranchLibraryIssue) => void;
  onMarkLost: (issue: BranchLibraryIssue) => void;
  onCollectFine: (issue: BranchLibraryIssue) => void;
  onDelete: (issue: BranchLibraryIssue) => void;
}

const IssueCard = ({
  issue,
  memberId,
  isReturning,
  isMarkingLost,
  onQuickReturn,
  onMarkLost,
  onCollectFine,
  onDelete,
}: IssueCardProps) => {
  const {
    isOpen: showMenu,
    openUpward,
    menuRef,
    triggerRef,
    toggle: toggleMenu,
    close: closeMenu,
  } = dropdownHooks.useDropdown();

  const statusBadges = getIssueStatusBadges(issue);
  const canDelete = !issue.is_deleted && issue.status === "ISSUED";
  const hasFooterActions =
    !issue.is_deleted && (issue.status === "ISSUED" || issue.status === "LOST");

  return (
    <div
      className={`rounded-2xl border p-4 shadow-2xs transition-colors ${
        issue.is_deleted
          ? "border-gray-200 bg-gray-50/70"
          : issue.is_overdue
            ? "border-red-200 bg-red-50/20"
            : issue.status === "LOST"
              ? "border-amber-200 bg-amber-50/20"
              : "border-gray-200 bg-white"
      }`}
    >
      <div className="flex items-start justify-between gap-2">
        {/* Left Info */}
        <div className="min-w-0 flex-1 space-y-1.5">
          <div className="flex flex-wrap items-center gap-2">
            {issue.serial_no != null && (
              <span className="rounded-md bg-gray-100 px-2 py-0.5 text-xs font-bold text-gray-700">
                #{toBanglaDigits(issue.serial_no)}
              </span>
            )}
            <h3
              className={`text-sm font-bold sm:text-base ${
                issue.is_deleted ? "text-gray-500" : "text-gray-900"
              }`}
            >
              {issue.book?.title || "অজানা বই"}
            </h3>
            {issue.book?.book_code && (
              <span className="rounded-md bg-gray-100 px-2 py-0.5 text-[11px] font-semibold text-gray-600">
                {issue.book.book_code}
              </span>
            )}
            {issue.copies_count > 1 && (
              <span className="rounded-md bg-blue-50 px-2 py-0.5 text-[11px] font-bold text-blue-700">
                {toBanglaDigits(issue.copies_count)} কপি
              </span>
            )}
          </div>

          {!memberId && (
            <p className="text-xs font-medium text-gray-700">
              গ্রহীতা:{" "}
              <span className="font-bold text-gray-900">
                {issue.member_serial_no != null
                  ? `#${toBanglaDigits(issue.member_serial_no)} • `
                  : ""}
                {issue.borrower_display_name || "অজানা"}
              </span>
              {issue.borrower_display_phone && (
                <span className="ml-2 text-gray-500">
                  ({toBanglaDigits(issue.borrower_display_phone)})
                </span>
              )}
            </p>
          )}

          <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-[11px] font-medium text-gray-500">
            <span>ইস্যু: {formatDateShort(issue.issue_date)}</span>
            <span
              className={issue.is_overdue ? "font-bold text-red-600" : ""}
            >
              ফেরত দেওয়ার তারিখ: {formatDateShort(issue.due_date)}
            </span>
            {issue.returned_at && (
              <span className="font-semibold text-emerald-700">
                ফেরত: {formatDateShort(issue.returned_at)}
              </span>
            )}
          </div>

          {issue.notes && (
            <p className="text-xs text-gray-600">নোট: {issue.notes}</p>
          )}
          {issue.is_deleted && (
            <p className="text-xs font-semibold text-red-600">
              এই ইস্যুটি ডিলিট করা হয়েছে
              {issue.deleted_at ? ` (${formatDateShort(issue.deleted_at)})` : ""}
            </p>
          )}
        </div>

        {/* Right: Fine & Status Badges (desktop) + 3-dot Menu */}
        <div className="flex shrink-0 items-center gap-1.5">
          <div className="hidden flex-wrap items-center justify-end gap-1.5 sm:flex">
            {statusBadges}
          </div>

          {canDelete && (
            <div className="relative" ref={menuRef}>
              <button
                ref={triggerRef}
                type="button"
                onClick={toggleMenu}
                aria-label="অপশন"
                className="flex h-7 w-7 cursor-pointer items-center justify-center rounded-lg text-gray-500 transition-colors hover:bg-gray-100 hover:text-gray-700"
              >
                <BsThreeDotsVertical className="h-3.5 w-3.5" />
              </button>

              {showMenu && (
                <div
                  className={`absolute right-0 z-30 w-36 rounded-xl border border-gray-200 bg-white p-1 shadow-lg ${
                    openUpward ? "bottom-full mb-1" : "top-full mt-1"
                  }`}
                >
                  <button
                    type="button"
                    onClick={() => {
                      closeMenu();
                      onDelete(issue);
                    }}
                    className="flex w-full cursor-pointer items-center gap-2 rounded-lg px-2.5 py-1.5 text-left text-xs font-semibold text-red-600 transition-colors hover:bg-red-50"
                  >
                    <FaTrash className="h-3 w-3" />
                    <span>ডিলিট</span>
                  </button>
                </div>
              )}
            </div>
          )}
        </div>
      </div>

      {/* Mobile Badges */}
      <div className="mt-2 flex flex-wrap items-center gap-1.5 sm:hidden">
        {statusBadges}
      </div>

      {/* Dedicated Bottom Action Buttons Footer */}
      {hasFooterActions && (
        <div className="mt-3 flex flex-wrap items-center justify-end gap-2 border-t border-gray-100 pt-2.5">
          {issue.status === "ISSUED" && (
            <>
              <button
                type="button"
                onClick={() => onQuickReturn(issue)}
                disabled={isReturning}
                className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg bg-emerald-600 px-3 py-1.5 text-xs font-semibold text-white shadow-2xs transition-colors hover:bg-emerald-700 disabled:opacity-50"
              >
                <FaUndo className="h-3 w-3" />
                <span>ফেরত নিন</span>
              </button>
              <button
                type="button"
                onClick={() => onMarkLost(issue)}
                disabled={isMarkingLost}
                className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg border border-amber-300 bg-white px-3 py-1.5 text-xs font-semibold text-amber-800 transition-colors hover:bg-amber-50 disabled:opacity-50"
              >
                <FaExclamationTriangle className="h-3 w-3 text-amber-600" />
                <span>বই হারিয়েছে</span>
              </button>
            </>
          )}

          {issue.status === "LOST" && (
            <>
              {(issue.fine_status === "UNPAID" ||
                issue.fine_status === "NONE") && (
                <button
                  type="button"
                  onClick={() => onCollectFine(issue)}
                  className="inline-flex cursor-pointer items-center rounded-lg bg-indigo-600 px-3 py-1.5 text-xs font-semibold text-white shadow-2xs transition-colors hover:bg-indigo-700"
                >
                  <span>
                    জরিমানা আদায়
                    {issue.fine_amount > 0
                      ? ` (${toBanglaDigits(issue.fine_amount)})`
                      : ""}
                  </span>
                </button>
              )}
              <button
                type="button"
                onClick={() => onQuickReturn(issue)}
                disabled={isReturning}
                className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg bg-emerald-600 px-3 py-1.5 text-xs font-semibold text-white shadow-2xs transition-colors hover:bg-emerald-700 disabled:opacity-50"
              >
                <FaUndo className="h-3 w-3" />
                <span>খুঁজে পাওয়া ও ফেরত</span>
              </button>
            </>
          )}
        </div>
      )}
    </div>
  );
};

const LibraryIssuesView = ({
  branchId,
  memberId,
  onOpenIssueModal,
}: LibraryIssuesViewProps) => {
  const [statusFilter, setStatusFilter] = useState<IssueFilterType>("ALL");
  const [search, setSearch] = useState("");
  const [actionModal, setActionModal] = useState<ActionModalState>(null);
  const [modalAmount, setModalAmount] = useState("");
  const [modalNotes, setModalNotes] = useState("");

  const debouncedSearch = useDebouncedValue(search, 300);

  const {
    data: issuesData,
    isLoading,
    isError,
    fetchNextPage,
    hasNextPage,
    isFetchingNextPage,
  } = branchLibraryHooks.useBranchLibraryIssues(branchId, {
    status: statusFilter,
    member_id: memberId,
    search: debouncedSearch,
  });

  const { mutate: returnIssue, isPending: isReturning } =
    branchLibraryHooks.useReturnBookIssue(branchId);
  const { mutate: markIssueLost, isPending: isMarkingLost } =
    branchLibraryHooks.useMarkBookIssueLost(branchId);
  const { mutate: collectFine, isPending: isCollectingFine } =
    branchLibraryHooks.useCollectLibraryFine(branchId);
  const { mutate: deleteIssue } =
    branchLibraryHooks.useDeleteBookIssue(branchId);

  const issues = useMemo(
    () => issuesData?.pages.flatMap((page) => page.data.issues) ?? [],
    [issuesData]
  );

  const handleMarkLost = async (issue: BranchLibraryIssue) => {
    const bookPrice =
      Number(issue.book?.price ?? 0) * Number(issue.copies_count ?? 1);
    const fineText =
      bookPrice > 0
        ? ` বইয়ের মূল্য অনুযায়ী ${toBanglaDigits(bookPrice)} টাকা জরিমানা থাকবে।`
        : "";

    const ok = await confirm({
      title: "বই হারিয়ে গেছে?",
      text: `"${issue.book?.title || "বই"}" হারানো হিসেবে চিহ্নিত করা হবে।${fineText}`,
      confirmButtonText: "হ্যাঁ, হারিয়ে গেছে",
      icon: "warning",
    });

    if (ok) {
      markIssueLost({ issueId: issue.id });
    }
  };

  const openCollectFineModal = (issue: BranchLibraryIssue) => {
    const defaultAmount =
      Number(issue.fine_amount ?? 0) ||
      Number(issue.book?.price ?? 0) * Number(issue.copies_count ?? 1);
    setModalAmount(String(defaultAmount));
    setModalNotes("");
    setActionModal({ type: "collect_fine", issue });
  };

  const handleQuickReturn = async (issue: BranchLibraryIssue) => {
    const isLostUnpaid =
      issue.status === "LOST" && issue.fine_status === "UNPAID";
    const isLostPaid = issue.status === "LOST" && issue.fine_status === "PAID";
    const confirmText = isLostUnpaid
      ? `"${issue.book?.title || "বই"}" ফেরত নিলে স্টকে যোগ হবে এবং ${toBanglaDigits(issue.fine_amount)} টাকা জরিমানা মওকুফ হয়ে যাবে।`
      : isLostPaid
        ? `"${issue.book?.title || "বই"}" ফেরত নিলে স্টকে যোগ হবে এবং পূর্বে নেওয়া ${toBanglaDigits(issue.fine_amount)} টাকা জরিমানা শিক্ষার্থীকে ফেরত (Refund) দেওয়া হয়েছে হিসেবে সংরক্ষিত হবে।`
        : `"${issue.book?.title || "বই"}" লাইব্রেরিতে ফেরত নেওয়া হবে।`;

    const ok = await confirm({
      title:
        isLostUnpaid || isLostPaid
          ? "বই খুঁজে পাওয়া ও ফেরত?"
          : "বই ফেরত নেবেন?",
      text: confirmText,
      confirmButtonText: "হ্যাঁ, ফেরত নিন",
      icon: "question",
    });

    if (ok) {
      returnIssue({ issueId: issue.id });
    }
  };

  const handleDeleteIssue = async (issue: BranchLibraryIssue) => {
    const ok = await confirm({
      title: "ইস্যু রেকর্ড ডিলিট করবেন?",
      text: `"${issue.book?.title || "বই"}" ইস্যুর রেকর্ডটি ডিলিট করা হবে।`,
      confirmButtonText: "হ্যাঁ, ডিলিট করুন",
      icon: "warning",
    });

    if (ok) {
      deleteIssue(issue.id);
    }
  };

  const handleActionModalSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!actionModal) return;

    const amount = Math.max(0, Number(modalAmount || 0));
    collectFine(
      {
        issueId: actionModal.issue.id,
        data: {
          fine_amount: Number.isNaN(amount) ? 0 : amount,
          notes: modalNotes.trim(),
        },
      },
      { onSuccess: () => setActionModal(null) }
    );
  };

  return (
    <div className="space-y-4">
      {/* Search & Status Filters */}
      <div className="rounded-2xl border border-gray-200 bg-white p-4 shadow-2xs">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          {!memberId ? (
            <div className="relative flex-1">
              <FaSearch className="pointer-events-none absolute top-1/2 left-3.5 h-3.5 w-3.5 -translate-y-1/2 text-gray-400" />
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="ইস্যু নং, বইয়ের নাম, কোড, গ্রহীতার নাম বা ফোন দিয়ে খুঁজুন..."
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
          ) : (
            <div className="flex items-center gap-2">
              <FaBookOpen className="h-4 w-4 text-blue-600" />
              <span className="text-sm font-bold text-gray-900">
                বই ইস্যু ও ফেরতের ইতিহাস
              </span>
            </div>
          )}

          {onOpenIssueModal && (
            <button
              type="button"
              onClick={onOpenIssueModal}
              className="inline-flex shrink-0 cursor-pointer items-center gap-1.5 rounded-xl bg-blue-600 px-3.5 py-2 text-xs font-semibold text-white hover:bg-blue-700"
            >
              <FaPlus className="h-3 w-3" />
              <span>বই ইস্যু করুন</span>
            </button>
          )}
        </div>

        {/* Status Pills */}
        <div className="mt-3 flex flex-wrap gap-1.5">
          {FILTER_OPTIONS.map((opt) => (
            <button
              key={opt.value}
              type="button"
              onClick={() => setStatusFilter(opt.value)}
              className={`cursor-pointer rounded-lg border px-2.5 py-1 text-xs font-semibold transition-colors ${
                statusFilter === opt.value
                  ? "border-blue-300 bg-blue-50 text-blue-700"
                  : "border-gray-200 bg-gray-50 text-gray-600 hover:bg-gray-100"
              }`}
            >
              {opt.label}
            </button>
          ))}
        </div>
      </div>

      {/* Issues List */}
      {isLoading ? (
        <div className="space-y-3">
          {[1, 2, 3].map((i) => (
            <div
              key={i}
              className="h-28 animate-pulse rounded-2xl border border-gray-200 bg-white p-4"
            />
          ))}
        </div>
      ) : isError ? (
        <div className="rounded-2xl border border-red-200 bg-red-50 p-6 text-center text-sm text-red-700">
          বই ইস্যু তালিকা লোড করতে সমস্যা হয়েছে।
        </div>
      ) : issues.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-gray-300 bg-white p-10 text-center text-gray-500">
          <FaBookOpen className="mx-auto mb-2 h-8 w-8 text-gray-300" />
          <p className="text-sm font-semibold text-gray-600">
            কোনো বই ইস্যুর রেকর্ড পাওয়া যায়নি
          </p>
        </div>
      ) : (
        <div className="space-y-3">
          {issues.map((issue) => (
            <IssueCard
              key={issue.id}
              issue={issue}
              memberId={memberId}
              isReturning={isReturning}
              isMarkingLost={isMarkingLost}
              onQuickReturn={handleQuickReturn}
              onMarkLost={handleMarkLost}
              onCollectFine={openCollectFineModal}
              onDelete={handleDeleteIssue}
            />
          ))}

          {hasNextPage && (
            <LoadMoreButton
              onClick={() => fetchNextPage()}
              isLoading={isFetchingNextPage}
              label="আরও রেকর্ড লোড করুন"
              loadingLabel="লোড হচ্ছে..."
            />
          )}
        </div>
      )}

      {/* Collect Fine Modal */}
      {actionModal && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-3 backdrop-blur-xs sm:p-4"
          onClick={() => setActionModal(null)}
        >
          <div
            className="w-full max-w-md rounded-2xl border border-gray-200 bg-white shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between border-b border-gray-100 px-4 py-3 sm:px-5 sm:py-3.5">
              <h3 className="text-sm font-bold text-gray-900 sm:text-base">
                জরিমানা আদায়
              </h3>
              <button
                type="button"
                onClick={() => setActionModal(null)}
                className="rounded-lg p-1 text-gray-400 hover:bg-gray-100 hover:text-gray-600"
              >
                <IoClose className="h-5 w-5" />
              </button>
            </div>

            <form onSubmit={handleActionModalSubmit} className="space-y-3.5 p-4 sm:p-5">
              <p className="rounded-xl bg-gray-50 px-3 py-2 text-xs font-medium text-gray-700">
                বই:{" "}
                <span className="font-bold text-gray-900">
                  {actionModal.issue.book?.title || "বই"}
                </span>{" "}
                — গ্রহীতা:{" "}
                <span className="font-bold text-gray-900">
                  {actionModal.issue.borrower_display_name}
                </span>
              </p>

              <div>
                <label className="mb-1 block text-xs font-bold text-gray-700">
                  আদায়কৃত টাকার পরিমাণ
                </label>
                <input
                  type="number"
                  min={0}
                  step="any"
                  value={modalAmount}
                  onChange={(e) => setModalAmount(e.target.value)}
                  className="w-full rounded-xl border border-gray-300 px-3.5 py-2 text-sm text-gray-900 focus:border-blue-500 focus:outline-none"
                />
              </div>

              <div>
                <label className="mb-1 block text-xs font-bold text-gray-700">
                  নোট (ঐচ্ছিক)
                </label>
                <textarea
                  rows={2}
                  value={modalNotes}
                  onChange={(e) => setModalNotes(e.target.value)}
                  placeholder="অতিরিক্ত তথ্য..."
                  className="w-full rounded-xl border border-gray-300 px-3.5 py-2 text-xs text-gray-900 focus:border-blue-500 focus:outline-none sm:text-sm"
                />
              </div>

              <div className="flex items-center justify-end gap-2 border-t border-gray-100 pt-3">
                <button
                  type="button"
                  onClick={() => setActionModal(null)}
                  className="cursor-pointer rounded-xl border border-gray-200 bg-white px-4 py-2 text-xs font-semibold text-gray-700 hover:bg-gray-50"
                >
                  বাতিল
                </button>
                <button
                  type="submit"
                  disabled={isMarkingLost || isCollectingFine || isReturning}
                  className="cursor-pointer rounded-xl bg-blue-600 px-4 py-2 text-xs font-semibold text-white hover:bg-blue-700 disabled:opacity-50"
                >
                  {isMarkingLost || isCollectingFine || isReturning
                    ? "সংরক্ষণ হচ্ছে..."
                    : "নিশ্চিত করুন"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default LibraryIssuesView;
