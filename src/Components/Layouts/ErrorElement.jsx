import { useRouteError, Link } from "react-router-dom";
import { FaExclamationTriangle, FaHome } from "react-icons/fa";

const ErrorElement = () => {
  const error = useRouteError();
  console.error(error);

  return (
    <div className="min-h-screen flex flex-col items-center justify-center bg-slate-50 dark:bg-slate-950 p-6 text-center">
      <div className="bg-red-100 dark:bg-red-900/30 p-6 rounded-full mb-6">
        <FaExclamationTriangle className="text-6xl text-red-600 dark:text-red-500" />
      </div>
      <h1 className="text-4xl font-bold text-slate-900 dark:text-white mb-4 font-spectral">
        Oops! Something went wrong
      </h1>
      <p className="text-slate-600 dark:text-slate-400 mb-8 max-w-md">
        {error.statusText || error.message || "An unexpected error occurred. Please try again later."}
      </p>
      <Link
        to="/dash"
        className="flex items-center gap-2 px-6 py-3 bg-violet-600 hover:bg-violet-700 text-white font-bold rounded-xl shadow-lg transition-all active:scale-95"
      >
        <FaHome />
        Back to Dashboard
      </Link>
    </div>
  );
};

export default ErrorElement;
