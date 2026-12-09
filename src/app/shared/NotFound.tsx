import { FaExclamationTriangle } from "react-icons/fa";
import { NavLink } from "react-router";

const NotFound = () => {
  return (
    <div className="mx-auto max-w-4xl rounded-xl border bg-white px-4 py-12 sm:px-6 sm:py-16 lg:px-8">
      <div className="text-center">
        <FaExclamationTriangle className="mx-auto mb-5 h-12 w-12 text-yellow-500 sm:mb-6 sm:h-16 sm:w-16" />
        <h1 className="mb-3 text-2xl font-bold text-gray-900 sm:mb-4 sm:text-4xl">
          404 - Page Not Found
        </h1>
        <p className="mb-6 text-base text-gray-600 sm:mb-8 sm:text-xl">
          Sorry, the page you are looking for doesn't exist.
        </p>
        <NavLink
          to="/"
          className="inline-flex items-center rounded-lg bg-blue-600 px-6 py-3 text-white transition-colors hover:bg-blue-700"
        >
          Go back home
        </NavLink>
      </div>
    </div>
  );
};

export default NotFound;

