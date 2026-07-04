import { useContext } from "react";
import UserContext from "../../Hooks/UserContext";
import { 
  FaUserGraduate, 
  FaChalkboardTeacher, 
  FaBookReader, 
  FaCalendarCheck,
  FaGraduationCap 
} from "react-icons/fa";
import { Link } from "react-router-dom";

const Dash = () => {
  const { user } = useContext(UserContext);

  const stats = [
    { label: "My Papers", count: "8", icon: <FaBookReader />, color: "bg-blue-500", link: "/dash/paper" },
    { label: "Attendance", count: "92%", icon: <FaCalendarCheck />, color: "bg-green-500", link: "/dash/attendance" },
  ];

  return (
    <div className="space-y-8 animate-fadeIn">
      <header className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold text-slate-900 dark:text-white">
            Welcome back, {user?.name?.split(" ")[0] || "User"}!
          </h1>
          <p className="text-slate-500 dark:text-slate-400 mt-1">
            Here's what's happening with your studies today.
          </p>
        </div>
        <div className="flex items-center gap-3 px-4 py-2 bg-violet-100 dark:bg-violet-900/30 text-violet-700 dark:text-violet-300 rounded-full w-fit">
          {user?.userType === "staff" ? <FaChalkboardTeacher /> : <FaUserGraduate />}
          <span className="text-sm font-semibold capitalize">{user?.userType} Account</span>
        </div>
      </header>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {stats.map((stat, i) => (
          <Link 
            key={i} 
            to={stat.link}
            className="group p-6 bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm hover:shadow-md transition-all hover:-translate-y-1"
          >
            <div className="flex items-center justify-between mb-4">
              <div className={`p-3 rounded-xl ${stat.color} text-white shadow-lg`}>
                {stat.icon}
              </div>
              <span className="text-2xl font-bold text-slate-900 dark:text-white group-hover:text-violet-600 transition-colors">
                {stat.count}
              </span>
            </div>
            <h3 className="text-slate-500 dark:text-slate-400 font-medium">{stat.label}</h3>
          </Link>
        ))}
      </div>

      <section className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        <div className="bg-white dark:bg-slate-900 p-6 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm">
          <h2 className="text-xl font-bold mb-6 text-slate-900 dark:text-white">Recent Updates</h2>
          <div className="space-y-4">
            {[1, 2, 3].map((item) => (
              <div key={item} className="flex gap-4 p-4 rounded-xl hover:bg-slate-50 dark:hover:bg-slate-800/50 transition-colors border border-transparent hover:border-slate-100 dark:hover:border-slate-700">
                <div className="w-12 h-12 rounded-full bg-slate-100 dark:bg-slate-800 flex items-center justify-center text-violet-600 font-bold">
                  {item}
                </div>
                <div>
                  <h4 className="font-semibold text-slate-900 dark:text-white">New Notes Added: Operating Systems</h4>
                  <p className="text-sm text-slate-500 dark:text-slate-400">Added by Prof. Sarah • 2 hours ago</p>
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="bg-gradient-to-br from-violet-600 to-indigo-700 p-8 rounded-2xl text-white shadow-xl shadow-violet-500/20 relative overflow-hidden">
          <div className="relative z-10">
            <h2 className="text-2xl font-bold mb-2">Need Help?</h2>
            <p className="text-violet-100 mb-6 opacity-90">Check out the documentation or contact support for any issues with your account.</p>
            <button className="px-6 py-2 bg-white text-violet-600 font-bold rounded-lg hover:bg-violet-50 transition-colors">
              Get Support
            </button>
          </div>
          <FaGraduationCap className="absolute -bottom-10 -right-10 text-[200px] opacity-10 rotate-12" />
        </div>
      </section>
    </div>
  );
};

export default Dash;
