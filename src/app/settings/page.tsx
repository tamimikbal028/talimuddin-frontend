import { FaSignOutAlt } from "react-icons/fa";
import authHooks from "@/hooks/useAuth";
import ChangePasswordCard from "@/app/settings/ChangePasswordCard";
import AccountSettings from "@/app/settings/AccountSettings";
import PrivacySettings from "@/app/settings/PrivacySettings";
import NotificationSettings from "@/app/settings/NotificationSettings";
import AppearanceSettings from "@/app/settings/AppearanceSettings";
import SupportSettings from "@/app/settings/SupportSettings";

const Settings = () => {
  const { mutate: logout, isPending: isLoggingOut } = authHooks.useLogout();

  const handleSignOut = () => {
    logout();
  };

  return (
    <>
      {/* Header */}
      <div className="mb-4 sm:mb-6">
        <h1 className="mb-1 text-xl font-bold text-gray-900 sm:mb-2 sm:text-2xl">
          Settings
        </h1>
        <p className="text-xs text-gray-600 sm:text-sm">
          Manage your account settings and preferences
        </p>
      </div>

      {/* Logout Section */}
      <div className="w-full rounded-lg bg-white p-3 shadow-sm sm:w-fit">
        <button
          onClick={handleSignOut}
          disabled={isLoggingOut}
          className="flex w-full cursor-pointer items-center justify-center space-x-3 rounded-md border border-red-600 px-3 py-2 text-sm text-red-600 transition-all hover:bg-red-600 hover:text-white disabled:opacity-50 sm:w-auto"
        >
          <FaSignOutAlt />
          <span className="font-medium">Sign Out</span>
        </button>
      </div>

      {/* Change Password Section */}
      <div className="mt-5">
        <ChangePasswordCard />
      </div>

      <div className="hidden space-y-5">
        <AccountSettings />
        <PrivacySettings />
        <NotificationSettings />
        <AppearanceSettings />
        <SupportSettings />
      </div>
    </>
  );
};

export default Settings;
