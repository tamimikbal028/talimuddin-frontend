import { useEffect, useMemo, useState } from "react";
import { IoClose } from "react-icons/io5";
import { FaBookOpen, FaCheck, FaSearch, FaUserGraduate } from "react-icons/fa";
import branchHooks from "@/hooks/useBranch";
import branchLibraryHooks from "@/hooks/useBranchLibrary";
import useDebouncedValue from "@/hooks/common/useDebouncedValue";
import { toBanglaDigits } from "@/constants/reportLevels";
import type { BranchLibraryBook } from "@/types";

interface PreselectedMemberInfo {
  id: string;
  name: string;
  serial_no?: number | null;
  phone?: string | null;
}

interface IssueBookModalProps {
  isOpen: boolean;
  onClose: () => void;
  branchId: string;
  preselectedBook?: BranchLibraryBook | null;
  preselectedMember?: PreselectedMemberInfo | null;
}

const toLocalIsoDate = (date: Date): string => {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, "0");
  const d = String(date.getDate()).padStart(2, "0");
  return `${y}-${m}-${d}`;
};

const addDaysIso = (baseIso: string, days: number): string => {
  const parsed = new Date(`${baseIso}T00:00:00`);
  if (Number.isNaN(parsed.getTime())) return baseIso;
  parsed.setDate(parsed.getDate() + days);
  return toLocalIsoDate(parsed);
};

