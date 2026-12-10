import { useMemo, useState } from "react";
import { NavLink, Navigate, Route, Routes, useParams } from "react-router-dom";
import {
  FaBook,
  FaBookOpen,
  FaPlus,
  FaEdit,
  FaTrash,
  FaSearch,
  FaExclamationTriangle,
  FaMapMarkerAlt,
  FaTag,
  FaClipboardList,
  FaWallet,
} from "react-icons/fa";
import { IoClose } from "react-icons/io5";
import { BsThreeDotsVertical } from "react-icons/bs";
import branchLibraryHooks from "@/hooks/useBranchLibrary";
import useDebouncedValue from "@/hooks/common/useDebouncedValue";
import dropdownHooks from "@/hooks/useDropdown";
import LoadMoreButton from "@/app/shared/Button/LoadMoreButton";
import { toBanglaDigits } from "@/constants/reportLevels";
import confirm from "@/utils/sweetAlert";
import IssueBookModal from "./IssueBookModal";
import LibraryIssuesView from "./LibraryIssuesView";
import BranchFinanceTab from "../finance/BranchFinanceTab";
import type { BranchLibraryBook } from "@/types";

interface BookCardProps {
  book: BranchLibraryBook;
  onIssue: (book: BranchLibraryBook) => void;
  onViewIssues: (book: BranchLibraryBook, status: "ISSUED" | "LOST") => void;
  onEdit: (book: BranchLibraryBook) => void;
  onDelete: (book: BranchLibraryBook) => void;
}

const BookCard = ({
  book,
  onIssue,
  onViewIssues,
  onEdit,
  onDelete,
}: BookCardProps) => {
  const {
    isOpen: showMenu,
    openUpward,
    menuRef,
    triggerRef,
    toggle: toggleMenu,
    close: closeMenu,
  } = dropdownHooks.useDropdown();

  const hasAvailable = book.available_copies > 0;
  const issuedCopies = Math.max(
    0,
    book.total_copies - book.available_copies - book.lost_copies
  );

  return (
    <div className="flex flex-col justify-between rounded-2xl border border-gray-200 bg-white p-4 shadow-2xs transition-all hover:border-blue-200 hover:shadow-sm">
      <div>
        <div className="flex items-start justify-between gap-2">
          <div className="min-w-0 flex-1">
            <div className="flex flex-wrap items-center gap-1.5">
              <h3 className="text-sm font-bold text-gray-900 sm:text-base">
                {book.title}
              </h3>
              {book.book_code && (
                <span className="rounded-md bg-gray-100 px-2 py-0.5 text-[11px] font-semibold text-gray-600">
                  {book.book_code}
                </span>
              )}
            </div>
            {book.author && (
              <p className="mt-0.5 text-xs font-medium text-gray-500">
                লেখক: {book.author}
              </p>
            )}
          </div>

          <div className="flex shrink-0 items-center gap-1.5">
            {book.category && (
              <span className="max-w-28 truncate rounded-full border border-indigo-200 bg-indigo-50 px-2.5 py-0.5 text-[11px] font-semibold text-indigo-700 sm:max-w-44">
                {book.category}
              </span>
            )}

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
                  className={`absolute right-0 z-30 w-40 rounded-xl border border-gray-200 bg-white p-1 shadow-lg ${
                    openUpward ? "bottom-full mb-1" : "top-full mt-1"
                  }`}
                >
                  {hasAvailable && (
                    <button
                      type="button"
                      onClick={() => {
                        closeMenu();
                        onIssue(book);
                      }}
                      className="flex w-full cursor-pointer items-center gap-2 rounded-lg px-2.5 py-1.5 text-left text-xs font-semibold text-emerald-700 transition-colors hover:bg-emerald-50"
                    >
                      <FaBookOpen className="h-3 w-3" />
                      <span>বই ইস্যু করুন</span>
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={() => {
                      closeMenu();
                      onEdit(book);
                    }}
                    className="flex w-full cursor-pointer items-center gap-2 rounded-lg px-2.5 py-1.5 text-left text-xs font-semibold text-gray-700 transition-colors hover:bg-gray-100"
                  >
                    <FaEdit className="h-3 w-3 text-blue-600" />
                    <span>এডিট</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      closeMenu();
                      onDelete(book);
                    }}
                    className="flex w-full cursor-pointer items-center gap-2 rounded-lg px-2.5 py-1.5 text-left text-xs font-semibold text-red-600 transition-colors hover:bg-red-50"
                  >
                    <FaTrash className="h-3 w-3" />
                    <span>ডিলিট</span>
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>

        {book.description && (
          <p className="mt-2 line-clamp-2 text-xs text-gray-600">
            {book.description}
          </p>
        )}
      </div>

      {/* Stock, Price & Shelf Location Footer */}
      <div className="mt-3 flex flex-wrap items-center gap-2 border-t border-gray-100 pt-2.5 text-[11px] font-semibold">
        <span
          className={`rounded-full border px-2 py-0.5 ${
            hasAvailable
              ? "border-emerald-200 bg-emerald-50 text-emerald-700"
              : "border-red-200 bg-red-50 text-red-700"
          }`}
        >
          উপলব্ধ: {toBanglaDigits(book.available_copies)}/
          {toBanglaDigits(book.total_copies)} টি
        </span>

        {issuedCopies > 0 && (
          <button
            type="button"
            onClick={() => onViewIssues(book, "ISSUED")}
            className="cursor-pointer rounded-full border border-blue-200 bg-blue-50 px-2 py-0.5 text-blue-700 transition-colors hover:bg-blue-100"
            title="ইস্যুকৃত বইয়ের তালিকা দেখুন"
          >
            ইস্যুকৃত: {toBanglaDigits(issuedCopies)} টি
          </button>
        )}

        {book.lost_copies > 0 && (
          <button
            type="button"
            onClick={() => onViewIssues(book, "LOST")}
            className="cursor-pointer rounded-full border border-amber-200 bg-amber-50 px-2 py-0.5 text-amber-800 transition-colors hover:bg-amber-100"
            title="হারানো বইয়ের তালিকা দেখুন"
          >
            হারানো: {toBanglaDigits(book.lost_copies)} টি
          </button>
        )}

        {book.price > 0 && (
          <span className="inline-flex items-center gap-1 rounded-full border border-gray-200 bg-gray-50 px-2 py-0.5 text-gray-700">
            <FaTag className="h-2.5 w-2.5 text-gray-400" />
            <span>মূল্য: {toBanglaDigits(book.price)}</span>
          </span>
        )}

        {book.shelf_location && (
          <span className="inline-flex items-center gap-1 text-gray-500">
            <FaMapMarkerAlt className="h-2.5 w-2.5 text-blue-500" />
            <span>{book.shelf_location}</span>
          </span>
        )}
      </div>
    </div>
  );
};

