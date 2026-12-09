import { NavLink, useLocation } from "react-router-dom";
import {
  FaCodeBranch,
  FaCog,
  FaSignOutAlt,
  FaBullhorn,
} from "react-icons/fa";
import authHooks from "@/hooks/useAuth";
import { FEATURE_FLAGS as flags } from "@/constants";
import InstallAppAction from "@/layout/InstallAppAction";

const MobileTopNavbar = () => {
  const { isAuthenticated, can_access_notices } = authHooks.useUser();
  const { mutate: logout, isPending: isLoggingOut } = authHooks.useLogout();
  const location = useLocation();

  const navItems = [
    {
      to: "/branch",
      icon: FaCodeBranch,
      label: "Branch",
      display: flags.BRANCH,
    },
    {
      to: "/notices",
      icon: FaBullhorn,
      label: "Notice",
      display: flags.NOTICE && can_access_notices,
    },
    {
      to: "/settings",
      icon: FaCog,
      label: "Settings",
      display: flags.SETTINGS && isAuthenticated,
    },
  ];


  const displayNavItems = navItems.filter((item) => item.display);

  return (
    <div className="sticky top-0 z-40 md:hidden">
      <header className="flex h-14 w-full items-center justify-between gap-2 border-b border-gray-200/80 bg-white/95 px-2.5 shadow-xs backdrop-blur-md sm:px-3">
        {/* Left: Brand */}
        <NavLink
          to="/"
          className="flex min-w-0 items-center gap-2 transition-transform active:scale-95"
        >
          <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-linear-to-br from-blue-600 to-indigo-700 text-xs font-black text-white shadow-xs">
            TR
          </div>
          <div className="flex min-w-0 flex-col">
            <span className="truncate text-sm leading-tight font-bold tracking-tight text-gray-900">
              Talimuddin
            </span>
            <span className="truncate text-[10px] leading-none font-medium text-gray-500">
              Management
            </span>
          </div>
        </NavLink>

        {/* Right: Quick Navigation Options & Logout / Sign In */}
        <div className="flex shrink-0 items-center gap-1.5">
          <nav className="flex items-center gap-1">
            {displayNavItems.map(({ to, icon: Icon, label }) => {
              const isActive =
                to === "/branch"
                  ? location.pathname.startsWith("/branch")
                  : location.pathname.startsWith(to);

              return (
                <NavLink
                  key={to}
                  to={to}
                  title={label}
                  className={`flex items-center gap-1.5 rounded-lg px-2 py-1.5 text-xs font-medium transition-all sm:px-2.5 ${
                    isActive
                      ? "bg-blue-50 font-semibold text-blue-600 shadow-xs ring-1 ring-blue-500/15"
                      : "text-gray-600 hover:bg-gray-100 hover:text-gray-900"
                  }`}
                >
                  <Icon
                    className={`h-3.5 w-3.5 shrink-0 ${
                      isActive ? "text-blue-600" : "text-gray-500"
                    }`}
                  />
                  <span className="hidden min-[390px]:inline">{label}</span>
                </NavLink>
              );
            })}
          </nav>

          {isAuthenticated ? (
            <button
              type="button"
              onClick={() => logout()}
              disabled={isLoggingOut}
              title="Sign Out"
              className="flex h-8 w-8 items-center justify-center rounded-lg border border-red-200/80 bg-red-50/60 text-red-600 transition-colors hover:bg-red-100 active:scale-95 disabled:opacity-50"
              aria-label="Sign Out"
            >
              <FaSignOutAlt className="h-3.5 w-3.5" />
            </button>
          ) : (
            <NavLink
              to="/login"
              className="rounded-lg bg-blue-600 px-3 py-1.5 text-xs font-semibold text-white shadow-xs hover:bg-blue-700 active:scale-95"
            >
              Sign In
            </NavLink>
          )}
        </div>
      </header>

      <div className="border-b border-blue-100 bg-white px-3 py-2">
        <InstallAppAction compact />
      </div>
    </div>
  );
};

export default MobileTopNavbar;
