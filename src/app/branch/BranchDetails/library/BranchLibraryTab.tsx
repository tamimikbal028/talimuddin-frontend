import { useMemo, useState } from "react";
import { useParams } from "react-router-dom";
import {
  FaBook,
  FaPlus,
  FaEdit,
  FaTrash,
  FaSearch,
  FaExclamationTriangle,
} from "react-icons/fa";
import { IoClose } from "react-icons/io5";
import { BsThreeDotsVertical } from "react-icons/bs";
import branchLibraryHooks from "@/hooks/useBranchLibrary";
import useDebouncedValue from "@/hooks/common/useDebouncedValue";
import dropdownHooks from "@/hooks/useDropdown";
import LoadMoreButton from "@/app/shared/Button/LoadMoreButton";
import { toBanglaDigits } from "@/constants/reportLevels";
import confirm from "@/utils/sweetAlert";
import type { BranchLibraryBook } from "@/types";

interface BookCardProps {
  book: BranchLibraryBook;
  onEdit: (book: BranchLibraryBook) => void;
  onDelete: (book: BranchLibraryBook) => void;
}

const BookCard = ({ book, onEdit, onDelete }: BookCardProps) => {
  const {
    isOpen: showMenu,
    openUpward,
    menuRef,
    triggerRef,
    toggle: toggleMenu,
    close: closeMenu,
  } = dropdownHooks.useDropdown();

  return (
    <div className="flex flex-col justify-between rounded-2xl border border-gray-200 bg-white p-4 shadow-2xs transition-all hover:border-blue-200 hover:shadow-sm">
      <div>
        <div className="flex items-start justify-between gap-2">
          <div className="min-w-0 flex-1">
            <h3 className="text-sm font-bold text-gray-900 sm:text-base">
              {book.title}
            </h3>
            {book.author && (
              <p className="mt-0.5 text-xs font-medium text-gray-500">
                লেখক: {book.author}
              </p>
            )}
          </div>

          <div className="flex shrink-0 items-center gap-1.5">
            {book.category && (
              <span className="rounded-full border border-indigo-200 bg-indigo-50 px-2.5 py-0.5 text-[11px] font-semibold text-indigo-700">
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
                  className={`absolute right-0 z-30 w-36 rounded-xl border border-gray-200 bg-white p-1 shadow-lg ${
                    openUpward ? "bottom-full mb-1" : "top-full mt-1"
                  }`}
                >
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
    </div>
  );
};

const BranchLibraryTab = () => {
  const { branchId } = useParams<{ branchId: string }>();
  const [search, setSearch] = useState("");
  const [selectedCategoryId, setSelectedCategoryId] = useState("");
  const [selectedAuthorId, setSelectedAuthorId] = useState("");
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingBook, setEditingBook] = useState<BranchLibraryBook | null>(
    null
  );

  const [title, setTitle] = useState("");
  const [authorId, setAuthorId] = useState("");
  const [categoryId, setCategoryId] = useState("");
  const [description, setDescription] = useState("");

  // Inline creation states inside book modal
  const [isAddingAuthor, setIsAddingAuthor] = useState(false);
  const [newAuthorName, setNewAuthorName] = useState("");
  const [isAddingCategory, setIsAddingCategory] = useState(false);
  const [newCategoryName, setNewCategoryName] = useState("");

  const debouncedSearch = useDebouncedValue(search, 300);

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
    Boolean(selectedAuthorId);

  const clearFilters = () => {
    setSearch("");
    setSelectedCategoryId("");
    setSelectedAuthorId("");
  };

  const openAddModal = () => {
    setEditingBook(null);
    setTitle("");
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

    const payload = {
      title: title.trim(),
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
      {/* Header Card */}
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
                  {toBanglaDigits(totalDocs)} টি বই
                </span>
              </div>
              <p className="text-xs font-medium text-gray-500">
                বইয়ের তালিকা পরিচালনা করুন — এখানকার বইগুলো শিক্ষার্থীর রিপোর্টে
                পাওয়া যাবে
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={openAddModal}
            className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl bg-blue-600 px-4 py-2 text-xs font-semibold text-white shadow-xs transition-colors hover:bg-blue-700"
          >
            <FaPlus className="h-3.5 w-3.5" />
            <span>নতুন বই যোগ করুন</span>
          </button>
        </div>

        {/* Search & Author Filter Row */}
        <div className="mt-4 flex flex-col gap-2.5 sm:flex-row sm:items-center">
          <div className="relative flex-1">
            <FaSearch className="pointer-events-none absolute top-1/2 left-3.5 h-3.5 w-3.5 -translate-y-1/2 text-gray-400" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="বইয়ের নাম, লেখক বা ক্যাটাগরি দিয়ে খুঁজুন..."
              className="w-full rounded-xl border border-gray-300 bg-white py-2 pr-10 pl-9 text-xs text-gray-800 focus:border-blue-500 focus:ring-2 focus:ring-blue-500/15 focus:outline-none sm:text-sm"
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
              className="w-full rounded-xl border border-gray-300 bg-white px-3 py-2 text-xs font-medium text-gray-700 focus:border-blue-500 focus:outline-none sm:w-56 sm:text-sm"
            >
              <option value="">সব লেখক</option>
              {authors.map((a) => (
                <option key={a.id} value={a.id}>
                  {a.name}
                </option>
              ))}
            </select>
          )}
        </div>

        {/* Category Filter Pills */}
        {categories.length > 0 && (
          <div className="mt-3 flex flex-wrap items-center gap-1.5 text-xs">
            <button
              type="button"
              onClick={() => setSelectedCategoryId("")}
              className={`shrink-0 cursor-pointer rounded-lg px-2.5 py-1 text-xs font-semibold transition-all ${
                !selectedCategoryId
                  ? "bg-blue-600 text-white shadow-2xs"
                  : "border border-gray-200 bg-white text-gray-600 hover:bg-gray-100"
              }`}
            >
              সব ক্যাটাগরি
            </button>
            {categories.map((cat) => {
              const isSelected = selectedCategoryId === cat.id;
              return (
                <button
                  key={cat.id}
                  type="button"
                  onClick={() => setSelectedCategoryId(isSelected ? "" : cat.id)}
                  className={`shrink-0 cursor-pointer rounded-lg px-2.5 py-1 text-xs font-semibold transition-all ${
                    isSelected
                      ? "border border-indigo-500 bg-indigo-600 text-white shadow-2xs"
                      : "border border-gray-200 bg-white text-gray-700 hover:border-indigo-300 hover:bg-indigo-50/70 hover:text-indigo-700"
                  }`}
                >
                  {cat.name}
                </button>
              );
            })}
            {(selectedCategoryId || selectedAuthorId) && (
              <button
                type="button"
                onClick={clearFilters}
                className="shrink-0 cursor-pointer rounded-lg border border-gray-200 bg-gray-50 px-2 py-1 text-[11px] font-medium text-gray-500 hover:bg-gray-100 hover:text-gray-700"
              >
                রিসেট
              </button>
            )}
          </div>
        )}
      </div>

      {/* Books List */}
      {isLoading ? (
        <div className="space-y-3 rounded-2xl border border-gray-100 bg-white p-5">
          {[...Array(4)].map((_, i) => (
            <div
              key={i}
              className="h-16 animate-pulse rounded-xl bg-gray-100"
            />
          ))}
        </div>
      ) : isError ? (
        <div className="rounded-2xl border border-red-200 bg-red-50 p-8 text-center">
          <FaExclamationTriangle className="mx-auto mb-2 h-6 w-6 text-red-500" />
          <p className="text-sm font-bold text-red-900">
            লাইব্রেরির বই লোড করা যায়নি
          </p>
        </div>
      ) : books.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-gray-200 bg-white py-12 text-center">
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

      {/* Add / Edit Book Modal */}
      {isModalOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 backdrop-blur-xs"
          onClick={closeModal}
        >
          <div
            className="w-full max-w-lg rounded-2xl border border-gray-200 bg-white shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between border-b border-gray-100 px-5 py-4">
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

            <form onSubmit={handleSubmit} className="space-y-3.5 p-5">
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
                      className="flex-1 rounded-xl border border-blue-300 px-3.5 py-2 text-sm text-gray-900 focus:border-blue-500 focus:outline-none"
                    />
                    <button
                      type="button"
                      onClick={handleCreateAuthor}
                      disabled={isCreatingAuthor || !newAuthorName.trim()}
                      className="cursor-pointer rounded-xl bg-blue-600 px-3.5 py-2 text-xs font-semibold text-white hover:bg-blue-700 disabled:opacity-50"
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
                      className="flex-1 rounded-xl border border-blue-300 px-3.5 py-2 text-sm text-gray-900 focus:border-blue-500 focus:outline-none"
                    />
                    <button
                      type="button"
                      onClick={handleCreateCategory}
                      disabled={isCreatingCategory || !newCategoryName.trim()}
                      className="cursor-pointer rounded-xl bg-blue-600 px-3.5 py-2 text-xs font-semibold text-white hover:bg-blue-700 disabled:opacity-50"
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
    </div>
  );
};

export default BranchLibraryTab;