const IssueBookModal = ({
  isOpen,
  onClose,
  branchId,
  preselectedBook = null,
  preselectedMember = null,
}: IssueBookModalProps) => {
  const todayIso = useMemo(() => toLocalIsoDate(new Date()), []);
  const defaultDueIso = useMemo(() => addDaysIso(todayIso, 7), [todayIso]);

  const [selectedBook, setSelectedBook] = useState<BranchLibraryBook | null>(
    preselectedBook
  );
  const [bookSearch, setBookSearch] = useState("");
  const [isBookDropdownOpen, setIsBookDropdownOpen] = useState(false);

  const [borrowerType, setBorrowerType] = useState<"member" | "guest">(
    "member"
  );
  const [selectedMember, setSelectedMember] =
    useState<PreselectedMemberInfo | null>(preselectedMember);
  const [memberSearch, setMemberSearch] = useState("");
  const [isMemberDropdownOpen, setIsMemberDropdownOpen] = useState(false);
  const [guestName, setGuestName] = useState("");
  const [guestPhone, setGuestPhone] = useState("");

  const [copiesCount, setCopiesCount] = useState("1");
  const [issueDate, setIssueDate] = useState(todayIso);
  const [dueDate, setDueDate] = useState(defaultDueIso);
  const [notes, setNotes] = useState("");

  useEffect(() => {
    if (!isOpen) return;
    setSelectedBook(preselectedBook ?? null);
    setBookSearch("");
    setIsBookDropdownOpen(false);
    setBorrowerType("member");
    setSelectedMember(preselectedMember ?? null);
    setMemberSearch("");
    setIsMemberDropdownOpen(false);
    setGuestName("");
    setGuestPhone("");
    setCopiesCount("1");
    setIssueDate(todayIso);
    setDueDate(defaultDueIso);
    setNotes("");
  }, [isOpen, preselectedBook, preselectedMember, todayIso, defaultDueIso]);

  const debouncedBookSearch = useDebouncedValue(bookSearch, 300);
  const debouncedMemberSearch = useDebouncedValue(memberSearch, 300);

  const {
    data: booksData,
    isLoading: isBooksLoading,
    fetchNextPage: fetchMoreBooks,
    hasNextPage: hasMoreBooks,
    isFetchingNextPage: isFetchingMoreBooks,
  } = branchLibraryHooks.useBranchBooks(
    branchId,
    { search: debouncedBookSearch, availability: "available" },
    isOpen && !preselectedBook
  );

  const {
    data: membersData,
    isLoading: isMembersLoading,
    fetchNextPage: fetchMoreMembers,
    hasNextPage: hasMoreMembers,
    isFetchingNextPage: isFetchingMoreMembers,
  } = branchHooks.useBranchMembers(debouncedMemberSearch);

  const { mutate: createIssue, isPending: isSaving } =
    branchLibraryHooks.useCreateBookIssue(branchId);

  const availableBooks = useMemo(
    () => booksData?.pages.flatMap((page) => page.data.books) ?? [],
    [booksData]
  );

  const branchMembers = useMemo(
    () => membersData?.pages.flatMap((page) => page.data.members) ?? [],
    [membersData]
  );

  if (!isOpen) return null;

  const maxCopies = Math.max(1, selectedBook?.available_copies ?? 1);
  const parsedCopies = Math.max(
    1,
    Math.min(maxCopies, Number.parseInt(copiesCount || "1", 10) || 1)
  );

  const canSubmit =
    Boolean(selectedBook) &&
    (selectedBook?.available_copies ?? 0) >= parsedCopies &&
    Boolean(dueDate) &&
    (borrowerType === "member"
      ? Boolean(selectedMember?.id)
      : Boolean(guestName.trim()));

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedBook || !canSubmit) return;

    createIssue(
      {
        book_id: selectedBook.id,
        member_id: borrowerType === "member" ? selectedMember?.id || null : null,
        borrower_name:
          borrowerType === "member"
            ? selectedMember?.name || ""
            : guestName.trim(),
        borrower_phone:
          borrowerType === "member"
            ? selectedMember?.phone || ""
            : guestPhone.trim(),
        copies_count: parsedCopies,
        issue_date: issueDate || todayIso,
        due_date: dueDate,
        notes: notes.trim(),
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
        className="flex max-h-[92vh] w-full max-w-xl flex-col overflow-hidden rounded-2xl border border-gray-200 bg-white shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between border-b border-gray-100 px-4 py-3 sm:px-5 sm:py-4">
          <div className="flex items-center gap-2">
            <FaBookOpen className="h-4 w-4 text-blue-600" />
            <h2 className="text-base font-bold text-gray-900">
              বই ইস্যু (ধার) করুন
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg p-1 text-gray-400 hover:bg-gray-100 hover:text-gray-600"
          >
            <IoClose className="h-5 w-5" />
          </button>
        </div>

        <form
          onSubmit={handleSubmit}
          className="flex-1 space-y-4 overflow-y-auto px-4 py-3.5 sm:px-5 sm:py-4"
        >
          {/* Book Selector */}
          <div>
            <label className="mb-1 block text-xs font-bold text-gray-700">
              বই নির্বাচন <span className="text-red-500">*</span>
            </label>

            {selectedBook ? (
              <div className="flex items-center justify-between gap-2 rounded-xl border border-blue-200 bg-blue-50/70 px-3.5 py-2.5">
                <div className="min-w-0">
                  <p className="truncate text-sm font-bold text-gray-900">
                    {selectedBook.title}
                  </p>
                  <p className="mt-0.5 text-[11px] font-medium text-gray-600">
                    {selectedBook.book_code && (
                      <span className="mr-2">কোড: {selectedBook.book_code}</span>
                    )}
                    {selectedBook.shelf_location && (
                      <span className="mr-2">
                        তাক: {selectedBook.shelf_location}
                      </span>
                    )}
                    <span className="font-bold text-emerald-700">
                      উপলব্ধ: {toBanglaDigits(selectedBook.available_copies)} টি
                    </span>
                  </p>
                </div>
                {!preselectedBook && (
                  <button
                    type="button"
                    onClick={() => setSelectedBook(null)}
                    className="shrink-0 cursor-pointer text-xs font-semibold text-red-600 hover:text-red-700"
                  >
                    বদলান
                  </button>
                )}
              </div>
            ) : (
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
                    placeholder="উপলব্ধ বইয়ের নাম, কোড বা তাক দিয়ে খুঁজুন..."
                    className="w-full rounded-xl border border-gray-300 bg-white py-2 pr-14 pl-9 text-xs text-gray-900 focus:border-blue-500 focus:outline-none sm:text-sm"
                  />
                  <button
                    type="button"
                    onClick={() => setIsBookDropdownOpen((prev) => !prev)}
                    className="absolute right-2.5 cursor-pointer text-[11px] font-semibold text-blue-600"
                  >
                    {isBookDropdownOpen ? "বন্ধ" : "তালিকা"}
                  </button>
                </div>

                {isBookDropdownOpen && (
                  <div className="mt-1.5 max-h-44 overflow-y-auto rounded-xl border border-gray-200 bg-white shadow-md">
                    {isBooksLoading ? (
                      <p className="py-3 text-center text-xs text-gray-400">
                        বই লোড হচ্ছে...
                      </p>
                    ) : availableBooks.length === 0 ? (
                      <p className="py-3 text-center text-xs text-gray-400">
                        কোনো উপলব্ধ বই পাওয়া যায়নি
                      </p>
                    ) : (
                      <>
                        {availableBooks.map((book) => (
                          <button
                            key={book.id}
                            type="button"
                            onClick={() => {
                              setSelectedBook(book);
                              setIsBookDropdownOpen(false);
                            }}
                            className="flex w-full cursor-pointer items-center justify-between gap-2 border-b border-gray-50 px-3 py-2 text-left text-xs hover:bg-blue-50/60 last:border-b-0"
                          >
                            <div className="min-w-0">
                              <p className="truncate font-semibold text-gray-900">
                                {book.title}
                              </p>
                              <p className="text-[11px] text-gray-500">
                                {book.book_code ? `${book.book_code} • ` : ""}
                                {book.author || "অজানা লেখক"}
                              </p>
                            </div>
                            <span className="shrink-0 rounded-full bg-emerald-50 px-2 py-0.5 text-[11px] font-bold text-emerald-700">
                              উপলব্ধ: {toBanglaDigits(book.available_copies)}
                            </span>
                          </button>
                        ))}

                        {hasMoreBooks && (
                          <button
                            type="button"
                            onClick={() => fetchMoreBooks()}
                            disabled={isFetchingMoreBooks}
                            className="w-full cursor-pointer border-t border-gray-100 bg-gray-50 py-2 text-center text-[11px] font-semibold text-blue-600 hover:bg-blue-50"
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
            )}
          </div>

          {/* Borrower Selection */}
          <div>
            <div className="mb-1.5 flex flex-wrap items-center justify-between gap-2">
              <label className="flex items-center gap-1.5 text-xs font-bold text-gray-700">
                <FaUserGraduate className="h-3.5 w-3.5 text-blue-600" />
                <span>গ্রহীতা নির্বাচন <span className="text-red-500">*</span></span>
              </label>

              {!preselectedMember && (
                <div className="flex items-center gap-1 rounded-lg bg-gray-100 p-0.5 text-[11px] font-semibold">
                  <button
                    type="button"
                    onClick={() => setBorrowerType("member")}
                    className={`cursor-pointer rounded-md px-2 py-0.5 transition-colors ${
                      borrowerType === "member"
                        ? "bg-white text-blue-700 shadow-2xs"
                        : "text-gray-600 hover:text-gray-900"
                    }`}
                  >
                    শাখার শিক্ষার্থী/সদস্য
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setBorrowerType("guest");
                      setSelectedMember(null);
                    }}
                    className={`cursor-pointer rounded-md px-2 py-0.5 transition-colors ${
                      borrowerType === "guest"
                        ? "bg-white text-blue-700 shadow-2xs"
                        : "text-gray-600 hover:text-gray-900"
                    }`}
                  >
                    অন্যান্য
                  </button>
                </div>
              )}
            </div>

            {borrowerType === "member" ? (
              selectedMember ? (
                <div className="flex items-center justify-between gap-2 rounded-xl border border-emerald-200 bg-emerald-50/70 px-3.5 py-2.5">
                  <div className="min-w-0">
                    <p className="truncate text-sm font-bold text-gray-900">
                      {selectedMember.serial_no != null
                        ? `#${toBanglaDigits(selectedMember.serial_no)} • `
                        : ""}
                      {selectedMember.name}
                    </p>
                    {selectedMember.phone && (
                      <p className="text-[11px] text-gray-600">
                        {toBanglaDigits(selectedMember.phone)}
                      </p>
                    )}
                  </div>
                  {!preselectedMember && (
                    <button
                      type="button"
                      onClick={() => setSelectedMember(null)}
                      className="shrink-0 cursor-pointer text-xs font-semibold text-red-600 hover:text-red-700"
                    >
                      বদলান
                    </button>
                  )}
                </div>
              ) : (
                <div className="relative">
                  <div className="relative flex items-center">
                    <FaSearch className="pointer-events-none absolute left-3 h-3.5 w-3.5 text-gray-400" />
                    <input
                      type="text"
                      value={memberSearch}
                      onFocus={() => setIsMemberDropdownOpen(true)}
                      onChange={(e) => {
                        setMemberSearch(e.target.value);
                        setIsMemberDropdownOpen(true);
                      }}
                      placeholder="শিক্ষার্থীর নাম, সিরিয়াল বা ফোন দিয়ে খুঁজুন..."
                      className="w-full rounded-xl border border-gray-300 bg-white py-2 pr-14 pl-9 text-xs text-gray-900 focus:border-blue-500 focus:outline-none sm:text-sm"
                    />
                    <button
                      type="button"
                      onClick={() => setIsMemberDropdownOpen((prev) => !prev)}
                      className="absolute right-2.5 cursor-pointer text-[11px] font-semibold text-blue-600"
                    >
                      {isMemberDropdownOpen ? "বন্ধ" : "তালিকা"}
                    </button>
                  </div>

                  {isMemberDropdownOpen && (
                    <div className="mt-1.5 max-h-44 overflow-y-auto rounded-xl border border-gray-200 bg-white shadow-md">
                      {isMembersLoading ? (
                        <p className="py-3 text-center text-xs text-gray-400">
                          সদস্য লোড হচ্ছে...
                        </p>
                      ) : branchMembers.length === 0 ? (
                        <p className="py-3 text-center text-xs text-gray-400">
                          কোনো সদস্য পাওয়া যায়নি
                        </p>
                      ) : (
                        <>
                          {branchMembers.map((m) => {
                            const resolvedMemberId =
                              m.id || m.meta?.member_id || "";
                            const displayName =
                              m.name || m.user?.full_name || "সদস্য";
                            const displayPhone = m.phone || "";
                            return (
                              <button
                                key={resolvedMemberId || displayName}
                                type="button"
                                onClick={() => {
                                  if (!resolvedMemberId) return;
                                  setSelectedMember({
                                    id: resolvedMemberId,
                                    name: displayName,
                                    serial_no: m.serial_no,
                                    phone: displayPhone,
                                  });
                                  setIsMemberDropdownOpen(false);
                                }}
                                className="flex w-full cursor-pointer items-center justify-between gap-2 border-b border-gray-50 px-3 py-2 text-left text-xs hover:bg-blue-50/60 last:border-b-0"
                              >
                                <span className="truncate font-semibold text-gray-800">
                                  {m.serial_no != null
                                    ? `#${toBanglaDigits(m.serial_no)} • `
                                    : ""}
                                  {displayName}
                                </span>
                                {displayPhone && (
                                  <span className="shrink-0 text-[11px] text-gray-400">
                                    {toBanglaDigits(displayPhone)}
                                  </span>
                                )}
                              </button>
                            );
                          })}

                          {hasMoreMembers && (
                            <button
                              type="button"
                              onClick={() => fetchMoreMembers()}
                              disabled={isFetchingMoreMembers}
                              className="w-full cursor-pointer border-t border-gray-100 bg-gray-50 py-2 text-center text-[11px] font-semibold text-blue-600 hover:bg-blue-50"
                            >
                              {isFetchingMoreMembers
                                ? "লোড হচ্ছে..."
                                : "আরও দেখুন"}
                            </button>
                          )}
                        </>
                      )}
                    </div>
                  )}
                </div>
              )
            ) : (
              <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                <input
                  type="text"
                  value={guestName}
                  onChange={(e) => setGuestName(e.target.value)}
                  placeholder="গ্রহীতার নাম *"
                  required={borrowerType === "guest"}
                  className="w-full rounded-xl border border-gray-300 px-3.5 py-2 text-xs text-gray-900 focus:border-blue-500 focus:outline-none sm:text-sm"
                />
                <input
                  type="text"
                  value={guestPhone}
                  onChange={(e) => setGuestPhone(e.target.value)}
                  placeholder="মোবাইল নম্বর (ঐচ্ছিক)"
                  className="w-full rounded-xl border border-gray-300 px-3.5 py-2 text-xs text-gray-900 focus:border-blue-500 focus:outline-none sm:text-sm"
                />
              </div>
            )}
          </div>

          {/* Dates & Copies */}
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
            <div>
              <label className="mb-1 block text-xs font-bold text-gray-700">
                ইস্যুর তারিখ
              </label>
              <input
                type="date"
                value={issueDate}
                onChange={(e) => setIssueDate(e.target.value)}
                className="w-full rounded-xl border border-gray-300 px-3 py-2 text-xs text-gray-900 focus:border-blue-500 focus:outline-none"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-bold text-gray-700">
                ফেরত দেওয়ার তারিখ <span className="text-red-500">*</span>
              </label>
              <input
                type="date"
                required
                min={issueDate || undefined}
                value={dueDate}
                onChange={(e) => setDueDate(e.target.value)}
                className="w-full rounded-xl border border-gray-300 px-3 py-2 text-xs text-gray-900 focus:border-blue-500 focus:outline-none"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-bold text-gray-700">
                কপি সংখ্যা
              </label>
              <input
                type="number"
                min={1}
                max={maxCopies}
                value={copiesCount}
                onChange={(e) => setCopiesCount(e.target.value)}
                className="w-full rounded-xl border border-gray-300 px-3 py-2 text-xs text-gray-900 focus:border-blue-500 focus:outline-none"
              />
            </div>
          </div>

          {/* Notes */}
          <div>
            <label className="mb-1 block text-xs font-bold text-gray-700">
              নোট (ঐচ্ছিক)
            </label>
            <textarea
              rows={2}
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="প্রয়োজনীয় কোনো মন্তব্য..."
              className="w-full rounded-xl border border-gray-300 px-3.5 py-2 text-xs text-gray-900 focus:border-blue-500 focus:outline-none sm:text-sm"
            />
          </div>

          <div className="flex items-center justify-end gap-2 border-t border-gray-100 pt-3">
            <button
              type="button"
              onClick={onClose}
              className="cursor-pointer rounded-xl border border-gray-200 bg-white px-4 py-2 text-xs font-semibold text-gray-700 hover:bg-gray-50"
            >
              বাতিল
            </button>
            <button
              type="submit"
              disabled={!canSubmit || isSaving}
              className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl bg-blue-600 px-5 py-2 text-xs font-semibold text-white hover:bg-blue-700 disabled:opacity-50"
            >
              <FaCheck className="h-3 w-3" />
              <span>{isSaving ? "ইস্যু হচ্ছে..." : "বই ইস্যু করুন"}</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default IssueBookModal;
