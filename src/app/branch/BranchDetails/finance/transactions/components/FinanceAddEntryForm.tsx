import { useState, useEffect } from "react";
import { useForm, useFieldArray, type Resolver } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import {
  FaPlus,
  FaArrowUp,
  FaArrowDown,
  FaTrash,
  FaCheck,
  FaTimes,
  FaEdit,
  FaUserGraduate,
  FaSearch,
} from "react-icons/fa";
import { IoClose } from "react-icons/io5";
import {
  useCategoriesList,
  useCreateCategory,
  useCreateFinanceEntry,
  useUpdateFinanceEntry,
} from "@/hooks/useBranchFinance";
import branchHooks from "@/hooks/useBranch";
import { toast } from "sonner";
import { toBanglaDigits } from "@/constants/reportLevels";
import { formatCurrency } from "../../financeUtils";
import type { FinanceEntry, FinanceScope } from "@/types";

const entrySchema = z
  .object({
  type: z.enum(["INCOME", "EXPENSE"]),
  amount: z.coerce.number().positive("Amount must be greater than 0"),
  total_amount: z.coerce.number().optional(),
  paid_amount: z.coerce
    .number()
    .min(0, "Paid amount cannot be negative")
    .optional(),
  payment_status: z.enum(["PAID", "PARTIAL", "DUE"]).default("PAID"),
  category_id: z.string().trim().min(1, "Category is required"),
  note: z.string().trim().optional(),
  date: z.string().min(1, "Date is required"),
  is_salary_entry: z.boolean().optional(),
  salary_month: z.string().optional(),
  member_id: z.string().trim().optional().nullable(),
  personName: z.string().trim().optional(),
  personPhone: z.string().trim().optional(),
    details: z
      .array(
        z.object({
          itemName: z.string().trim().min(1, "Item name is required"),
          amount: z.coerce.number().positive("Amount must be > 0"),
        })
      )
      .optional(),
  })
  .superRefine((data, context) => {
    if (data.is_salary_entry && !data.member_id) {
      context.addIssue({
        code: "custom",
        path: ["member_id"],
        message: "মাসিক বেতনের জন্য শিক্ষার্থী নির্বাচন করুন",
      });
    }
  });

type EntryFormData = z.infer<typeof entrySchema>;

interface FinanceAddEntryFormProps {
  isOpen: boolean;
  branchId: string;
  scope?: FinanceScope;
  entryToEdit?: FinanceEntry | null;
  actionCode?: string;
  onClose: () => void;
  onSuccess?: () => void;
}

