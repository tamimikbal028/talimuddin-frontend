import { useMemo, useState } from "react";
import {
  FaBookOpen,
  FaCheckCircle,
  FaExclamationTriangle,
  FaMoneyBillWave,
  FaPlus,
  FaSearch,
  FaTrash,
  FaUndo,
} from "react-icons/fa";
import { IoClose } from "react-icons/io5";
import branchLibraryHooks from "@/hooks/useBranchLibrary";
import useDebouncedValue from "@/hooks/common/useDebouncedValue";
import LoadMoreButton from "@/app/shared/Button/LoadMoreButton";
import { toBanglaDigits } from "@/constants/reportLevels";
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
    { value: "LOST", label: "হারানো" },
    { value: "UNPAID_FINE", label: "বকেয়া জরিমানা" },
    { value: "RETURNED", label: "ফেরতকৃত" },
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

const getFineStatusBadge = (issue: BranchLibraryIssue) => {
  if (issue.fine_status === "UNPAID") {
    return (
      <span className="rounded-full border border-red-200 bg-red-50 px-2.5 py-0.5 text-[11px] font-bold text-red-700">
        বকেয়া জরিমানা: ৳{toBanglaDigits(issue.fine_amount)}
      </span>
    );
  }
  if (issue.fine_status === "PAID") {
    return (
      <span className="rounded-full border border-emerald-200 bg-emerald-50 px-2.5 py-0.5 text-[11px] font-semibold text-emerald-700">
        জরিমানা পরিশোধিত: ৳{toBanglaDigits(issue.fine_amount)}
      </span>
    );
  }
  if (issue.fine_status === "WAIVED") {
    return (
      <span className="rounded-full border border-sky-200 bg-sky-50 px-2.5 py-0.5 text-[11px] font-semibold text-sky-700">
        জরিমানা মওকুফ
      </span>
    );
  }
  if (issue.fine_status === "REFUNDED") {
    return (
      <span className="rounded-full border border-purple-200 bg-purple-50 px-2.5 py-0.5 text-[11px] font-semibold text-purple-700">
        জরিমানা ফেরতকৃত: ৳{toBanglaDigits(issue.fine_amount)}
      </span>
    );
  }
  return null;
};

