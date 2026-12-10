import { useState } from "react";
import { Link, useNavigate, useParams, useSearchParams } from "react-router-dom";
import { BsThreeDots } from "react-icons/bs";
import {
  FaArrowLeft,
  FaBookOpen,
  FaClipboardList,
  FaPlus,
  FaReceipt,
  FaUserMinus,
} from "react-icons/fa";
import {
  HiEnvelope,
  HiMapPin,
  HiPencilSquare,
  HiPhone,
  HiDocumentText,
} from "react-icons/hi2";
import branchHooks from "@/hooks/useBranch";
import dropdownHooks from "@/hooks/useDropdown";
import confirm from "@/utils/sweetAlert";
import { toBanglaDigits } from "@/constants/reportLevels";
import AddEditMemberModal from "./AddEditMemberModal";
import StudentFinanceTab from "./StudentFinanceTab";
import StudentReportTab from "./StudentReportTab";
import StudentLibraryTab from "./StudentLibraryTab";
import StudentReportModal from "./StudentReportModal";
import IssueBookModal from "../library/IssueBookModal";

type StudentTabType = "finance" | "report" | "library";

const StudentDetailsPage = () => {
  const { branchId, memberId } = useParams<{
    branchId: string;
    memberId: string;
  }>();
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();
  const tabParam = searchParams.get("tab");
  const initialTab: StudentTabType =
    tabParam === "report"
      ? "report"
      : tabParam === "library"
        ? "library"
        : "finance";
  const [activeTab, setActiveTab] = useState<StudentTabType>(initialTab);
  const [isEditOpen, setIsEditOpen] = useState(false);
  const [isAddReportOpen, setIsAddReportOpen] = useState(false);
  const [isIssueBookOpen, setIsIssueBookOpen] = useState(false);

  const {
    isOpen: showMenu,
    openUpward,
    menuRef,
    triggerRef: buttonRef,
    toggle: toggleMenu,
    close: closeMenu,
  } = dropdownHooks.useDropdown();

  const { mutate: removeMember } = branchHooks.useRemoveBranchMember();

  const {
    data: branchDetailsData,
    isLoading: isBranchLoading,
  } = branchHooks.useBranchDetails();
  const branch = branchDetailsData?.data?.branch;
  const branchMeta = branchDetailsData?.data?.meta;
  const isStrictAdmin = Boolean(
    branchMeta?.is_admin || branchMeta?.is_admin_user
  );

  const {
    data: memberResponse,
    isLoading,
    isError,
  } = branchHooks.useBranchMemberDetails(memberId);

  const member = memberResponse?.data?.member;

  const handleTabChange = (tab: StudentTabType) => {
    setActiveTab(tab);
    setSearchParams({ tab }, { replace: true });
  };

  if (isLoading || isBranchLoading) {
    return (
      <div className="space-y-4">
        <div className="h-32 animate-pulse rounded-2xl bg-white p-5 shadow-xs" />
        <div className="h-64 animate-pulse rounded-2xl bg-white p-5 shadow-xs" />
      </div>
    );
  }

  if (!isStrictAdmin) {
    return (
      <div className="rounded-2xl border border-amber-200 bg-amber-50 p-8 text-center">
        <p className="font-bold text-amber-900">
          শুধুমাত্র শাখা অ্যাডমিন বা অ্যাপ অ্যাডমিন এই পেজটি দেখতে পারবেন
        </p>
        <Link
          to={`/branch/branches/${branchId}/members`}
          className="mt-4 inline-flex items-center gap-1.5 rounded-xl bg-blue-600 px-4 py-2 text-xs font-semibold text-white hover:bg-blue-700"
        >
          <FaArrowLeft className="h-3 w-3" />
          <span>শিক্ষার্থীদের তালিকায় ফিরুন</span>
        </Link>
      </div>
    );
  }

  if (isError || !member || !branchId || !memberId) {
    return (
      <div className="rounded-2xl border border-red-200 bg-red-50 p-8 text-center">
        <p className="font-bold text-red-900">শিক্ষার্থীর তথ্য পাওয়া যায়নি</p>
        <Link
          to={`/branch/branches/${branchId}/members`}
          className="mt-4 inline-flex items-center gap-1.5 rounded-xl bg-blue-600 px-4 py-2 text-xs font-semibold text-white hover:bg-blue-700"
        >
          <FaArrowLeft className="h-3 w-3" />
          <span>শিক্ষার্থীদের তালিকায় ফিরুন</span>
        </Link>
      </div>
    );
  }

  const memberName = member.name || member.user?.full_name || "Student";

  const handleRemove = async () => {
    closeMenu();
    const ok = await confirm({
      title: "Remove Student?",
      text: `${memberName} will be removed from this branch.`,
      confirmButtonText: "Yes, remove",
      icon: "warning",
    });
    if (ok) {
      removeMember(
        {
          memberId: member.meta.member_id,
          userId: member.user?.id || undefined,
        },
        {
          onSuccess: () => {
            navigate(`/branch/branches/${branchId}/members`, { replace: true });
          },
        }
      );
    }
  };

  return (
    <div className="space-y-4 pb-8">
      {/* Top Back Bar */}
      <div className="flex flex-wrap items-center justify-between gap-2">
        <Link
          to={`/branch/branches/${branchId}/members`}
          className="inline-flex items-center gap-1.5 rounded-lg border border-gray-200 bg-white px-3 py-1.5 text-xs font-semibold text-gray-700 shadow-2xs transition-colors hover:bg-gray-50"
        >
          <FaArrowLeft className="h-3 w-3" />
          <span>শিক্ষার্থীদের তালিকা</span>
        </Link>
        {branch?.name && (
          <span className="text-xs font-semibold text-gray-500">
            {branch.name}
          </span>
        )}
      </div>

      {/* Student Profile Header */}
      <div className="rounded-2xl border border-gray-200 bg-white p-4 shadow-xs sm:p-5">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div className="min-w-0 flex-1 space-y-2">
            <div className="flex flex-wrap items-center gap-2">
              {member.serial_no != null && (
                <span className="rounded-md border border-slate-200 bg-slate-100 px-2 py-0.5 font-mono text-xs font-bold text-slate-700">
                  #{toBanglaDigits(member.serial_no)}
                </span>
              )}
              <h1 className="text-lg font-bold text-gray-950 sm:text-xl">
                {memberName}
              </h1>
              {member.blood_group && (
                <span className="rounded-md border border-rose-200 bg-rose-50 px-2 py-0.5 text-xs font-bold text-rose-600">
                  {member.blood_group}
                </span>
              )}
            </div>

            <div className="flex flex-wrap items-center gap-2 text-xs text-gray-600">
              {member.phone && (
                <a
                  href={`tel:${member.phone}`}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-gray-200 bg-gray-50 px-2.5 py-1 font-medium text-gray-700 hover:bg-gray-100"
                >
                  <HiPhone className="h-3.5 w-3.5 text-gray-400" />
                  <span>{toBanglaDigits(member.phone)}</span>
                </a>
              )}
              {member.email && (
                <a
                  href={`mailto:${member.email}`}
                  className="inline-flex max-w-full items-center gap-1.5 truncate rounded-lg border border-gray-200 bg-gray-50 px-2.5 py-1 hover:bg-gray-100"
                >
                  <HiEnvelope className="h-3.5 w-3.5 shrink-0 text-gray-400" />
                  <span className="truncate">{member.email}</span>
                </a>
              )}
              {member.address && (
                <span className="inline-flex max-w-full items-center gap-1.5 truncate rounded-lg border border-gray-200 bg-gray-50 px-2.5 py-1">
                  <HiMapPin className="h-3.5 w-3.5 shrink-0 text-gray-400" />
                  <span className="truncate">{member.address}</span>
                </span>
              )}
            </div>

            {member.note && (
              <div className="inline-flex items-start gap-1.5 rounded-lg border border-amber-200 bg-amber-50/70 px-3 py-1.5 text-xs text-amber-800">
                <HiDocumentText className="mt-0.5 h-3.5 w-3.5 shrink-0 text-amber-600" />
                <span className="whitespace-pre-line">{member.note}</span>
              </div>
            )}
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => setIsIssueBookOpen(true)}
              className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl border border-emerald-200 bg-emerald-50 px-3.5 py-2 text-xs font-semibold text-emerald-700 shadow-xs transition-colors hover:bg-emerald-100"
            >
              <FaBookOpen className="h-3.5 w-3.5" />
              <span>বই ইস্যু করুন</span>
            </button>

            <button
              type="button"
              onClick={() => setIsAddReportOpen(true)}
              className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl bg-blue-600 px-3.5 py-2 text-xs font-semibold text-white shadow-xs hover:bg-blue-700"
            >
              <FaPlus className="h-3 w-3" />
              <span>রিপোর্ট যোগ করুন</span>
            </button>

            <div className="relative" ref={menuRef}>
              <button
                ref={buttonRef}
                type="button"
                onClick={toggleMenu}
                className="cursor-pointer rounded-xl border border-gray-200 bg-white p-2 text-gray-500 transition-colors hover:bg-gray-100 hover:text-gray-700"
                title="More actions"
                aria-label="More actions"
              >
                <BsThreeDots className="h-4 w-4" />
              </button>

              {showMenu && (
                <div
                  className={`absolute right-0 z-50 w-52 rounded-xl border border-gray-200 bg-white p-1 shadow-xl ${
                    openUpward ? "bottom-full mb-1" : "top-full mt-1"
                  } animate-in fade-in zoom-in duration-150`}
                >
                  <button
                    type="button"
                    onClick={() => {
                      closeMenu();
                      setIsEditOpen(true);
                    }}
                    className="flex w-full cursor-pointer items-center gap-2.5 rounded-lg px-3 py-2 text-left text-xs font-medium text-gray-700 transition-colors hover:bg-gray-100"
                  >
                    <HiPencilSquare className="h-4 w-4 shrink-0 text-blue-500" />
                    <span>Edit Details</span>
                  </button>

                  <button
                    type="button"
                    onClick={handleRemove}
                    className="flex w-full cursor-pointer items-center gap-2.5 rounded-lg px-3 py-2 text-left text-xs font-medium text-red-600 transition-colors hover:bg-red-50"
                  >
                    <FaUserMinus className="h-4 w-4 shrink-0 text-red-500" />
                    <span>Remove from Branch</span>
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Three Tabs: লেনদেন, রিপোর্ট & লাইব্রেরি */}
      <div className="hide-scrollbar flex items-center gap-1.5 overflow-x-auto rounded-2xl border border-gray-200 bg-white p-1.5 shadow-2xs">
        <button
          type="button"
          onClick={() => handleTabChange("finance")}
          className={`flex flex-1 cursor-pointer items-center justify-center gap-1.5 rounded-xl px-2.5 py-2 text-xs font-bold whitespace-nowrap transition-all sm:gap-2 sm:px-4 sm:py-2.5 sm:text-sm ${
            activeTab === "finance"
              ? "bg-blue-50 text-blue-700 shadow-2xs ring-1 ring-blue-200"
              : "text-gray-500 hover:bg-gray-50 hover:text-gray-800"
          }`}
        >
          <FaReceipt className="h-3.5 w-3.5 shrink-0" />
          <span>লেনদেন</span>
        </button>

        <button
          type="button"
          onClick={() => handleTabChange("report")}
          className={`flex flex-1 cursor-pointer items-center justify-center gap-1.5 rounded-xl px-2.5 py-2 text-xs font-bold whitespace-nowrap transition-all sm:gap-2 sm:px-4 sm:py-2.5 sm:text-sm ${
            activeTab === "report"
              ? "bg-blue-50 text-blue-700 shadow-2xs ring-1 ring-blue-200"
              : "text-gray-500 hover:bg-gray-50 hover:text-gray-800"
          }`}
        >
          <FaClipboardList className="h-3.5 w-3.5 shrink-0" />
          <span>রিপোর্ট</span>
        </button>

        <button
          type="button"
          onClick={() => handleTabChange("library")}
          className={`flex flex-1 cursor-pointer items-center justify-center gap-1.5 rounded-xl px-2.5 py-2 text-xs font-bold whitespace-nowrap transition-all sm:gap-2 sm:px-4 sm:py-2.5 sm:text-sm ${
            activeTab === "library"
              ? "bg-blue-50 text-blue-700 shadow-2xs ring-1 ring-blue-200"
              : "text-gray-500 hover:bg-gray-50 hover:text-gray-800"
          }`}
        >
          <FaBookOpen className="h-3.5 w-3.5 shrink-0" />
          <span>লাইব্রেরি</span>
        </button>
      </div>

      {/* Tab Content */}
      {activeTab === "finance" ? (
        <StudentFinanceTab branchId={branchId} memberId={memberId} />
      ) : activeTab === "report" ? (
        <StudentReportTab
          branchId={branchId}
          student={{
            memberId,
            name: memberName,
            serialNo: member.serial_no,
          }}
        />
      ) : (
        <StudentLibraryTab
          branchId={branchId}
          student={{
            memberId,
            name: memberName,
            serialNo: member.serial_no,
            phone: member.phone,
          }}
        />
      )}

      {/* Edit Student Info Modal */}
      <AddEditMemberModal
        isOpen={isEditOpen}
        onClose={() => setIsEditOpen(false)}
        memberToEdit={member}
      />

      {/* Quick Add Report Modal */}
      <StudentReportModal
        isOpen={isAddReportOpen}
        onClose={() => setIsAddReportOpen(false)}
        branchId={branchId}
        student={{
          memberId,
          name: memberName,
          serialNo: member.serial_no,
        }}
      />

      {/* Quick Issue Book Modal */}
      <IssueBookModal
        isOpen={isIssueBookOpen}
        onClose={() => setIsIssueBookOpen(false)}
        branchId={branchId}
        preselectedMember={{
          id: memberId,
          name: memberName,
          serial_no: member.serial_no,
          phone: member.phone,
        }}
      />
    </div>
  );
};

export default StudentDetailsPage;
