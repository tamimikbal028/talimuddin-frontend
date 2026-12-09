import { useState } from "react";
import { NavLink, Navigate, Route, Routes, useParams } from "react-router-dom";
import { FaWallet, FaShieldAlt } from "react-icons/fa";
import branchHooks from "@/hooks/useBranch";
import FinanceExport from "./statements/FinanceExport";
import FinanceTransactions from "./transactions/FinanceTransactions";
import FinanceCategories from "./categories/FinanceCategories";
import FinanceOverview from "./overview/FinanceOverview";
import ModeratorCodeModal from "./components/ModeratorCodeModal";
import type { FinanceScope } from "@/types";

interface BranchFinanceTabProps {
  scope?: FinanceScope;
}

const BranchFinanceTab = ({ scope = "MAIN" }: BranchFinanceTabProps) => {
  const { branchId } = useParams<{ branchId: string }>();
  const [isCodeModalOpen, setIsCodeModalOpen] = useState(false);

  const isLibraryScope = scope === "LIBRARY";
  const baseFinanceUrl = isLibraryScope
    ? `/branch/branches/${branchId}/library/finances`
    : `/branch/branches/${branchId}/finance`;

  // Check if current user is Branch Admin
  const { data: branchDetailsData } = branchHooks.useBranchDetails();
  const meta = branchDetailsData?.data?.meta;
  const isBranchAdmin = !!meta?.is_admin;

  return (
    <div className="space-y-5">
      {/* Header & Sub-tabs */}
      <div className="rounded-xl border border-gray-100 bg-white shadow-sm">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-gray-100 p-4">
          <div className="flex min-w-0 items-center gap-3">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-blue-50">
              <FaWallet className="h-5 w-5 text-blue-600" />
            </div>
            <div className="min-w-0">
              <h1 className="truncate text-base font-bold text-gray-950 sm:text-lg">
                {isLibraryScope ? "লাইব্রেরি ফিন্যান্স" : "Branch Finance"}
              </h1>
              <p className="text-xs font-medium text-gray-500">
                {isLibraryScope
                  ? "লাইব্রেরির আয়, ব্যয়, ডোনেশন ও জরিমানার সম্পূর্ণ হিসাব"
                  : "Income & Expense tracker for this branch"}
              </p>
            </div>
          </div>

          {/* Branch Admin only (MAIN scope): Moderator Action Code Button */}
          {!isLibraryScope && isBranchAdmin && (
            <button
              type="button"
              onClick={() => setIsCodeModalOpen(true)}
              className="flex cursor-pointer items-center gap-1.5 rounded-xl border border-amber-200 bg-amber-50 px-3 py-1.5 text-xs font-bold text-amber-900 shadow-2xs transition-all hover:bg-amber-100 active:scale-95 sm:px-3.5 sm:py-2 sm:text-xs"
              title="মডারেটরদের জন্য অ্যাকশন সিকিউরিটি কোড দেখুন বা পরিবর্তন করুন"
            >
              <FaShieldAlt className="h-3.5 w-3.5 text-amber-600" />
              <span>মডারেটর কোড</span>
            </button>
          )}
        </div>

        {/* Sub-navigation */}
        <div className="hide-scrollbar overflow-x-auto px-2 pt-2 sm:px-4">
          <nav
            className="flex w-fit min-w-full items-center justify-start gap-1.5 sm:justify-center sm:gap-6 md:gap-8"
            aria-label="Finance Sub-tabs"
          >
            {(
              [
                { path: "transactions", label: "Transactions" },
                { path: "overview", label: "Overview & Reports" },
                { path: "categories", label: "Categories" },
                { path: "statement", label: "Monthly Statement" },
              ] as const
            ).map((tab) => (
              <NavLink
                key={tab.path}
                to={`${baseFinanceUrl}/${tab.path}`}
                className={({ isActive }) =>
                  `shrink-0 border-b-2 px-2.5 py-2.5 text-xs font-semibold whitespace-nowrap transition-colors sm:px-5 sm:text-sm ${
                    isActive
                      ? "border-blue-600 text-blue-600"
                      : "border-transparent text-gray-500 hover:border-gray-200 hover:text-gray-700"
                  }`
                }
              >
                {tab.label}
              </NavLink>
            ))}
          </nav>
        </div>
      </div>

      <Routes>
        <Route
          index
          element={<Navigate to={`${baseFinanceUrl}/transactions`} replace />}
        />
        <Route
          path="transactions"
          element={<FinanceTransactions scope={scope} />}
        />
        <Route path="overview" element={<FinanceOverview scope={scope} />} />
        <Route
          path="categories"
          element={<FinanceCategories scope={scope} />}
        />
        <Route path="statement" element={<FinanceExport scope={scope} />} />
        <Route
          path="*"
          element={<Navigate to={`${baseFinanceUrl}/transactions`} replace />}
        />
      </Routes>

      {/* Moderator Action Code Modal */}
      {!isLibraryScope && isBranchAdmin && (
        <ModeratorCodeModal
          isOpen={isCodeModalOpen}
          branchId={branchId as string}
          onClose={() => setIsCodeModalOpen(false)}
        />
      )}
    </div>
  );
};

export default BranchFinanceTab;
