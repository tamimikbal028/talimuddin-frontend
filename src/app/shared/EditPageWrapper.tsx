import type { ReactNode } from "react";
import { useNavigate } from "react-router-dom";
import { FaArrowLeft } from "react-icons/fa";

export interface TabConfig<T extends string = string> {
  id: T;
  label: string;
  icon: ReactNode;
  content: ReactNode;
}

interface EditPageWrapperProps<T extends string = string> {
  title: string;
  subtitle?: string | null;
  backUrl?: string;
  onBack?: () => void;
  tabs: TabConfig<T>[];
  activeTab: T;
  onTabChange: (tabId: T) => void;
}

const EditPageWrapper = <T extends string>({
  title,
  subtitle,
  backUrl,
  onBack,
  tabs,
  activeTab,
  onTabChange,
}: EditPageWrapperProps<T>) => {
  const navigate = useNavigate();

  const handleBack = () => {
    if (onBack) {
      onBack();
    } else if (backUrl) {
      navigate(backUrl);
    } else {
      navigate(-1);
    }
  };

  const activeTabContent = tabs.find((t) => t.id === activeTab)?.content;

  return (
    <div>
      {/* Header */}
      <div className="border-b border-gray-200 bg-gray-50 px-1 sm:px-0">
        <div className="mx-auto">
          {/* Title Section */}
          <div className="flex items-center justify-between border-b border-gray-100 py-3">
            <div className="flex min-w-0 items-center gap-3">
              <button
                onClick={handleBack}
                className="flex h-9 w-9 shrink-0 cursor-pointer items-center justify-center rounded-xl border-none bg-gray-100 text-gray-600 transition-all outline-none hover:bg-gray-200 hover:text-gray-900 active:scale-95 sm:h-10 sm:w-10"
                aria-label="Go back"
              >
                <FaArrowLeft className="text-sm sm:text-base" />
              </button>
              <div className="min-w-0">
                <h1 className="truncate text-lg font-bold tracking-tight text-gray-900 sm:text-xl">
                  {title}
                </h1>
                {subtitle && (
                  <p className="truncate text-xs font-semibold text-gray-500">
                    {subtitle}
                  </p>
                )}
              </div>
            </div>
          </div>

          {/* Tab Navigation */}
          <div className="hide-scrollbar flex gap-2 overflow-x-auto py-3">
            {tabs.map((tab) => (
              <button
                key={tab.id}
                onClick={() => onTabChange(tab.id)}
                className={`flex shrink-0 cursor-pointer items-center gap-2 rounded-xl border-none px-3.5 py-2 text-xs font-semibold transition-all duration-200 outline-none sm:gap-2.5 sm:px-5 sm:py-2.5 sm:text-sm ${
                  activeTab === tab.id
                    ? "bg-linear-to-r from-blue-600 to-blue-500 text-white shadow-lg shadow-blue-200"
                    : "bg-gray-50 text-gray-600 hover:bg-gray-100 hover:text-gray-900"
                }`}
              >
                <span className="text-sm sm:text-base">{tab.icon}</span>
                <span className="whitespace-nowrap">{tab.label}</span>
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Tab Content */}
      <div className="py-3">{activeTabContent}</div>
    </div>
  );
};

export default EditPageWrapper;