const BranchLibraryTab = () => {
  const { branchId } = useParams<{ branchId: string }>();
  const baseLibraryUrl = `/branch/branches/${branchId}/library`;

  const [search, setSearch] = useState("");
  const [selectedCategoryId, setSelectedCategoryId] = useState("");
  const [selectedAuthorId, setSelectedAuthorId] = useState("");
  const [selectedAvailability, setSelectedAvailability] = useState("");

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingBook, setEditingBook] = useState<BranchLibraryBook | null>(
    null
  );
  const [issueModalBook, setIssueModalBook] = useState<
    BranchLibraryBook | null | undefined
  >(undefined);
  const [bookIssuesModal, setBookIssuesModal] = useState<{
    book: BranchLibraryBook;
    status: "ISSUED" | "LOST";
  } | null>(null);

  const [title, setTitle] = useState("");
  const [bookCode, setBookCode] = useState("");
  const [shelfLocation, setShelfLocation] = useState("");
  const [price, setPrice] = useState("0");
  const [totalCopies, setTotalCopies] = useState("1");
  const [authorId, setAuthorId] = useState("");
  const [categoryId, setCategoryId] = useState("");
  const [description, setDescription] = useState("");

  // Inline creation states inside book modal
  const [isAddingAuthor, setIsAddingAuthor] = useState(false);
  const [newAuthorName, setNewAuthorName] = useState("");
  const [isAddingCategory, setIsAddingCategory] = useState(false);
  const [newCategoryName, setNewCategoryName] = useState("");

  const debouncedSearch = useDebouncedValue(search, 300);

  const { data: summaryData } = branchLibraryHooks.useBranchLibrarySummary(
    branchId as string
  );

  const {
    data: booksData,
    isLoading,
    isError,
    fetchNextPage,
    hasNextPage,
    isFetchingNextPage,
  } = branchLibraryHooks.useBranchBooks(branchId as string, {
    search: debouncedSearch,
    category_id: selectedCategoryId,
    author_id: selectedAuthorId,
    availability: selectedAvailability,
  });

  const { data: categoriesData } =
    branchLibraryHooks.useBranchLibraryCategories(branchId as string);
  const { data: authorsData } = branchLibraryHooks.useBranchLibraryAuthors(
    branchId as string
  );

  const { mutate: createCategory, isPending: isCreatingCategory } =
    branchLibraryHooks.useCreateBranchLibraryCategory(branchId as string);
  const { mutate: createAuthor, isPending: isCreatingAuthor } =
    branchLibraryHooks.useCreateBranchLibraryAuthor(branchId as string);

  const { mutate: createBook, isPending: isCreating } =
    branchLibraryHooks.useCreateBranchBook(branchId as string);
  const { mutate: updateBook, isPending: isUpdating } =
    branchLibraryHooks.useUpdateBranchBook(branchId as string);
  const { mutate: deleteBook } = branchLibraryHooks.useDeleteBranchBook(
    branchId as string
  );

  const summary = summaryData?.data?.summary;
  const books = useMemo(
    () => booksData?.pages.flatMap((page) => page.data.books) ?? [],
    [booksData]
  );
  const totalDocs =
    booksData?.pages[0]?.data?.pagination?.totalDocs ?? books.length;
  const categories = useMemo(
    () => categoriesData?.data?.categories ?? [],
    [categoriesData]
  );
  const authors = useMemo(
    () => authorsData?.data?.authors ?? [],
    [authorsData]
  );

  const hasActiveFilters =
    Boolean(search.trim()) ||
    Boolean(selectedCategoryId) ||
    Boolean(selectedAuthorId) ||
    Boolean(selectedAvailability);

  const clearFilters = () => {
    setSearch("");
    setSelectedCategoryId("");
    setSelectedAuthorId("");
    setSelectedAvailability("");
  };

  const openAddModal = () => {
    setEditingBook(null);
    setTitle("");
    setBookCode("");
    setShelfLocation("");
    setPrice("0");
    setTotalCopies("1");
    setAuthorId("");
    setCategoryId("");
    setDescription("");
    setIsAddingAuthor(false);
    setNewAuthorName("");
    setIsAddingCategory(false);
    setNewCategoryName("");
    setIsModalOpen(true);
  };

  const openEditModal = (book: BranchLibraryBook) => {
    setEditingBook(book);
    setTitle(book.title || "");
    setBookCode(book.book_code || "");
    setShelfLocation(book.shelf_location || "");
    setPrice(String(book.price ?? 0));
    setTotalCopies(String(book.total_copies ?? 1));
    setAuthorId(book.author_id || "");
    setCategoryId(book.category_id || "");
    setDescription(book.description || "");
    setIsAddingAuthor(false);
    setNewAuthorName("");
    setIsAddingCategory(false);
    setNewCategoryName("");
    setIsModalOpen(true);
  };

  const closeModal = () => {
    setIsModalOpen(false);
    setEditingBook(null);
    setIsAddingAuthor(false);
    setNewAuthorName("");
    setIsAddingCategory(false);
    setNewCategoryName("");
  };

  const handleCreateAuthor = () => {
    const trimmed = newAuthorName.trim();
    if (!trimmed) return;
    createAuthor(trimmed, {
      onSuccess: (res) => {
        const createdAuthor = res.data?.author;
        if (createdAuthor?.id) {
          setAuthorId(createdAuthor.id);
        }
        setNewAuthorName("");
        setIsAddingAuthor(false);
      },
    });
  };

  const handleCreateCategory = () => {
    const trimmed = newCategoryName.trim();
    if (!trimmed) return;
    createCategory(trimmed, {
      onSuccess: (res) => {
        const createdCat = res.data?.category;
        if (createdCat?.id) {
          setCategoryId(createdCat.id);
        }
        setNewCategoryName("");
        setIsAddingCategory(false);
      },
    });
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) return;

    const parsedCopies = Math.max(0, Number.parseInt(totalCopies || "0", 10) || 0);
    const parsedPrice = Math.max(0, Number.parseFloat(price || "0") || 0);

    const payload = {
      title: title.trim(),
      book_code: bookCode.trim(),
      shelf_location: shelfLocation.trim(),
      price: parsedPrice,
      total_copies: parsedCopies,
      author_id: authorId || null,
      category_id: categoryId || null,
      description: description.trim(),
    };

    if (editingBook) {
      updateBook(
        { bookId: editingBook.id, data: payload },
        { onSuccess: closeModal }
      );
    } else {
      createBook(payload, { onSuccess: closeModal });
    }
  };

  const handleDelete = async (book: BranchLibraryBook) => {
    const ok = await confirm({
      title: "বই ডিলিট করবেন?",
      text: `"${book.title}" বইটি লাইব্রেরি থেকে ডিলিট করা হবে।`,
      confirmButtonText: "হ্যাঁ, ডিলিট করুন",
      icon: "warning",
    });

    if (ok) {
      deleteBook(book.id);
    }
  };

  return (
    <div className="space-y-4 pb-8">
      {/* Header & Summary Card */}
      <div className="rounded-2xl border border-gray-200 bg-white p-4 shadow-xs sm:p-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl border border-blue-300 bg-blue-50">
              <FaBook className="h-5 w-5 text-blue-600" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h1 className="text-base font-bold text-gray-950 sm:text-lg">
                  লাইব্রেরি
                </h1>
                <span className="rounded-full border border-blue-200 bg-blue-50 px-2 py-0.5 text-xs font-bold text-blue-700">
                  {toBanglaDigits(summary?.totalBooks ?? totalDocs)} টি বই
                </span>
              </div>
              <p className="text-xs font-medium text-gray-500">
                বইয়ের স্টক, অবস্থান এবং ইস্যু/ফেরত পরিচালনা করুন
              </p>
            </div>
          </div>

          <div className="flex w-full flex-wrap items-center gap-2 sm:w-auto">
            <button
              type="button"
              onClick={() => setIssueModalBook(null)}
              className="inline-flex flex-1 cursor-pointer items-center justify-center gap-1.5 rounded-xl border border-emerald-200 bg-emerald-50 px-3.5 py-2 text-xs font-semibold text-emerald-700 transition-colors hover:bg-emerald-100 sm:flex-initial"
            >
              <FaBookOpen className="h-3.5 w-3.5" />
              <span>বই ইস্যু করুন</span>
            </button>
            <button
              type="button"
              onClick={openAddModal}
              className="inline-flex flex-1 cursor-pointer items-center justify-center gap-1.5 rounded-xl bg-blue-600 px-4 py-2 text-xs font-semibold text-white shadow-xs transition-colors hover:bg-blue-700 sm:flex-initial"
            >
              <FaPlus className="h-3.5 w-3.5" />
              <span>নতুন বই যোগ করুন</span>
            </button>
          </div>
        </div>

        {/* Summary Strip */}
        {summary && (
          <div className="mt-4 grid grid-cols-1 gap-2.5 min-[360px]:grid-cols-2 sm:grid-cols-3 lg:grid-cols-5">
            <div className="rounded-xl border border-gray-200/80 bg-gray-50/70 px-3 py-2">
              <p className="text-[11px] font-semibold text-gray-500">মোট কপি</p>
              <p className="mt-0.5 text-sm font-bold text-gray-900">
                {toBanglaDigits(summary.totalCopies)} টি
              </p>
            </div>
            <div className="rounded-xl border border-emerald-200/80 bg-emerald-50/50 px-3 py-2">
              <p className="text-[11px] font-semibold text-emerald-700">
                উপলব্ধ কপি
              </p>
              <p className="mt-0.5 text-sm font-bold text-emerald-800">
                {toBanglaDigits(summary.availableCopies)} টি
              </p>
            </div>
            <div className="rounded-xl border border-blue-200/80 bg-blue-50/50 px-3 py-2">
              <p className="text-[11px] font-semibold text-blue-700">
                ইস্যুকৃত কপি
              </p>
              <p className="mt-0.5 text-sm font-bold text-blue-800">
                {toBanglaDigits(summary.issuedCopies)} টি
              </p>
            </div>
            <div className="rounded-xl border border-red-200/80 bg-red-50/50 px-3 py-2">
              <p className="text-[11px] font-semibold text-red-700">
                সময় পেরোনো
              </p>
              <p className="mt-0.5 text-sm font-bold text-red-800">
                {toBanglaDigits(summary.overdueIssuesCount)} টি
              </p>
            </div>
            <div className="col-span-1 rounded-xl border border-amber-200/80 bg-amber-50/50 px-3 py-2 min-[360px]:col-span-2 sm:col-span-1">
              <p className="text-[11px] font-semibold text-amber-800">
                হারানো কপি
              </p>
              <p className="mt-0.5 text-sm font-bold text-amber-900">
                {toBanglaDigits(summary.lostCopies)} টি
              </p>
            </div>
          </div>
        )}

        {/* Sub-tabs */}
        <div className="hide-scrollbar mt-4 flex items-center gap-1.5 overflow-x-auto border-t border-gray-100 pt-3">
          {(
            [
              { path: "books", label: "বইয়ের তালিকা", icon: FaBook, end: true },
              {
                path: "issues",
                label: "ইস্যু ও ফেরত",
                icon: FaClipboardList,
                end: true,
              },
              { path: "finances", label: "ফিন্যান্স", icon: FaWallet, end: false },
            ] as const
          ).map((tab) => {
            const Icon = tab.icon;
            return (
              <NavLink
                key={tab.path}
                to={`${baseLibraryUrl}/${tab.path}`}
                end={tab.end}
                className={({ isActive }) =>
                  `flex flex-1 items-center justify-center gap-1.5 rounded-xl border px-2.5 py-2 text-xs font-bold whitespace-nowrap transition-all sm:gap-2 sm:px-4 sm:text-sm ${
                    isActive
                      ? "border-blue-200 bg-blue-50 text-blue-700"
                      : "border-transparent text-gray-600 hover:bg-gray-50 hover:text-gray-900"
                  }`
                }
              >
                <Icon className="h-3.5 w-3.5 shrink-0" />
                <span>{tab.label}</span>
              </NavLink>
            );
          })}
        </div>
      </div>

      {/* Sub-tab Routes */}
      <Routes>
        <Route
          index
          element={<Navigate to={`${baseLibraryUrl}/books`} replace />}
        />
        <Route
          path="books"
          element={
            <>
          {/* Books Search & Filters Card */}
          <div className="rounded-2xl border border-gray-200 bg-white p-4 shadow-2xs">
            <div className="flex flex-col gap-2.5 sm:flex-row sm:items-center">
              <div className="relative flex-1">
                <FaSearch className="pointer-events-none absolute top-1/2 left-3.5 h-3.5 w-3.5 -translate-y-1/2 text-gray-400" />
                <input
                  type="text"
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder="বইয়ের নাম, কোড, তাক, লেখক বা ক্যাটাগরি দিয়ে খুঁজুন..."
                  className="w-full rounded-xl border border-gray-300 bg-white py-2 pr-14 pl-9 text-xs text-gray-800 focus:border-blue-500 focus:ring-2 focus:ring-blue-500/15 focus:outline-none sm:text-sm"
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

              {authors.length > 0 && (
                <select
                  value={selectedAuthorId}
                  onChange={(e) => setSelectedAuthorId(e.target.value)}
                  className="w-full rounded-xl border border-gray-300 bg-white px-3 py-2 text-xs font-medium text-gray-700 focus:border-blue-500 focus:outline-none sm:w-44 sm:text-sm"
                >
                  <option value="">সকল লেখক</option>
                  {authors.map((a) => (
                    <option key={a.id} value={a.id}>
                      {a.name}
                    </option>
                  ))}
                </select>
              )}

              <select
                value={selectedAvailability}
                onChange={(e) => setSelectedAvailability(e.target.value)}
                className="w-full rounded-xl border border-gray-300 bg-white px-3 py-2 text-xs font-medium text-gray-700 focus:border-blue-500 focus:outline-none sm:w-40 sm:text-sm"
              >
                <option value="">সব স্টক</option>
                <option value="available">শুধু উপলব্ধ</option>
                <option value="out_of_stock">স্টক শেষ</option>
                <option value="lost">হারানো আছে</option>
              </select>
            </div>

            {categories.length > 0 && (
              <div className="mt-3 flex flex-wrap items-center gap-1.5">
                <span className="mr-1 text-[11px] font-bold text-gray-500">
                  ক্যাটাগরি:
                </span>
                <button
                  type="button"
                  onClick={() => setSelectedCategoryId("")}
                  className={`cursor-pointer rounded-full border px-3 py-1 text-xs font-semibold transition-colors ${
                    selectedCategoryId === ""
                      ? "border-blue-600 bg-blue-600 text-white"
                      : "border-gray-200 bg-gray-50 text-gray-700 hover:bg-gray-100"
                  }`}
                >
                  সকল
                </button>
                {categories.map((cat) => (
                  <button
                    key={cat.id}
                    type="button"
                    onClick={() =>
                      setSelectedCategoryId((prev) =>
                        prev === cat.id ? "" : cat.id
                      )
                    }
                    className={`cursor-pointer rounded-full border px-3 py-1 text-xs font-semibold transition-colors ${
                      selectedCategoryId === cat.id
                        ? "border-indigo-600 bg-indigo-600 text-white"
                        : "border-gray-200 bg-gray-50 text-gray-700 hover:bg-gray-100"
                    }`}
                  >
                    {cat.name}
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Book List */}
          {isLoading ? (
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              {[1, 2, 3, 4].map((i) => (
                <div
                  key={i}
                  className="h-32 animate-pulse rounded-2xl border border-gray-200 bg-white p-4"
                />
              ))}
            </div>
          ) : isError ? (
            <div className="rounded-2xl border border-red-200 bg-red-50 p-6 text-center text-sm text-red-700">
              <FaExclamationTriangle className="mx-auto mb-2 h-6 w-6" />
              লাইব্রেরির বই লোড করতে সমস্যা হয়েছে।
            </div>
          ) : books.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-gray-300 bg-white p-10 text-center text-gray-500">
              <FaBook className="mx-auto mb-2.5 h-10 w-10 text-gray-300" />
              <p className="text-sm font-semibold text-gray-600">
                {hasActiveFilters
                  ? "খোঁজার সাথে মিলিয়ে কোনো বই পাওয়া যায়নি"
                  : "লাইব্রেরিতে এখনো কোনো বই যোগ করা হয়নি"}
              </p>
              {hasActiveFilters ? (
                <button
                  type="button"
                  onClick={clearFilters}
                  className="mt-3 inline-flex cursor-pointer items-center gap-1.5 rounded-xl border border-gray-300 bg-white px-3.5 py-1.5 text-xs font-semibold text-gray-700 hover:bg-gray-50"
                >
                  ফিল্টার ক্লিয়ার
                </button>
              ) : (
                <button
                  type="button"
                  onClick={openAddModal}
                  className="mt-3 inline-flex cursor-pointer items-center gap-1.5 rounded-xl bg-blue-600 px-4 py-2 text-xs font-semibold text-white hover:bg-blue-700"
                >
                  <FaPlus className="h-3 w-3" />
                  <span>প্রথম বই যোগ করুন</span>
                </button>
              )}
            </div>
          ) : (
            <div className="space-y-4">
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                {books.map((book) => (
                  <BookCard
                    key={book.id}
                    book={book}
                    onIssue={(b) => setIssueModalBook(b)}
                    onViewIssues={(b, status) =>
                      setBookIssuesModal({ book: b, status })
                    }
                    onEdit={openEditModal}
                    onDelete={handleDelete}
                  />
                ))}
              </div>

                {hasNextPage && (
                <LoadMoreButton
                  onClick={() => fetchNextPage()}
                  isLoading={isFetchingNextPage}
                  label="আরও বই লোড করুন"
                  loadingLabel="বই লোড হচ্ছে..."
                />
              )}
            </div>
          )}
            </>
          }
        />
        <Route
          path="issues"
          element={
            <LibraryIssuesView
              branchId={branchId as string}
              onOpenIssueModal={() => setIssueModalBook(null)}
            />
          }
        />
        <Route path="finances/*" element={<BranchFinanceTab scope="LIBRARY" />} />
        <Route
          path="*"
          element={<Navigate to={`${baseLibraryUrl}/books`} replace />}
        />
      </Routes>

      {/* Add / Edit Book Modal */}
      {isModalOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-3 backdrop-blur-xs sm:p-4"
          onClick={closeModal}
        >
          <div
            className="flex max-h-[92vh] w-full max-w-lg flex-col overflow-hidden rounded-2xl border border-gray-200 bg-white shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between border-b border-gray-100 px-4 py-3 sm:px-5 sm:py-4">
              <h2 className="text-base font-bold text-gray-900">
                {editingBook ? "বইয়ের তথ্য এডিট করুন" : "নতুন বই যোগ করুন"}
              </h2>
              <button
                type="button"
                onClick={closeModal}
                className="rounded-lg p-1 text-gray-400 hover:bg-gray-100 hover:text-gray-600"
              >
                <IoClose className="h-5 w-5" />
              </button>
            </div>

            <form
              onSubmit={handleSubmit}
              className="flex-1 space-y-3.5 overflow-y-auto p-4 sm:p-5"
            >
              <div>
                <label className="mb-1 block text-xs font-bold text-gray-700">
                  বইয়ের নাম <span className="text-red-500">*</span>
                </label>
                <input
                  type="text"
                  required
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="যেমন: আদর্শ জীবন গঠন"
                  className="w-full rounded-xl border border-gray-300 px-3.5 py-2 text-sm text-gray-900 focus:border-blue-500 focus:outline-none"
                />
              </div>

              {/* Book Code & Shelf Location */}
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <div>
                  <label className="mb-1 block text-xs font-bold text-gray-700">
                    বই কোড (ঐচ্ছিক)
                  </label>
                  <input
                    type="text"
                    value={bookCode}
                    onChange={(e) => setBookCode(e.target.value)}
                    placeholder="যেমন: LIB-001"
                    className="w-full rounded-xl border border-gray-300 px-3.5 py-2 text-sm text-gray-900 focus:border-blue-500 focus:outline-none"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-bold text-gray-700">
                    তাক / আলমারি অবস্থান (ঐচ্ছিক)
                  </label>
                  <input
                    type="text"
                    value={shelfLocation}
                    onChange={(e) => setShelfLocation(e.target.value)}
                    placeholder="যেমন: আলমারি-১, তাক-২"
                    className="w-full rounded-xl border border-gray-300 px-3.5 py-2 text-sm text-gray-900 focus:border-blue-500 focus:outline-none"
                  />
                </div>
              </div>

              {/* Total Copies & Price */}
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <div>
                  <label className="mb-1 block text-xs font-bold text-gray-700">
                    মোট কপি সংখ্যা
                  </label>
                  <input
                    type="number"
                    min={0}
                    max={10000}
                    value={totalCopies}
                    onChange={(e) => setTotalCopies(e.target.value)}
                    className="w-full rounded-xl border border-gray-300 px-3.5 py-2 text-sm text-gray-900 focus:border-blue-500 focus:outline-none"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-bold text-gray-700">
                    বইয়ের মূল্য
                  </label>
                  <input
                    type="number"
                    min={0}
                    step="any"
                    value={price}
                    onChange={(e) => setPrice(e.target.value)}
                    placeholder="যেমন: ১৫০"
                    className="w-full rounded-xl border border-gray-300 px-3.5 py-2 text-sm text-gray-900 focus:border-blue-500 focus:outline-none"
                  />
                </div>
              </div>

              {/* Author Dropdown + Inline Create */}
              <div>
                <div className="mb-1 flex items-center justify-between">
                  <label className="block text-xs font-bold text-gray-700">
                    লেখক (ঐচ্ছিক)
                  </label>
                  <button
                    type="button"
                    onClick={() => setIsAddingAuthor((prev) => !prev)}
                    className={`inline-flex cursor-pointer items-center gap-1 text-[11px] font-semibold ${
                      isAddingAuthor
                        ? "text-red-600 hover:text-red-700"
                        : "text-blue-600 hover:text-blue-700"
                    }`}
                  >
                    {isAddingAuthor ? (
                      <>
                        <IoClose className="h-3.5 w-3.5" />
                        <span>বাতিল</span>
                      </>
                    ) : (
                      <>
                        <FaPlus className="h-2.5 w-2.5" />
                        <span>নতুন লেখক তৈরি করুন</span>
                      </>
                    )}
                  </button>
                </div>

                {isAddingAuthor ? (
                  <div className="flex items-center gap-2">
                    <input
                      type="text"
                      value={newAuthorName}
                      onChange={(e) => setNewAuthorName(e.target.value)}
                      placeholder="নতুন লেখকের নাম লিখুন..."
                      className="min-w-0 flex-1 rounded-xl border border-blue-300 px-3.5 py-2 text-sm text-gray-900 focus:border-blue-500 focus:outline-none"
                    />
                    <button
                      type="button"
                      onClick={handleCreateAuthor}
                      disabled={isCreatingAuthor || !newAuthorName.trim()}
                      className="shrink-0 cursor-pointer rounded-xl bg-blue-600 px-3.5 py-2 text-xs font-semibold text-white hover:bg-blue-700 disabled:opacity-50"
                    >
                      {isCreatingAuthor ? "তৈরি হচ্ছে..." : "যোগ"}
                    </button>
                  </div>
                ) : (
                  <select
                    value={authorId}
                    onChange={(e) => setAuthorId(e.target.value)}
                    className="w-full rounded-xl border border-gray-300 bg-white px-3.5 py-2 text-sm text-gray-900 focus:border-blue-500 focus:outline-none"
                  >
                    <option value="">লেখক নির্বাচন করুন</option>
                    {authors.map((a) => (
                      <option key={a.id} value={a.id}>
                        {a.name}
                      </option>
                    ))}
                  </select>
                )}
              </div>

              {/* Category Dropdown + Inline Create */}
              <div>
                <div className="mb-1 flex items-center justify-between">
                  <label className="block text-xs font-bold text-gray-700">
                    ক্যাটাগরি (ঐচ্ছিক)
                  </label>
                  <button
                    type="button"
                    onClick={() => setIsAddingCategory((prev) => !prev)}
                    className={`inline-flex cursor-pointer items-center gap-1 text-[11px] font-semibold ${
                      isAddingCategory
                        ? "text-red-600 hover:text-red-700"
                        : "text-blue-600 hover:text-blue-700"
                    }`}
                  >
                    {isAddingCategory ? (
                      <>
                        <IoClose className="h-3.5 w-3.5" />
                        <span>বাতিল</span>
                      </>
                    ) : (
                      <>
                        <FaPlus className="h-2.5 w-2.5" />
                        <span>নতুন ক্যাটাগরি তৈরি করুন</span>
                      </>
                    )}
                  </button>
                </div>

                {isAddingCategory ? (
                  <div className="flex items-center gap-2">
                    <input
                      type="text"
                      value={newCategoryName}
                      onChange={(e) => setNewCategoryName(e.target.value)}
                      placeholder="নতুন ক্যাটাগরির নাম লিখুন..."
                      className="min-w-0 flex-1 rounded-xl border border-blue-300 px-3.5 py-2 text-sm text-gray-900 focus:border-blue-500 focus:outline-none"
                    />
                    <button
                      type="button"
                      onClick={handleCreateCategory}
                      disabled={isCreatingCategory || !newCategoryName.trim()}
                      className="shrink-0 cursor-pointer rounded-xl bg-blue-600 px-3.5 py-2 text-xs font-semibold text-white hover:bg-blue-700 disabled:opacity-50"
                    >
                      {isCreatingCategory ? "তৈরি হচ্ছে..." : "যোগ"}
                    </button>
                  </div>
                ) : (
                  <select
                    value={categoryId}
                    onChange={(e) => setCategoryId(e.target.value)}
                    className="w-full rounded-xl border border-gray-300 bg-white px-3.5 py-2 text-sm text-gray-900 focus:border-blue-500 focus:outline-none"
                  >
                    <option value="">ক্যাটাগরি নির্বাচন করুন</option>
                    {categories.map((cat) => (
                      <option key={cat.id} value={cat.id}>
                        {cat.name}
                      </option>
                    ))}
                  </select>
                )}
              </div>

              <div>
                <label className="mb-1 block text-xs font-bold text-gray-700">
                  সংক্ষিপ্ত বিবরণ (ঐচ্ছিক)
                </label>
                <textarea
                  rows={2}
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  placeholder="বই সম্পর্কে কিছু তথ্য..."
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
                  disabled={isCreating || isUpdating || !title.trim()}
                  className="cursor-pointer rounded-xl bg-blue-600 px-5 py-2 text-xs font-semibold text-white hover:bg-blue-700 disabled:opacity-50"
                >
                  {isCreating || isUpdating
                    ? "সংরক্ষণ হচ্ছে..."
                    : editingBook
                      ? "আপডেট করুন"
                      : "যোগ করুন"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Issue Book Modal */}
      <IssueBookModal
        isOpen={issueModalBook !== undefined}
        onClose={() => setIssueModalBook(undefined)}
        branchId={branchId as string}
        preselectedBook={issueModalBook ?? null}
      />

      {/* Book Specific Issues / Lost Modal */}
      {bookIssuesModal && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-3 backdrop-blur-xs sm:p-4"
          onClick={() => setBookIssuesModal(null)}
        >
          <div
            className="flex max-h-[90vh] w-full max-w-3xl flex-col overflow-hidden rounded-2xl border border-gray-200 bg-gray-50 shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between gap-3 border-b border-gray-200 bg-white px-4 py-3 sm:px-5 sm:py-4">
              <div className="min-w-0">
                <div className="flex flex-wrap items-center gap-2">
                  <h2 className="truncate text-sm font-bold text-gray-900 sm:text-base">
                    {bookIssuesModal.book.title}
                  </h2>
                  {bookIssuesModal.book.book_code && (
                    <span className="rounded-md bg-gray-100 px-2 py-0.5 text-[11px] font-semibold text-gray-600">
                      {bookIssuesModal.book.book_code}
                    </span>
                  )}
                </div>
                <p className="mt-0.5 text-xs font-medium text-gray-500">
                  {bookIssuesModal.status === "LOST"
                    ? "এই বইয়ের হারানো রেকর্ড"
                    : "এই বইয়ের ইস্যুকৃত রেকর্ড"}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setBookIssuesModal(null)}
                className="shrink-0 cursor-pointer rounded-lg p-1 text-gray-400 hover:bg-gray-100 hover:text-gray-600"
              >
                <IoClose className="h-5 w-5" />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto p-4 sm:p-5">
              <LibraryIssuesView
                key={`${bookIssuesModal.book.id}-${bookIssuesModal.status}`}
                branchId={branchId as string}
                bookId={bookIssuesModal.book.id}
                initialStatus={bookIssuesModal.status}
              />
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default BranchLibraryTab;
