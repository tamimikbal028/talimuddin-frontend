import { useState } from "react";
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
import branchLibraryHooks from "@/hooks/useBranchLibrary";
import { toBanglaDigits } from "@/constants/reportLevels";
import confirm from "@/utils/sweetAlert";
import type { BranchLibraryBook } from "@/types";

const BranchLibraryTab = () => {
  const { branchId } = useParams<{ branchId: string }>();
  const [search, setSearch] = useState("");
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingBook, setEditingBook] = useState<BranchLibraryBook | null>(
    null
  );

  const [title, setTitle] = useState("");
  const [author, setAuthor] = useState("");
  const [category, setCategory] = useState("");
  const [description, setDescription] = useState("");

  const {
    data: booksData,
    isLoading,
    isError,
  } = branchLibraryHooks.useBranchBooks(branchId as string, search);

  const { mutate: createBook, isPending: isCreating } =
    branchLibraryHooks.useCreateBranchBook(branchId as string);
  const { mutate: updateBook, isPending: isUpdating } =
    branchLibraryHooks.useUpdateBranchBook(branchId as string);
  const { mutate: deleteBook } = branchLibraryHooks.useDeleteBranchBook(
    branchId as string
  );

  const books = booksData?.data?.books ?? [];

  const openAddModal = () => {
    setEditingBook(null);
    setTitle("");
    setAuthor("");
    setCategory("");
    setDescription("");
    setIsModalOpen(true);
  };

  const openEditModal = (book: BranchLibraryBook) => {
    setEditingBook(book);
    setTitle(book.title || "");
    setAuthor(book.author || "");
    setCategory(book.category || "");
    setDescription(book.description || "");
    setIsModalOpen(true);
  };

  const closeModal = () => {
    setIsModalOpen(false);
    setEditingBook(null);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) return;

    const payload = {
      title: title.trim(),
      author: author.trim(),
      category: category.trim(),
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
      title: "বই মুছে ফেলবেন?",
      text: `"${book.title}" বইটি লাইব্রেরি থেকে মুছে ফেলা হবে।`,
      confirmButtonText: "হ্যাঁ, মুছে ফেলুন",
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
                  {toBanglaDigits(books.length)} টি বই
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

        {/* Search */}
        <div className="relative mt-4">
          <FaSearch className="pointer-events-none absolute top-1/2 left-3.5 h-3.5 w-3.5 -translate-y-1/2 text-gray-400" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="বইয়ের নাম, লেখক বা বিষয় দিয়ে খুঁজুন..."
            className="w-full rounded-xl border border-gray-300 bg-white py-2 pr-10 pl-9 text-xs text-gray-800 focus:border-blue-500 focus:ring-2 focus:ring-blue-500/15 focus:outline-none sm:text-sm"
          />
          {search && (
            <button
              type="button"
              onClick={() => setSearch("")}
              className="absolute top-1/2 right-3 -translate-y-1/2 cursor-pointer text-xs font-semibold text-gray-400 hover:text-gray-600"
            >
              মুছুন
            </button>
          )}
        </div>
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
            {search
              ? "খোঁজার সাথে মিলিয়ে কোনো বই পাওয়া যায়নি"
              : "লাইব্রেরিতে এখনো কোনো বই যোগ করা হয়নি"}
          </p>
          {!search && (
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
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          {books.map((book) => (
            <div
              key={book.id}
              className="flex flex-col justify-between rounded-2xl border border-gray-200 bg-white p-4 shadow-2xs transition-all hover:border-blue-200 hover:shadow-sm"
            >
              <div>
                <div className="flex items-start justify-between gap-2">
                  <div className="min-w-0">
                    <h3 className="text-sm font-bold text-gray-900 sm:text-base">
                      {book.title}
                    </h3>
                    {book.author && (
                      <p className="mt-0.5 text-xs font-medium text-gray-500">
                        লেখক: {book.author}
                      </p>
                    )}
                  </div>
                  {book.category && (
                    <span className="shrink-0 rounded-full border border-indigo-200 bg-indigo-50 px-2.5 py-0.5 text-[11px] font-semibold text-indigo-700">
                      {book.category}
                    </span>
                  )}
                </div>

                {book.description && (
                  <p className="mt-2 line-clamp-2 text-xs text-gray-600">
                    {book.description}
                  </p>
                )}
              </div>

              <div className="mt-3 flex items-center justify-end gap-2 border-t border-gray-100 pt-2.5">
                <button
                  type="button"
                  onClick={() => openEditModal(book)}
                  className="inline-flex cursor-pointer items-center gap-1 rounded-lg border border-gray-200 bg-white px-2.5 py-1 text-xs font-semibold text-gray-700 hover:bg-gray-50"
                >
                  <FaEdit className="h-3 w-3 text-blue-600" />
                  <span>এডিট</span>
                </button>
                <button
                  type="button"
                  onClick={() => handleDelete(book)}
                  className="inline-flex cursor-pointer items-center gap-1 rounded-lg border border-red-200 bg-white px-2.5 py-1 text-xs font-semibold text-red-600 hover:bg-red-50"
                >
                  <FaTrash className="h-3 w-3" />
                  <span>মুছুন</span>
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Add / Edit Book Modal */}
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

              <div>
                <label className="mb-1 block text-xs font-bold text-gray-700">
                  লেখক (ঐচ্ছিক)
                </label>
                <input
                  type="text"
                  value={author}
                  onChange={(e) => setAuthor(e.target.value)}
                  placeholder="লেখকের নাম"
                  className="w-full rounded-xl border border-gray-300 px-3.5 py-2 text-sm text-gray-900 focus:border-blue-500 focus:outline-none"
                />
              </div>

              <div>
                <label className="mb-1 block text-xs font-bold text-gray-700">
                  বিষয় / ধরন (ঐচ্ছিক)
                </label>
                <input
                  type="text"
                  value={category}
                  onChange={(e) => setCategory(e.target.value)}
                  placeholder="যেমন: সীরাত, গল্প, ফিকহ"
                  className="w-full rounded-xl border border-gray-300 px-3.5 py-2 text-sm text-gray-900 focus:border-blue-500 focus:outline-none"
                />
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
