import { FaTimes, FaThumbtack, FaCalendarAlt, FaUserTie } from "react-icons/fa";
import { formatPostDateTime, formatRelativeTime } from "@/utils/dateUtils";
import type { Notice } from "@/types";

interface NoticeDetailModalProps {
  notice: Notice | null;
  onClose: () => void;
}

const NoticeDetailModal = ({ notice, onClose }: NoticeDetailModalProps) => {
  if (!notice) return null;

  return (
    <div className="animate-in fade-in fixed inset-0 z-50 flex items-center justify-center bg-gray-900/60 p-3 backdrop-blur-xs transition-opacity sm:p-4">
      <div className="flex max-h-[88vh] w-full max-w-2xl flex-col overflow-hidden rounded-2xl bg-white shadow-2xl ring-1 ring-gray-200">
        {/* Header */}
        <div className="flex items-start justify-between border-b border-gray-100 p-4 pb-3 sm:p-6 sm:pb-4">
          <div className="min-w-0 space-y-2 pr-3 sm:pr-4">
            {notice.is_pinned && (
              <div className="flex items-center gap-1.5">
                <span className="inline-flex items-center gap-1 rounded-full border border-amber-200 bg-amber-50/80 px-2.5 py-0.5 text-xs font-semibold text-amber-700">
                  <FaThumbtack className="h-2.5 w-2.5" />
                  পিন করা (Pinned)
                </span>
              </div>
            )}

            <h2 className="text-lg font-bold tracking-tight text-gray-900 sm:text-xl">
              {notice.title}
            </h2>

            <div className="flex flex-wrap items-center gap-x-4 gap-y-1.5 text-xs text-gray-500">
              <span className="flex items-center gap-1.5">
                <FaCalendarAlt className="h-3 w-3 text-gray-400" />
                {formatPostDateTime(notice.created_at)} (
                {formatRelativeTime(notice.created_at)})
              </span>
              {notice.author && (
                <span className="flex items-center gap-1.5 font-medium text-gray-700">
                  <FaUserTie className="h-3 w-3 text-gray-400" />
                  {notice.author.full_name || notice.author.user_name}
                </span>
              )}
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="shrink-0 rounded-lg p-1.5 text-gray-400 transition-colors hover:bg-gray-100 hover:text-gray-600"
          >
            <FaTimes className="h-4 w-4" />
          </button>
        </div>

        {/* Content Body */}
        <div className="space-y-4 overflow-y-auto p-4 text-sm leading-relaxed whitespace-pre-line text-gray-700 sm:p-6">
          {notice.content}
        </div>

        {/* Footer */}
        <div className="flex items-center justify-end border-t border-gray-100 bg-gray-50/60 px-4 py-3 sm:px-6">
          <button
            type="button"
            onClick={onClose}
            className="rounded-xl border border-gray-200 bg-white px-4 py-2 text-xs font-semibold text-gray-700 shadow-2xs transition-colors hover:bg-gray-100"
          >
            বন্ধ করুন (Close)
          </button>
        </div>
      </div>
    </div>
  );
};

export default NoticeDetailModal;
