import { Outlet, NavLink } from "react-router-dom";
import { FaGraduationCap, FaArrowLeft } from "react-icons/fa";

const RegisterLayout = () => {
  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-950 flex flex-col items-center justify-center p-4 py-12 transition-colors duration-300">
      <div className="w-full max-w-2xl bg-white dark:bg-slate-900 rounded-2xl shadow-xl border border-slate-200 dark:border-slate-800 overflow-hidden animate-fadeIn">
        <div className="p-8 border-b border-slate-100 dark:border-slate-800 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="bg-violet-600 p-2 rounded-lg text-white">
              <FaGraduationCap className="text-2xl" />
            </div>
            <div>
              <h1 className="text-2xl font-bold text-slate-900 dark:text-white font-spectral">Join NexusLearn</h1>
              <p className="text-slate-500 dark:text-slate-400 text-sm">Create your account to get started</p>
            </div>
          </div>
          <NavLink to="/" className="flex items-center gap-2 text-violet-600 hover:text-violet-700 font-semibold transition-colors">
            <FaArrowLeft />
            Back to Login
          </NavLink>
        </div>

        <div className="flex border-b border-slate-100 dark:border-slate-800">
          <NavLink
            to="reg_student"
            className={({ isActive }) =>
              `flex-1 py-4 text-center font-semibold transition-all ${
                isActive
                  ? "text-violet-600 border-b-2 border-violet-600 bg-violet-50/50 dark:bg-violet-900/10"
                  : "text-slate-500 hover:text-slate-700 dark:hover:text-slate-300"
              }`
            }
          >
            Student Registration
          </NavLink>
          <NavLink
            to="reg_staff"
            className={({ isActive }) =>
              `flex-1 py-4 text-center font-semibold transition-all ${
                isActive
                  ? "text-violet-600 border-b-2 border-violet-600 bg-violet-50/50 dark:bg-violet-900/10"
                  : "text-slate-500 hover:text-slate-700 dark:hover:text-slate-300"
              }`
            }
          >
            Staff Registration
          </NavLink>
        </div>

        <div className="p-8">
          <Outlet />
        </div>
      </div>
    </div>
  );
};

export default RegisterLayout;
