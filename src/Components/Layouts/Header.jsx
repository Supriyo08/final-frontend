import { useContext } from "react";
import { Link, useNavigate } from "react-router-dom";
import UserContext from "../../Hooks/UserContext";
import { FaGraduationCap, FaSignOutAlt, FaUserCircle } from "react-icons/fa";

const Header = () => {
  const { user, setUser } = useContext(UserContext);
  const navigate = useNavigate();

  const logout = () => {
    setUser(null);
    localStorage.removeItem("userDetails");
    navigate("/");
  };

  return (
    <header className="fixed top-0 left-0 right-0 h-16 bg-white dark:bg-slate-900 border-b border-slate-200 dark:border-slate-800 z-50 flex items-center justify-between px-6 transition-colors duration-300">
      <Link to="/dash" className="flex items-center gap-2 group">
        <FaGraduationCap className="text-3xl text-violet-600 group-hover:scale-110 transition-transform" />
        <span className="text-xl font-spectral font-bold tracking-tight bg-gradient-to-r from-violet-600 to-indigo-600 bg-clip-text text-transparent">
          NexusLearn
        </span>
      </Link>

      <div className="flex items-center gap-4">
        <div className="flex items-center gap-3 pr-4 border-r border-slate-200 dark:border-slate-800">
          <div className="text-right hidden sm:block">
            <p className="text-sm font-semibold text-slate-900 dark:text-slate-100 leading-tight">
              {user?.name || "User"}
            </p>
            <p className="text-xs text-slate-500 dark:text-slate-400 capitalize">
              {user?.userType}
            </p>
          </div>
          <Link to="/dash/profile">
            <FaUserCircle className="text-3xl text-slate-400 hover:text-violet-500 transition-colors cursor-pointer" />
          </Link>
        </div>

        <button
          onClick={logout}
          className="flex items-center gap-2 px-3 py-2 text-sm font-medium text-red-600 hover:bg-red-50 dark:hover:bg-red-900/20 rounded-lg transition-all"
        >
          <FaSignOutAlt />
          <span className="hidden sm:inline">Logout</span>
        </button>
      </div>
    </header>
  );
};

export default Header;