type ActionModalState =
  | { type: "lost"; issue: BranchLibraryIssue }
  | { type: "collect_fine"; issue: BranchLibraryIssue }
  | { type: "return_paid_lost"; issue: BranchLibraryIssue }
  | null;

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
  const [refundFineChecked, setRefundFineChecked] = useState(true);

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

  const openLostModal = (issue: BranchLibraryIssue) => {
    const defaultFine =
      Number(issue.book?.price ?? 0) * Number(issue.copies_count ?? 1);
    setModalAmount(String(defaultFine));
    setModalNotes("");
    setActionModal({ type: "lost", issue });
  };

  const openCollectFineModal = (issue: BranchLibraryIssue) => {
    setModalAmount(String(issue.fine_amount ?? 0));
    setModalNotes("");
    setActionModal({ type: "collect_fine", issue });
  };

  const openReturnPaidLostModal = (issue: BranchLibraryIssue) => {
    setRefundFineChecked(true);
    setModalNotes("");
    setActionModal({ type: "return_paid_lost", issue });
  };

  const handleQuickReturn = async (issue: BranchLibraryIssue) => {
    const isLostUnpaid =
      issue.status === "LOST" && issue.fine_status === "UNPAID";
    const ok = await confirm({
      title: isLostUnpaid ? "খুঁজে পাওয়া ও ফেরত?" : "বই ফেরত নেবেন?",
      text: isLostUnpaid
        ? `"${issue.book?.title || "বই"}" ফেরত নিলে স্টকে যোগ হবে এবং বকেয়া ৳${toBanglaDigits(issue.fine_amount)} জরিমানা মওকুফ হয়ে যাবে।`
        : `"${issue.book?.title || "বই"}" লাইব্রেরিতে ফেরত নেওয়া হবে।`,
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

    if (actionModal.type === "lost") {
      const amount = Math.max(0, Number(modalAmount || 0));
      markIssueLost(
        {
          issueId: actionModal.issue.id,
          data: {
            fine_amount: Number.isNaN(amount) ? 0 : amount,
            notes: modalNotes.trim(),
          },
        },
        { onSuccess: () => setActionModal(null) }
      );
      return;
    }

    if (actionModal.type === "collect_fine") {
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
      return;
    }

    if (actionModal.type === "return_paid_lost") {
      returnIssue(
        {
          issueId: actionModal.issue.id,
          data: {
            refund_fine: refundFineChecked,
            notes: modalNotes.trim(),
          },
        },
        { onSuccess: () => setActionModal(null) }
      );
    }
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
                placeholder="বইয়ের নাম, কোড, গ্রহীতার নাম বা ফোন দিয়ে খুঁজুন..."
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
            <div
              key={issue.id}
              className={`rounded-2xl border bg-white p-4 shadow-2xs transition-colors ${
                issue.is_overdue
                  ? "border-red-200 bg-red-50/20"
                  : issue.status === "LOST"
                    ? "border-amber-200 bg-amber-50/20"
                    : "border-gray-200"
              }`}
            >
              <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
                {/* Left Info */}
                <div className="min-w-0 flex-1 space-y-1.5">
                  <div className="flex flex-wrap items-center gap-2">
                    <h3 className="text-sm font-bold text-gray-900 sm:text-base">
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
                          ({issue.borrower_display_phone})
                        </span>
                      )}
                    </p>
                  )}

                  <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-[11px] font-medium text-gray-500">
                    <span>ইস্যু: {formatDateBn(issue.issue_date)}</span>
                    <span
                      className={
                        issue.is_overdue ? "font-bold text-red-600" : ""
                      }
                    >
                      ফেরত দেওয়ার তারিখ: {formatDateBn(issue.due_date)}
                    </span>
                    {issue.returned_at && (
                      <span className="font-semibold text-emerald-700">
                        ফেরত: {formatDateBn(issue.returned_at)}
                      </span>
                    )}
                  </div>

                  {issue.notes && (
                    <p className="text-xs text-gray-600">নোট: {issue.notes}</p>
                  )}
                </div>

                {/* Right Badges & Actions */}
                <div className="flex flex-col items-start gap-2 sm:items-end">
                  <div className="flex flex-wrap items-center gap-1.5">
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
                        হারানো
                      </span>
                    )}
                    {issue.status === "RETURNED" && (
                      <span className="inline-flex items-center gap-1 rounded-full border border-emerald-200 bg-emerald-50 px-2.5 py-0.5 text-[11px] font-bold text-emerald-700">
                        <FaCheckCircle className="h-2.5 w-2.5" />
                        <span>ফেরতকৃত</span>
                      </span>
                    )}
                    {getFineStatusBadge(issue)}
                  </div>

                  {/* Action Buttons */}
                  <div className="flex flex-wrap items-center gap-1.5">
                    {issue.status === "ISSUED" && (
                      <>
                        <button
                          type="button"
                          onClick={() => handleQuickReturn(issue)}
                          disabled={isReturning}
                          className="inline-flex cursor-pointer items-center gap-1 rounded-lg border border-emerald-200 bg-emerald-50 px-2.5 py-1 text-xs font-semibold text-emerald-700 hover:bg-emerald-100 disabled:opacity-50"
                        >
                          <FaUndo className="h-3 w-3" />
                          <span>ফেরত নিন</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => openLostModal(issue)}
                          className="inline-flex cursor-pointer items-center gap-1 rounded-lg border border-amber-200 bg-amber-50 px-2.5 py-1 text-xs font-semibold text-amber-800 hover:bg-amber-100"
                        >
                          <FaExclamationTriangle className="h-3 w-3" />
                          <span>হারিয়ে গেছে</span>
                        </button>
                      </>
                    )}

                    {issue.status === "LOST" && (
                      <>
                        {issue.fine_status === "UNPAID" && (
                          <button
                            type="button"
                            onClick={() => openCollectFineModal(issue)}
                            className="inline-flex cursor-pointer items-center gap-1 rounded-lg border border-indigo-200 bg-indigo-50 px-2.5 py-1 text-xs font-semibold text-indigo-700 hover:bg-indigo-100"
                          >
                            <FaMoneyBillWave className="h-3 w-3" />
                            <span>
                              জরিমানা আদায় (৳{toBanglaDigits(issue.fine_amount)})
                            </span>
                          </button>
                        )}
                        <button
                          type="button"
                          onClick={() =>
                            issue.fine_status === "PAID"
                              ? openReturnPaidLostModal(issue)
                              : handleQuickReturn(issue)
                          }
                          disabled={isReturning}
                          className="inline-flex cursor-pointer items-center gap-1 rounded-lg border border-emerald-200 bg-emerald-50 px-2.5 py-1 text-xs font-semibold text-emerald-700 hover:bg-emerald-100 disabled:opacity-50"
                        >
                          <FaUndo className="h-3 w-3" />
                          <span>খুঁজে পাওয়া ও ফেরত</span>
                        </button>
                      </>
                    )}

                    <button
                      type="button"
                      onClick={() => handleDeleteIssue(issue)}
                      title="ডিলিট"
                      className="inline-flex cursor-pointer items-center gap-1 rounded-lg border border-red-200 bg-white px-2.5 py-1 text-xs font-semibold text-red-600 hover:bg-red-50"
                    >
                      <FaTrash className="h-3 w-3" />
                      <span>ডিলিট</span>
                    </button>
                  </div>
                </div>
              </div>
            </div>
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

      {/* Action Modal (Mark Lost / Collect Fine / Return After Paid) */}
      {actionModal && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 backdrop-blur-xs"
          onClick={() => setActionModal(null)}
        >
          <div
            className="w-full max-w-md rounded-2xl border border-gray-200 bg-white shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between border-b border-gray-100 px-5 py-3.5">
              <h3 className="text-sm font-bold text-gray-900 sm:text-base">
                {actionModal.type === "lost"
                  ? "বই হারানো হিসেবে চিহ্নিত করুন"
                  : actionModal.type === "collect_fine"
                    ? "জরিমানা আদায়"
                    : "জরিমানা আদায়কৃত বই ফেরত"}
              </h3>
              <button
                type="button"
                onClick={() => setActionModal(null)}
                className="rounded-lg p-1 text-gray-400 hover:bg-gray-100 hover:text-gray-600"
              >
                <IoClose className="h-5 w-5" />
              </button>
            </div>

            <form onSubmit={handleActionModalSubmit} className="space-y-3.5 p-5">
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

              {(actionModal.type === "lost" ||
                actionModal.type === "collect_fine") && (
                <div>
                  <label className="mb-1 block text-xs font-bold text-gray-700">
                    {actionModal.type === "lost"
                      ? "জরিমানার পরিমাণ (৳)"
                      : "আদায়কৃত টাকার পরিমাণ (৳)"}
                  </label>
                  <input
                    type="number"
                    min={0}
                    step="any"
                    value={modalAmount}
                    onChange={(e) => setModalAmount(e.target.value)}
                    className="w-full rounded-xl border border-gray-300 px-3.5 py-2 text-sm text-gray-900 focus:border-blue-500 focus:outline-none"
                  />
                  {actionModal.type === "lost" && (
                    <p className="mt-1 text-[11px] text-gray-500">
                      বইয়ের মূল্য অনুযায়ী অটো হিসাব হয়েছে; চাইলে পরিবর্তন বা ০ রাখতে পারেন।
                    </p>
                  )}
                </div>
              )}

              {actionModal.type === "return_paid_lost" && (
                <label className="flex cursor-pointer items-start gap-2.5 rounded-xl border border-purple-200 bg-purple-50/60 p-3 text-xs font-medium text-purple-900">
                  <input
                    type="checkbox"
                    checked={refundFineChecked}
                    onChange={(e) => setRefundFineChecked(e.target.checked)}
                    className="mt-0.5 h-4 w-4 rounded border-purple-300 text-purple-600"
                  />
                  <span>
                    আদায়কৃত জরিমানা (৳
                    {toBanglaDigits(actionModal.issue.fine_amount)}) শিক্ষার্থীকে
                    ফেরত (Refund) দেওয়া হয়েছে
                  </span>
                </label>
              )}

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