const FinanceAddEntryForm = ({
  isOpen,
  branchId,
  scope = "MAIN",
  entryToEdit,
  actionCode,
  onClose,
  onSuccess,
}: FinanceAddEntryFormProps) => {
  const isLibraryScope = scope === "LIBRARY";
  const { data: categoriesData, isLoading: isCatLoading } = useCategoriesList(
    branchId,
    scope
  );
  const { mutate: createCategory, isPending: isCreatingCat } =
    useCreateCategory(branchId, scope);
  const { mutate: createEntry, isPending: isCreatingEntry } =
    useCreateFinanceEntry(branchId, scope);
  const { mutate: updateEntry, isPending: isUpdatingEntry } =
    useUpdateFinanceEntry(branchId, scope);

  const isSavingEntry = isCreatingEntry || isUpdatingEntry;
  const isEditing = !!entryToEdit;

  const { data: branchDetailsData } = branchHooks.useBranchDetails();
  const meta = branchDetailsData?.data?.meta;
  const isAdmin = !!meta?.is_admin;
  const isModerator = !!meta?.is_moderator && !isAdmin;

  const [isAddingCustomCat, setIsAddingCustomCat] = useState(false);
  const [newCatName, setNewCatName] = useState("");

  // Student / Member reference search state
  const [studentSearch, setStudentSearch] = useState("");
  const [isStudentDropdownOpen, setIsStudentDropdownOpen] = useState(false);
  const [selectedMember, setSelectedMember] = useState<{
    id: string;
    name: string;
    phone?: string | null;
    serial_no?: number | string | null;
  } | null>(null);

  const { data: membersData, isLoading: isMembersLoading } =
    branchHooks.useBranchMembers(studentSearch);

  const studentMembers = (
    membersData?.pages.flatMap((page) => page.data.members) || []
  ).filter((m) => !m.meta?.is_admin && !m.meta?.is_moderator);

  const categories = categoriesData?.data?.categories ?? [];

  const {
    register,
    control,
    handleSubmit,
    reset,
    watch,
    setValue,
    formState: { errors },
  } = useForm<EntryFormData>({
    resolver: zodResolver(entrySchema) as Resolver<EntryFormData>,
    defaultValues: {
      type: "INCOME",
      payment_status: "PAID",
      date: new Date().toISOString().split("T")[0],
      member_id: "",
      is_salary_entry: false,
      details: [],
    },
  });

  const { fields, append, remove } = useFieldArray({
    control,
    name: "details",
  });

  useEffect(() => {
    if (isOpen) {
      if (entryToEdit) {
        setSelectedMember(entryToEdit.member || null);
        reset({
          type: entryToEdit.type,
          amount: entryToEdit.total_amount ?? entryToEdit.amount,
          paid_amount: entryToEdit.paid_amount ?? entryToEdit.amount,
          payment_status: entryToEdit.payment_status || "PAID",
          category_id: entryToEdit.category?.id || "",
          date: entryToEdit.date
            ? new Date(entryToEdit.date).toISOString().split("T")[0]
            : new Date().toISOString().split("T")[0],
          member_id: entryToEdit.member_id || "",
          is_salary_entry: Boolean(entryToEdit.salary_month),
          salary_month: entryToEdit.salary_month || "",
          note: entryToEdit.note || "",
          personName: entryToEdit.person_name || "",
          personPhone: entryToEdit.person_phone || "",
          details: entryToEdit.details || [],
        });
      } else {
        setSelectedMember(null);
        reset({
          type: "INCOME",
          amount: undefined,
          paid_amount: undefined,
          payment_status: "PAID",
          category_id: "",
          date: new Date().toISOString().split("T")[0],
          member_id: "",
          is_salary_entry: false,
          salary_month: "",
          note: "",
          personName: "",
          personPhone: "",
          details: [],
        });
      }
      setIsAddingCustomCat(false);
      setNewCatName("");
      setStudentSearch("");
      setIsStudentDropdownOpen(false);
    }
  }, [entryToEdit, reset, isOpen]);

  if (!isOpen) return null;

  const selectedType = watch("type");
  const selectedPaymentStatus = watch("payment_status") || "PAID";
  const isSalaryEntry = watch("is_salary_entry") || false;
  const enteredAmount = watch("amount");
  const enteredPaidAmount = watch("paid_amount");

  // Filter categories by selected type (INCOME / EXPENSE) and exclude auto-only categories from manual entry
  const filteredCategories = categories.filter(
    (cat) => cat.type === selectedType && !cat.is_auto_only
  );

  const handleCreateCustomCategory = () => {
    const trimmed = newCatName.trim();
    if (!trimmed) {
      toast.error("Category name cannot be empty");
      return;
    }

    createCategory(
      { name: trimmed, type: selectedType },
      {
        onSuccess: (response) => {
          setNewCatName("");
          setIsAddingCustomCat(false);
          // Auto-select the newly created category
          const newId = response.data?.category?.id;
          if (newId) {
            setValue("category_id", newId);
          }
        },
      }
    );
  };

  const onSubmit = (data: EntryFormData) => {
    if (data.is_salary_entry && !data.salary_month) {
      toast.error("বেতনের মাস নির্বাচন করুন");
      return;
    }

    const totalAmount = data.amount;
    let paidAmount = totalAmount;
    let dueAmount = 0;

    if (data.payment_status === "DUE") {
      paidAmount = 0;
      dueAmount = totalAmount;
    } else if (data.payment_status === "PARTIAL") {
      paidAmount = Number(data.paid_amount || 0);
      dueAmount = Math.max(0, totalAmount - paidAmount);
    }

    const payload = {
      type: data.type,
      amount: totalAmount,
      total_amount: totalAmount,
      paid_amount: paidAmount,
      due_amount: dueAmount,
      payment_status: data.payment_status,
      category_id: data.category_id,
      note: data.note || undefined,
      date: data.date,
      salary_month:
        !isLibraryScope && data.is_salary_entry ? data.salary_month : null,
      member_id: data.member_id || undefined,
      personName: data.personName || undefined,
      personPhone: data.personPhone || undefined,
      details:
        data.details && data.details.length > 0 ? data.details : undefined,
      actionCode: actionCode || undefined,
    };

    if (isEditing && entryToEdit) {
      updateEntry(
        { entryId: entryToEdit.id, data: payload },
        {
          onSuccess: () => {
            onClose();
            onSuccess?.();
          },
        }
      );
    } else {
      createEntry(payload, {
        onSuccess: () => {
          reset({
            type: "INCOME",
            payment_status: "PAID",
            date: new Date().toISOString().split("T")[0],
            is_salary_entry: false,
            salary_month: "",
            details: [],
          });
          onClose();
          onSuccess?.();
        },
      });
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4">
      {/* Backdrop */}
      <div
        className="animate-in fade-in fixed inset-0 bg-black/50 backdrop-blur-xs transition-opacity duration-200"
        onClick={onClose}
      />

      {/* Modal Dialog Card */}
      <div className="animate-in fade-in zoom-in-95 relative z-10 flex max-h-[90vh] w-full max-w-2xl flex-col overflow-hidden rounded-2xl bg-white shadow-2xl transition-all duration-200">
        {/* Header */}
        <div className="flex items-center justify-between border-b border-gray-100 bg-gray-50/80 px-4 py-3 sm:px-6 sm:py-4">
          <div className="flex items-center gap-2.5">
            <div
              className={`flex h-8 w-8 items-center justify-center rounded-lg sm:h-9 sm:w-9 ${
                isEditing
                  ? "bg-amber-100 text-amber-700"
                  : "bg-blue-100 text-blue-700"
              }`}
            >
              {isEditing ? (
                <FaEdit className="h-4 w-4" />
              ) : (
                <FaPlus className="h-3.5 w-3.5" />
              )}
            </div>
            <div>
              <h2 className="text-sm font-bold text-gray-900 sm:text-base">
                {isEditing ? "Edit Transaction" : "Add Transaction"}
              </h2>
              <p className="text-[11px] text-gray-500">
                {isEditing
                  ? "Update financial entry details"
                  : "Record a new income or expense entry"}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-lg text-gray-400 transition-colors hover:bg-gray-200/70 hover:text-gray-600"
            title="Close modal"
          >
            <IoClose className="h-5 w-5" />
          </button>
        </div>

        {/* Form Form Wrapper */}
        <form
          onSubmit={handleSubmit(onSubmit)}
          className="flex min-h-0 flex-1 flex-col overflow-hidden"
        >
          {/* Scrollable Form Content */}
          <div className="flex-1 space-y-4 overflow-y-auto p-4 sm:p-6">
            {/* Income / Expense Toggle */}
            <div className="flex gap-2">
              {(["INCOME", "EXPENSE"] as const).map((t) => (
                <label
                  key={t}
                  className={`flex flex-1 cursor-pointer items-center justify-center gap-2 rounded-lg border-2 p-2.5 text-xs font-semibold transition-colors sm:p-3 sm:text-sm ${
                    selectedType === t
                      ? t === "INCOME"
                        ? "border-green-500 bg-green-50 text-green-700"
                        : "border-red-500 bg-red-50 text-red-700"
                      : "border-gray-200 text-gray-500 hover:border-gray-300"
                  }`}
                >
                  <input
                    type="radio"
                    value={t}
                    {...register("type")}
                    className="sr-only"
                    onChange={(e) => {
                      register("type").onChange(e);
                      // Reset selected category because type changed
                      setValue("category_id", "");
                      if (t === "EXPENSE") {
                        setValue("is_salary_entry", false);
                        setValue("salary_month", "");
                      }
                    }}
                  />
                  {t === "INCOME" ? (
                    <FaArrowUp className="h-3.5 w-3.5" />
                  ) : (
                    <FaArrowDown className="h-3.5 w-3.5" />
                  )}
                  {t === "INCOME" ? "Income" : "Expense"}
                </label>
              ))}
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              {/* Amount field */}
              <div>
                <label className="mb-1.5 block text-xs font-semibold text-gray-600">
                  Amount *
                </label>
                <input
                  type="number"
                  step="any"
                  {...register("amount")}
                  placeholder="e.g. 500"
                  className="w-full rounded-lg border border-gray-300 px-3 py-2 text-xs focus:border-blue-500 focus:ring-1 focus:ring-blue-500 focus:outline-none sm:text-sm"
                />
                {errors.amount && (
                  <p className="mt-1 text-xs text-red-600">
                    {errors.amount.message}
                  </p>
                )}
              </div>

              {/* Category Dropdown & Custom Category input */}
              <div>
                <div className="mb-1.5 flex items-center justify-between">
                  <label className="block text-xs font-semibold text-gray-600">
                    Category *
                  </label>
                  {!isAddingCustomCat && !isModerator && (
                    <button
                      type="button"
                      onClick={() => setIsAddingCustomCat(true)}
                      className="cursor-pointer text-[11px] font-bold text-blue-600 hover:text-blue-800 sm:text-xs"
                    >
                      + Add Category
                    </button>
                  )}
                </div>

                {isAddingCustomCat ? (
                  <div className="flex gap-2">
                    <input
                      type="text"
                      value={newCatName}
                      onChange={(e) => setNewCatName(e.target.value)}
                      placeholder="New Category Name"
                      className="min-w-0 flex-1 rounded-lg border border-gray-300 px-3 py-1.5 text-xs focus:ring-1 focus:ring-blue-500 focus:outline-none sm:text-sm"
                    />
                    <button
                      type="button"
                      onClick={handleCreateCustomCategory}
                      disabled={isCreatingCat}
                      className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-green-200 bg-green-50 text-green-700 hover:bg-green-100"
                      title="Save Category"
                    >
                      <FaCheck className="h-3.5 w-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setIsAddingCustomCat(false);
                        setNewCatName("");
                      }}
                      className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-red-200 bg-red-50 text-red-700 hover:bg-red-100"
                      title="Cancel"
                    >
                      <FaTimes className="h-3.5 w-3.5" />
                    </button>
                  </div>
                ) : (
                  <select
                    {...register("category_id")}
                    disabled={isCatLoading}
                    className="w-full appearance-none rounded-lg border border-gray-300 px-3 py-2 text-xs focus:border-blue-500 focus:ring-1 focus:ring-blue-500 focus:outline-none sm:text-sm"
                  >
                    <option value="">-- Select category --</option>
                    {filteredCategories.map((cat) => (
                      <option key={cat.id} value={cat.id}>
                        {cat.name}
                      </option>
                    ))}
                  </select>
                )}
                {isModerator &&
                  !isCatLoading &&
                  filteredCategories.length === 0 && (
                    <p className="mt-1 text-[11px] font-medium text-amber-600">
                      ⚠️ আপনার জন্য{" "}
                      {selectedType === "INCOME"
                        ? "আয় (Income)"
                        : "ব্যয় (Expense)"}{" "}
                      খাতে কোনো অনুমোদিত ক্যাটাগরি নেই।
                    </p>
                  )}
                {errors.category_id && !isAddingCustomCat && (
                  <p className="mt-1 text-xs text-red-600">
                    {errors.category_id.message}
                  </p>
                )}
              </div>

              {!isLibraryScope && selectedType === "INCOME" && (
                <div className="sm:col-span-2 grid grid-cols-1 gap-3 rounded-xl border border-gray-200 bg-gray-50/70 p-3 sm:grid-cols-2 sm:items-center">
                  <label className="flex cursor-pointer items-center gap-2 text-xs font-semibold text-gray-700">
                    <input
                      type="checkbox"
                      {...register("is_salary_entry")}
                      className="h-4 w-4 rounded border-gray-300 text-blue-600 focus:ring-blue-500"
                      onChange={(event) => {
                        register("is_salary_entry").onChange(event);
                        if (!event.target.checked) setValue("salary_month", "");
                      }}
                    />
                    <span>মাসিক বেতনের</span>
                  </label>
                  {isSalaryEntry && (
                    <div className="mt-2">
                      <label className="mb-1 block text-xs font-semibold text-gray-600">
                        যে মাসের বেতন *
                      </label>
                      <input
                        type="month"
                        {...register("salary_month")}
                        onClick={(event) => {
                          try {
                            event.currentTarget.showPicker?.();
                          } catch {
                            // Ignore unsupported browsers or dismissed picker errors.
                          }
                        }}
                        className="w-full cursor-pointer rounded-lg border border-gray-300 px-3 py-2 text-xs focus:border-blue-500 focus:ring-1 focus:ring-blue-500 focus:outline-none sm:text-sm"
                      />
                    </div>
                  )}
                </div>
              )}

              {/* Payment Status: PAID / PARTIAL / DUE */}
              <div className="rounded-xl border border-gray-200 bg-gray-50/70 p-3.5 sm:col-span-2">
                <div className="mb-2 flex flex-wrap items-center justify-between gap-1">
                  <label className="text-xs font-bold text-gray-700">
                    পরিশোধের অবস্থা (Payment Status)
                  </label>
                  <span className="text-[11px] text-gray-500">
                    {selectedType === "INCOME"
                      ? selectedPaymentStatus === "PAID"
                        ? "নগদ আদায়"
                        : "বাকি (আমি পাবো)"
                      : selectedPaymentStatus === "PAID"
                        ? "নগদ পরিশোধ"
                        : "বাকি (আমাকে দিতে হবে)"}
                  </span>
                </div>
                <div className="grid grid-cols-1 gap-2 sm:grid-cols-3">
                  {[
                    {
                      value: "PAID",
                      label:
                        selectedType === "INCOME"
                          ? "সম্পূর্ণ আদায়"
                          : "সম্পূর্ণ পরিশোধ",
                      desc:
                        selectedType === "INCOME"
                          ? "নগদ পাওয়া গেছে"
                          : "নগদ দেওয়া হয়েছে",
                      activeColor:
                        "border-green-500 bg-green-50 text-green-800 ring-2 ring-green-500/20",
                    },
                    {
                      value: "PARTIAL",
                      label: "আংশিক বাকি",
                      desc:
                        selectedType === "INCOME"
                          ? "কিছু আদায়, বাকি আমি পাবো"
                          : "কিছু পরিশোধ, বাকি আমাকে দিতে হবে",
                      activeColor:
                        "border-amber-500 bg-amber-50 text-amber-800 ring-2 ring-amber-500/20",
                    },
                    {
                      value: "DUE",
                      label: "সম্পূর্ণ বাকি",
                      desc:
                        selectedType === "INCOME"
                          ? "টাকা দেয়নি (আমি পাবো)"
                          : "টাকা দিইনি (আমাকে দিতে হবে)",
                      activeColor:
                        "border-red-500 bg-red-50 text-red-800 ring-2 ring-red-500/20",
                    },
                  ].map((item) => (
                    <label
                      key={item.value}
                      className={`flex cursor-pointer flex-col rounded-xl border-2 p-2 text-center transition-all ${
                        selectedPaymentStatus === item.value
                          ? `${item.activeColor} font-bold shadow-xs`
                          : "border-gray-200 bg-white text-gray-600 hover:border-gray-300"
                      }`}
                    >
                      <input
                        type="radio"
                        value={item.value}
                        {...register("payment_status")}
                        className="sr-only"
                        onChange={(e) => {
                          register("payment_status").onChange(e);
                          if (e.target.value === "PAID") {
                            setValue("paid_amount", undefined);
                          } else if (e.target.value === "DUE") {
                            setValue("paid_amount", 0);
                          }
                        }}
                      />
                      <span className="text-xs">{item.label}</span>
                      <span className="mt-0.5 text-[10px] font-normal opacity-75">
                        {item.desc}
                      </span>
                    </label>
                  ))}
                </div>

                {/* If PARTIAL, show Paid Amount input & calculated Due */}
                {selectedPaymentStatus === "PARTIAL" && (
                  <div className="mt-3 grid grid-cols-1 gap-3 border-t border-gray-200/70 pt-3 sm:grid-cols-2">
                    <div>
                      <label className="mb-1 block text-xs font-semibold text-gray-700">
                        {selectedType === "INCOME"
                          ? "নগদ আদায়কৃত টাকা (Received) *"
                          : "নগদ প্রদত্ত টাকা (Paid Amount) *"}
                      </label>
                      <input
                        type="number"
                        step="any"
                        {...register("paid_amount")}
                        placeholder="e.g. 200"
                        className="w-full rounded-lg border border-gray-300 px-3 py-1.5 text-xs font-bold text-gray-800 focus:border-blue-500 focus:ring-1 focus:ring-blue-500 focus:outline-none"
                      />
                    </div>
                    <div>
                      <label className="mb-1 block text-xs font-semibold text-gray-700">
                        {selectedType === "INCOME"
                          ? "অবশিষ্ট টাকা আমি পাবো"
                          : "অবশিষ্ট টাকা আমাকে দিতে হবে"}
                      </label>
                      <div className="flex h-8.5 items-center rounded-lg border border-amber-200 bg-amber-100/60 px-3 text-xs font-black text-amber-950">
                        {formatCurrency(
                          Math.max(
                            0,
                            (Number(enteredAmount) || 0) -
                              (Number(enteredPaidAmount) || 0)
                          )
                        )}
                      </div>
                    </div>
                  </div>
                )}

                {/* If DUE, show full amount is due */}
                {selectedPaymentStatus === "DUE" && (
                  <div className="mt-2.5 flex items-center justify-between rounded-lg bg-red-50 px-3 py-2 text-xs text-red-800">
                    <span className="font-medium">
                      সম্পূর্ণ{" "}
                      {selectedType === "INCOME"
                        ? "আমি পাবো:"
                        : "আমাকে দিতে হবে:"}
                    </span>
                    <span className="font-bold">
                      {formatCurrency(Number(enteredAmount) || 0)}
                    </span>
                  </div>
                )}
              </div>

              {/* Date field */}
              <div>
                <label className="mb-1.5 block text-xs font-semibold text-gray-600">
                  Date *
                </label>
                <input
                  type="date"
                  {...register("date")}
                  onClick={(e) => {
                    try {
                      e.currentTarget.showPicker?.();
                    } catch {
                      // Ignore browsers that do not support showPicker or dismiss errors
                    }
                  }}
                  className="w-full cursor-pointer rounded-lg border border-gray-300 px-3 py-2 text-xs focus:border-blue-500 focus:ring-1 focus:ring-blue-500 focus:outline-none sm:text-sm"
                />
              </div>

              {/* Member / Student Reference field */}
              <div className="relative">
                <div className="mb-1.5 flex items-center justify-between">
                  <label className="flex items-center gap-1.5 text-xs font-semibold text-gray-700">
                    <FaUserGraduate className="h-3.5 w-3.5 text-blue-600" />
                    <span>শিক্ষার্থী রেফারেন্স</span>
                    <span
                      className={`font-normal text-gray-400 ${isSalaryEntry ? "hidden" : ""}`}
                    >
                      (ঐচ্ছিক)
                    </span>
                  </label>
                  {selectedMember && (
                    <button
                      type="button"
                      onClick={() => {
                        setSelectedMember(null);
                        setValue("member_id", "");
                      }}
                      className="text-[11px] font-medium text-red-600 transition-colors hover:text-red-700 hover:underline"
                    >
                      ✕ রিমুভ করুন
                    </button>
                  )}
                </div>

                {selectedMember ? (
                  <div className="flex items-center justify-between rounded-xl border border-blue-200 bg-blue-50/70 px-3 py-2 text-xs text-blue-900 shadow-2xs">
                    <div className="flex items-center gap-2 overflow-hidden">
                      {selectedMember.serial_no != null && (
                        <span className="rounded bg-blue-600 px-1.5 py-0.5 text-[10px] font-bold text-white">
                          #{toBanglaDigits(selectedMember.serial_no)}
                        </span>
                      )}
                      <span className="truncate font-bold text-gray-900">
                        {selectedMember.name}
                      </span>
                      {selectedMember.phone && (
                        <span className="text-[11px] text-gray-500">
                          ({toBanglaDigits(selectedMember.phone)})
                        </span>
                      )}
                    </div>
                    <button
                      type="button"
                      onClick={() => {
                        setSelectedMember(null);
                        setValue("member_id", "");
                      }}
                      className="ml-2 inline-flex h-5 w-5 shrink-0 items-center justify-center rounded-full text-gray-400 transition-colors hover:bg-blue-200 hover:text-gray-700"
                      title="Clear student reference"
                    >
                      <IoClose className="h-3.5 w-3.5" />
                    </button>
                  </div>
                ) : (
                  <div className="relative">
                    <div className="relative flex items-center">
                      <FaSearch className="pointer-events-none absolute left-3 h-3.5 w-3.5 text-gray-400" />
                      <input
                        type="text"
                        value={studentSearch}
                        onChange={(e) => {
                          setStudentSearch(e.target.value);
                          setIsStudentDropdownOpen(true);
                        }}
                        onFocus={() => setIsStudentDropdownOpen(true)}
                        placeholder="রোল বা নাম লিখে শিক্ষার্থী খুঁজুন..."
                        className="w-full rounded-lg border border-gray-300 py-2 pr-3 pl-8.5 text-xs focus:border-blue-500 focus:ring-1 focus:ring-blue-500 focus:outline-none sm:text-sm"
                      />
                    </div>

                    {/* Dropdown search results */}
                    {isStudentDropdownOpen && (
                      <>
                        <div
                          className="fixed inset-0 z-20"
                          onClick={() => setIsStudentDropdownOpen(false)}
                        />
                        <div className="absolute top-full right-0 left-0 z-30 mt-1 max-h-48 overflow-y-auto rounded-xl border border-gray-200 bg-white py-1 shadow-lg">
                          {isMembersLoading ? (
                            <div className="px-3 py-2 text-center text-xs text-gray-500">
                              শিক্ষার্থী লোড হচ্ছে...
                            </div>
                          ) : studentMembers.length === 0 ? (
                            <div className="px-3 py-2 text-center text-xs text-gray-400">
                              কোনো শিক্ষার্থী পাওয়া যায়নি
                            </div>
                          ) : (
                            studentMembers.slice(0, 20).map((member) => (
                              <button
                                key={member.id}
                                type="button"
                                onClick={() => {
                                  setSelectedMember({
                                    id: member.id!,
                                    name: member.name!,
                                    phone: member.phone,
                                    serial_no: member.serial_no,
                                  });
                                  setValue("member_id", member.id!);
                                  setIsStudentDropdownOpen(false);
                                  setStudentSearch("");
                                }}
                                className="flex w-full items-center justify-between px-3 py-2 text-left text-xs transition-colors hover:bg-blue-50/80"
                              >
                                <div className="flex items-center gap-2">
                                  {member.serial_no != null && (
                                    <span className="rounded bg-gray-100 px-1.5 py-0.5 text-[10px] font-bold text-gray-700">
                                      #{toBanglaDigits(member.serial_no)}
                                    </span>
                                  )}
                                  <span className="font-semibold text-gray-800">
                                    {member.name}
                                  </span>
                                </div>
                                {member.phone && (
                                  <span className="text-[11px] text-gray-500">
                                    {toBanglaDigits(member.phone)}
                                  </span>
                                )}
                              </button>
                            ))
                          )}
                        </div>
                      </>
                    )}
                  </div>
                )}
                {isSalaryEntry && (
                  <p className="mt-1 text-[11px] font-medium text-blue-700">
                    Student reference is required for monthly salary entries.
                  </p>
                )}
                {errors.member_id && (
                  <p className="mt-1 text-xs text-red-600">
                    {errors.member_id.message}
                  </p>
                )}
              </div>

              {/* Person Name field */}
              <div>
                <label className="mb-1.5 block text-xs font-semibold text-gray-600">
                  Person Name{" "}
                  <span className="font-normal text-gray-400">(optional)</span>
                </label>
                <input
                  type="text"
                  {...register("personName")}
                  placeholder="e.g. Abdullah"
                  className="w-full rounded-lg border border-gray-300 px-3 py-2 text-xs focus:border-blue-500 focus:ring-1 focus:ring-blue-500 focus:outline-none sm:text-sm"
                />
              </div>

              {/* Person Phone field */}
              <div>
                <label className="mb-1.5 block text-xs font-semibold text-gray-600">
                  Person Phone{" "}
                  <span className="font-normal text-gray-400">(optional)</span>
                </label>
                <input
                  type="tel"
                  {...register("personPhone")}
                  placeholder="e.g. 01712345678"
                  className="w-full rounded-lg border border-gray-300 px-3 py-2 text-xs focus:border-blue-500 focus:ring-1 focus:ring-blue-500 focus:outline-none sm:text-sm"
                />
              </div>

              {/* Note field */}
              <div>
                <label className="mb-1.5 block text-xs font-semibold text-gray-600">
                  Note{" "}
                  <span className="font-normal text-gray-400">(optional)</span>
                </label>
                <input
                  type="text"
                  {...register("note")}
                  placeholder="Short transaction note..."
                  className="w-full rounded-lg border border-gray-300 px-3 py-2 text-xs focus:border-blue-500 focus:ring-1 focus:ring-blue-500 focus:outline-none sm:text-sm"
                />
              </div>
            </div>

            {/* Dynamic Details Section */}
            <div className="space-y-3 rounded-xl border border-gray-200/80 bg-gray-50/50 p-3 sm:p-4">
              <div className="flex items-center justify-between gap-2.5">
                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-1.5">
                    <h3 className="text-xs font-bold text-gray-800 sm:text-sm">
                      Breakdown Details
                    </h3>
                    <span className="rounded bg-gray-200/70 px-1.5 py-0.5 text-[10px] font-medium text-gray-500">
                      Optional
                    </span>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() =>
                    append({ itemName: "", amount: "" as unknown as number })
                  }
                  className="flex shrink-0 cursor-pointer items-center gap-1.5 rounded-lg border border-blue-200 bg-blue-50 px-2.5 py-1.5 text-xs font-semibold whitespace-nowrap text-blue-600 transition-colors hover:bg-blue-100 active:scale-95 sm:px-3"
                >
                  <FaPlus className="h-3 w-3" />
                  <span>Add Item</span>
                </button>
              </div>

              {fields.length > 0 ? (
                <div className="overflow-hidden rounded-lg border border-gray-200 bg-white shadow-xs">
                  <div className="flex items-center gap-2 border-b border-gray-100 bg-gray-50/80 px-2.5 py-2 text-[10px] font-bold tracking-wider text-gray-500 uppercase sm:px-3">
                    <div className="min-w-0 flex-1">Item Name</div>
                    <div className="w-20 shrink-0 text-right sm:w-32">
                      Amount
                    </div>
                    <div className="w-7 shrink-0"></div>
                  </div>
                  <div className="divide-y divide-gray-100">
                    {fields.map((field, index) => (
                      <div
                        key={field.id}
                        className="flex items-center gap-2 px-2.5 py-2 transition-colors hover:bg-gray-50/40 sm:px-3"
                      >
                        <div className="min-w-0 flex-1">
                          <input
                            type="text"
                            {...register(`details.${index}.itemName` as const)}
                            placeholder="e.g. Electricity Bill"
                            className="w-full rounded-md border border-gray-200 bg-gray-50/50 px-2.5 py-1.5 text-xs text-gray-900 placeholder-gray-400 transition-colors focus:border-blue-500 focus:bg-white focus:outline-none"
                          />
                          {errors.details?.[index]?.itemName && (
                            <p className="mt-0.5 text-[10px] text-red-600">
                              {errors.details[index]?.itemName?.message}
                            </p>
                          )}
                        </div>
                        <div className="w-20 shrink-0 sm:w-32">
                          <input
                            type="number"
                            step="any"
                            {...register(`details.${index}.amount` as const)}
                            placeholder="0.00"
                            className="w-full rounded-md border border-gray-200 bg-gray-50/50 px-2.5 py-1.5 text-right text-xs font-semibold text-gray-900 placeholder-gray-400 transition-colors focus:border-blue-500 focus:bg-white focus:outline-none"
                          />
                          {errors.details?.[index]?.amount && (
                            <p className="mt-0.5 text-right text-[10px] text-red-600">
                              {errors.details[index]?.amount?.message}
                            </p>
                          )}
                        </div>
                        <div className="flex w-7 shrink-0 justify-center">
                          <button
                            type="button"
                            onClick={() => remove(index)}
                            className="flex h-7 w-7 cursor-pointer items-center justify-center rounded-md text-gray-400 transition-colors hover:bg-red-50 hover:text-red-600"
                            title="Remove item"
                          >
                            <FaTrash className="h-3.5 w-3.5" />
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                  {/* Subtotal row */}
                  <div className="flex items-center justify-between border-t border-gray-100 bg-gray-50/50 px-3.5 py-2 text-xs font-semibold">
                    <span className="text-gray-600">Breakdown Total:</span>
                    <span className="font-bold text-gray-900">
                      {formatCurrency(
                        (watch("details") || []).reduce(
                          (acc, item) => acc + (Number(item?.amount) || 0),
                          0
                        )
                      )}
                    </span>
                  </div>
                </div>
              ) : (
                <button
                  type="button"
                  onClick={() =>
                    append({ itemName: "", amount: "" as unknown as number })
                  }
                  className="group flex w-full cursor-pointer items-center justify-center rounded-lg border border-dashed border-gray-300 bg-white/70 px-3 py-3.5 text-center transition-all hover:border-blue-400 hover:bg-blue-50/40"
                >
                  <p className="text-xs text-gray-500 transition-colors group-hover:text-blue-600">
                    Click to add breakdown line items.
                  </p>
                </button>
              )}
            </div>
          </div>

          {/* Modal Footer */}
          <div className="flex items-center justify-end gap-3 border-t border-gray-100 bg-gray-50/60 px-4 py-3 sm:px-6 sm:py-3.5">
            <button
              type="button"
              onClick={onClose}
              className="cursor-pointer rounded-xl border border-gray-200 bg-white px-4 py-2 text-xs font-semibold text-gray-700 transition-colors hover:bg-gray-50 sm:text-sm"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={isSavingEntry}
              className="flex cursor-pointer items-center gap-2 rounded-xl bg-blue-600 px-5 py-2 text-xs font-semibold text-white shadow-xs transition-all hover:bg-blue-700 active:scale-98 disabled:opacity-60 sm:text-sm"
            >
              {isEditing ? (
                <>
                  <FaEdit className="h-3.5 w-3.5" />
                  <span>{isSavingEntry ? "Updating..." : "Update Entry"}</span>
                </>
              ) : (
                <>
                  <FaPlus className="h-3.5 w-3.5" />
                  <span>{isSavingEntry ? "Saving..." : "Save Entry"}</span>
                </>
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default FinanceAddEntryForm;
