import { useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { BsThreeDots } from "react-icons/bs";
import { FaPlus, FaUserMinus } from "react-icons/fa";
import {
  HiPencilSquare,
  HiPhone,
  HiMapPin,
  HiEnvelope,
  HiDocumentText,
} from "react-icons/hi2";
import branchHooks from "@/hooks/useBranch";
import confirm from "@/utils/sweetAlert";
import dropdownHooks from "@/hooks/useDropdown";
import type { BranchMember } from "@/types";

interface BranchMemberCardProps {
  member: BranchMember;
  isStrictAdmin?: boolean;
  onEdit?: (member: BranchMember) => void;
  onAddReport?: (member: BranchMember) => void;
}

const BranchMemberCard = ({
  member,
  isStrictAdmin = false,
  onEdit,
  onAddReport,
}: BranchMemberCardProps) => {
  const { branchId } = useParams<{ branchId: string }>();
  const navigate = useNavigate();
  const [isNoteExpanded, setIsNoteExpanded] = useState(false);

  const { user, meta } = member;
  const isManual = meta.is_manual ?? !user?.id;
  const memberName = member.name || user?.full_name || "Student";
  const memberId = member.id || meta.member_id;

  const {
    isOpen: showMenu,
    openUpward,
    menuRef,
    triggerRef: buttonRef,
    toggle: toggleMenu,
    close: closeMenu,
  } = dropdownHooks.useDropdown();

  const { mutate: removeMember } = branchHooks.useRemoveBranchMember();

  const canManage = meta.can_manage;

  const handleCardClick = () => {
    if (!isStrictAdmin || !branchId || !memberId) return;
    navigate(`/branch/branches/${branchId}/members/${memberId}`);
  };

  const handleRemove = async () => {
    closeMenu();
    const ok = await confirm({
      title: "Remove Student?",
      text: `${memberName} will be removed from this branch.`,
      confirmButtonText: "Yes, remove",
      icon: "warning",
    });
    if (ok) {
      removeMember({
        memberId: meta.member_id,
        userId: user?.id || undefined,
      });
    }
  };

  const getRoleBadge = () => {
    if (meta.is_admin) {
      return (
        <span className="shrink-0 rounded-full border border-indigo-200/90 bg-indigo-50 px-2.5 py-0.5 text-[10px] font-bold text-indigo-700 shadow-2xs">
          Admin
        </span>
      );
    }
    if (meta.is_moderator) {
      return (
        <span className="shrink-0 rounded-full border border-purple-200/90 bg-purple-50 px-2.5 py-0.5 text-[10px] font-bold text-purple-700 shadow-2xs">
          Moderator
        </span>
      );
    }
    return null;
  };

  return (
    <div
      onClick={handleCardClick}
      className={`group flex flex-col rounded-2xl border p-3 shadow-xs transition-all duration-200 ${
        isStrictAdmin ? "cursor-pointer" : ""
      } ${
        meta.is_self
          ? "border-blue-300 bg-white ring-2 ring-blue-500/10 hover:border-blue-400 hover:shadow-md"
          : "border-gray-300 bg-white hover:border-blue-300 hover:shadow-md"
      }`}
    >
      <div className="flex w-full items-center justify-between">
        <div className="flex min-w-0 items-center space-x-3.5 sm:space-x-4">
          <div className="min-w-0 flex-1">
            <div className="flex flex-wrap items-center gap-1.5 sm:gap-2">
              {member.serial_no != null && (
                <span className="shrink-0 rounded-md border border-slate-200/90 bg-slate-100 px-1.5 py-0.5 font-mono text-[11px] font-bold text-slate-700 shadow-2xs">
                  #{member.serial_no}
                </span>
              )}
              <span className="text-sm font-bold tracking-tight text-gray-900 sm:text-base">
                {memberName}
              </span>
              {member.blood_group && (
                <span className="shrink-0 rounded-md border border-rose-200/90 bg-rose-50 px-2 py-0.5 text-[10px] font-bold text-rose-600 shadow-2xs">
                  {member.blood_group}
                </span>
              )}
              {getRoleBadge()}
              {meta.is_self && (
                <span className="shrink-0 rounded-full border border-blue-200 bg-blue-50 px-2 py-0.5 text-[10px] font-semibold text-blue-700">
                  You
                </span>
              )}
            </div>

            <div className="mt-1.5 flex flex-wrap items-center gap-2 text-xs">
              {!isManual && user?.user_name && (
                <span className="inline-flex items-center gap-1.5 rounded-lg border border-gray-200/70 bg-gray-50/80 px-2.5 py-1 text-xs font-medium text-gray-600">
                  @{user.user_name}
                </span>
              )}
              {member.phone && (
                <a
                  href={`tel:${member.phone}`}
                  onClick={(e) => e.stopPropagation()}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-gray-200/70 bg-gray-50/80 px-2.5 py-1 text-xs font-medium text-gray-700 transition-colors hover:bg-gray-100"
                >
                  <HiPhone className="h-3.5 w-3.5 shrink-0 text-gray-400" />
                  <span>{member.phone}</span>
                </a>
              )}
              {member.email && (
                <a
                  href={`mailto:${member.email}`}
                  onClick={(e) => e.stopPropagation()}
                  className="inline-flex max-w-65 items-center gap-1.5 truncate rounded-lg border border-gray-200/70 bg-gray-50/80 px-2.5 py-1 text-xs text-gray-600 transition-colors hover:bg-gray-100"
                  title={member.email}
                >
                  <HiEnvelope className="h-3.5 w-3.5 shrink-0 text-gray-400" />
                  <span className="truncate">{member.email}</span>
                </a>
              )}
              {member.address && (
                <span
                  className="inline-flex max-w-75 items-center gap-1.5 truncate rounded-lg border border-gray-200/70 bg-gray-50/80 px-2.5 py-1 text-xs text-gray-600"
                  title={member.address}
                >
                  <HiMapPin className="h-3.5 w-3.5 shrink-0 text-gray-400" />
                  <span className="truncate">{member.address}</span>
                </span>
              )}
              {member.note && (
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    setIsNoteExpanded((prev) => !prev);
                  }}
                  className={`inline-flex cursor-pointer items-center gap-1.5 rounded-lg border border-amber-200/80 bg-amber-50/70 px-2.5 py-1 text-left text-xs font-medium text-amber-800 transition-all hover:bg-amber-100/80 ${
                    isNoteExpanded
                      ? "w-full max-w-full whitespace-pre-line"
                      : "max-w-80 truncate"
                  }`}
                  title={
                    isNoteExpanded
                      ? "ক্লিক করে ছোট করুন"
                      : "ক্লিক করে পুরো নোটটি দেখুন"
                  }
                >
                  <HiDocumentText className="mt-0.5 h-3.5 w-3.5 shrink-0 self-start text-amber-600" />
                  <span
                    className={
                      isNoteExpanded
                        ? "leading-relaxed break-words"
                        : "truncate"
                    }
                  >
                    {member.note}
                  </span>
                </button>
              )}
            </div>
          </div>
        </div>

        {/* Right Actions: + Add Report button & 3-dot Menu */}
        <div
          className="ml-3 flex shrink-0 items-center gap-1.5 sm:gap-2"
          onClick={(e) => e.stopPropagation()}
        >
          {isStrictAdmin && onAddReport && (
            <button
              type="button"
              onClick={() => onAddReport(member)}
              className="inline-flex h-8 w-8 cursor-pointer items-center justify-center rounded-lg border border-blue-200 bg-blue-50 text-blue-600 transition-colors hover:bg-blue-100 hover:text-blue-700"
              title="রিপোর্ট যোগ করুন"
              aria-label="রিপোর্ট যোগ করুন"
            >
              <FaPlus className="h-3.5 w-3.5" />
            </button>
          )}

          {canManage && (
            <div className="relative" ref={menuRef}>
              <button
                ref={buttonRef}
                onClick={toggleMenu}
                className="rounded-lg p-2 text-gray-500 transition-colors hover:bg-gray-100 hover:text-gray-700"
                title="More actions"
              >
                <BsThreeDots className="h-5 w-5" />
              </button>

              {showMenu && (
                <div
                  className={`absolute right-0 z-50 w-52 rounded-xl border border-gray-200 bg-white p-1 shadow-xl ${
                    openUpward ? "bottom-full mb-1" : "top-full mt-1"
                  } animate-in fade-in zoom-in duration-150`}
                >
                  {onEdit && (
                    <button
                      onClick={() => {
                        closeMenu();
                        onEdit(member);
                      }}
                      className="flex w-full items-center gap-2.5 rounded-lg px-3 py-2 text-left text-xs font-medium text-gray-700 transition-colors hover:bg-gray-100"
                    >
                      <HiPencilSquare className="h-4 w-4 shrink-0 text-blue-500" />
                      <span>Edit Details</span>
                    </button>
                  )}

                  <button
                    onClick={handleRemove}
                    className="flex w-full items-center gap-2.5 rounded-lg px-3 py-2 text-left text-xs font-medium text-red-600 transition-colors hover:bg-red-50"
                  >
                    <FaUserMinus className="h-4 w-4 shrink-0 text-red-500" />
                    <span>Remove from Branch</span>
                  </button>
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default BranchMemberCard;
