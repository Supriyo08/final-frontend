import { useContext, useEffect, useState } from "react";
import UserContext from "../../Hooks/UserContext";
import axios from "../../config/api/axios";
import { Link } from "react-router-dom";
import {
  FaUserGraduate,
  FaChalkboardTeacher,
  FaBookOpen,
  FaCalendarCheck,
  FaAward,
  FaTasks,
  FaGraduationCap,
  FaArrowRight,
  FaRobot,
  FaChartLine,
  FaUserPlus,
  FaUserShield,
  FaPlusCircle,
  FaClipboardCheck,
  FaLayerGroup,
} from "react-icons/fa";

const Dash = () => {
  const { user } = useContext(UserContext);
  const isStudent = user?.userType === "student";
  const role = (user?.role || "").toLowerCase();

  const [loading, setLoading] = useState(true);
  const [papers, setPapers] = useState([]);
  const [perf, setPerf] = useState(null);
  const [pending, setPending] = useState(0);

  useEffect(() => {
    let active = true;
    (async () => {
      if (!user?._id) return;
      try {
        const res = await axios.get(`/paper/${user.userType}/${user._id}`);
        if (active) setPapers(Array.isArray(res.data) ? res.data : []);
      } catch {
        if (active) setPapers([]);
      }
      if (isStudent) {
        try {
          const res = await axios.get(
            `/reports/student/${user._id}/performance.json?ai=0`
          );
          if (active) setPerf(res.data);
        } catch {
          /* no data yet */
        }
      } else if (role === "hod" && user.department) {
        try {
          const res = await axios.get(`/staff/approve/${user.department}`);
          if (active) setPending(Array.isArray(res.data) ? res.data.length : 0);
        } catch {
          if (active) setPending(0);
        }
      }
      if (active) setLoading(false);
    })();
    return () => {
      active = false;
    };
  }, [user, isStudent, role]);

  const today = new Date().toLocaleDateString("en-US", {
    weekday: "long",
    month: "long",
    day: "numeric",
  });

  const firstName = user?.name?.split(" ")[0] || "there";

  // ---- Stat cards (real data) ----
  const stats = isStudent
    ? [
        { label: "My Papers", value: papers.length, icon: <FaBookOpen />, accent: "violet", to: "/dash/paper" },
        { label: "Attendance", value: perf ? `${perf.attendancePercent ?? 0}%` : "—", icon: <FaCalendarCheck />, accent: "emerald", to: "/dash/attendance" },
        { label: "CGPA", value: perf ? (perf.cgpa ?? 0).toFixed(2) : "—", icon: <FaAward />, accent: "amber", to: "/dash/performance" },
        { label: "Assignments", value: perf ? perf.assignments?.submitted ?? 0 : "—", icon: <FaTasks />, accent: "blue", to: "/dash/paper" },
      ]
    : [
        { label: "My Papers", value: papers.length, icon: <FaBookOpen />, accent: "violet", to: "/dash/paper" },
        { label: "Attendance", value: "Manage", icon: <FaClipboardCheck />, accent: "emerald", to: "/dash/attendance" },
        { label: "Internal Marks", value: "Publish", icon: <FaChartLine />, accent: "blue", to: "/dash/internal" },
        role === "hod"
          ? { label: "Pending Approvals", value: pending, icon: <FaUserShield />, accent: "amber", to: "/dash/approve_staff" }
          : { label: "Schedule", value: "View", icon: <FaCalendarCheck />, accent: "amber", to: "/dash/time_schedule" },
      ];

  const accentMap = {
    violet: "bg-violet-500 shadow-violet-500/30",
    emerald: "bg-emerald-500 shadow-emerald-500/30",
    amber: "bg-amber-500 shadow-amber-500/30",
    blue: "bg-blue-500 shadow-blue-500/30",
  };

  // ---- Quick actions (role-aware) ----
  const actions = isStudent
    ? [
        { label: "AI Assistant", desc: "Ask anything", icon: <FaRobot />, to: "/dash/assistant" },
        { label: "My Performance", desc: "Report & PDF", icon: <FaChartLine />, to: "/dash/performance" },
        { label: "Join a Paper", desc: "Enroll", icon: <FaUserPlus />, to: "/dash/join_paper" },
        { label: "AI Tutor", desc: "Study help", icon: <FaGraduationCap />, to: "/dash/assistant" },
      ]
    : [
        { label: "AI Assistant", desc: "Ask anything", icon: <FaRobot />, to: "/dash/assistant" },
        { label: "Take Attendance", desc: "Record", icon: <FaClipboardCheck />, to: "/dash/attendance" },
        { label: "Internal Marks", desc: "Publish", icon: <FaChartLine />, to: "/dash/internal" },
        role === "hod"
          ? { label: "Add Paper", desc: "New subject", icon: <FaPlusCircle />, to: "/dash/add_paper" }
          : { label: "Schedule", desc: "Timetable", icon: <FaCalendarCheck />, to: "/dash/time_schedule" },
      ];

  const paperName = (p) => p.paper || "Untitled";

  return (
    <div className="space-y-6 animate-fadeIn">
      {/* Hero */}
      <header className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-violet-600 via-violet-600 to-indigo-700 p-6 sm:p-8 text-white shadow-xl shadow-violet-500/20">
        <div className="relative z-10 flex flex-col md:flex-row md:items-center md:justify-between gap-4">
          <div>
            <p className="text-violet-200 text-sm font-medium mb-1">{today}</p>
            <h1 className="text-3xl sm:text-4xl font-bold font-spectral">
              Welcome back, {firstName}!
            </h1>
            <p className="text-violet-100/90 mt-1">
              {isStudent
                ? "Here's a snapshot of your learning today."
                : "Here's what's happening across your classes."}
            </p>
          </div>
          <div className="flex items-center gap-2.5 px-4 py-2 bg-white/15 backdrop-blur rounded-full w-fit border border-white/20">
            {isStudent ? <FaUserGraduate /> : <FaChalkboardTeacher />}
            <span className="text-sm font-semibold capitalize">
              {user?.role && !isStudent ? `${user.role} · ` : ""}
              {user?.userType} Account
            </span>
          </div>
        </div>
        <FaGraduationCap className="absolute -bottom-8 -right-6 text-[180px] opacity-10 rotate-12 pointer-events-none" />
      </header>

      {/* Stats */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {stats.map((s, i) => (
          <Link
            key={i}
            to={s.to}
            className="group p-5 bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm hover:shadow-lg hover:-translate-y-1 transition-all"
          >
            <div className="flex items-center justify-between mb-3">
              <div className={`p-2.5 rounded-xl text-white shadow-lg ${accentMap[s.accent]}`}>
                {s.icon}
              </div>
              <FaArrowRight className="text-slate-300 dark:text-slate-700 group-hover:text-violet-500 group-hover:translate-x-1 transition-all" />
            </div>
            <p className="text-2xl font-bold text-slate-900 dark:text-white">
              {loading ? "…" : s.value}
            </p>
            <p className="text-sm text-slate-500 dark:text-slate-400 font-medium">
              {s.label}
            </p>
          </Link>
        ))}
      </div>

      {/* Main grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* My Papers (real) */}
        <div className="lg:col-span-2 bg-white dark:bg-slate-900 p-6 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm">
          <div className="flex items-center justify-between mb-5">
            <h2 className="text-lg font-bold text-slate-900 dark:text-white flex items-center gap-2">
              <FaLayerGroup className="text-violet-500" /> My Papers
            </h2>
            <Link to="/dash/paper" className="text-sm font-semibold text-violet-600 hover:text-violet-700">
              View all
            </Link>
          </div>

          {loading ? (
            <div className="grid sm:grid-cols-2 gap-3">
              {[0, 1, 2, 3].map((i) => (
                <div key={i} className="h-20 rounded-xl bg-slate-100 dark:bg-slate-800 animate-pulse" />
              ))}
            </div>
          ) : papers.length ? (
            <div className="grid sm:grid-cols-2 gap-3">
              {papers.slice(0, 6).map((p) => (
                <Link
                  key={p._id}
                  to={`/dash/paper/${p._id}`}
                  className="group flex items-center gap-3 p-4 rounded-xl border border-slate-100 dark:border-slate-800 hover:border-violet-300 dark:hover:border-violet-700 hover:bg-violet-50/50 dark:hover:bg-violet-900/10 transition-all"
                >
                  <div className="w-11 h-11 rounded-xl bg-violet-100 dark:bg-violet-900/30 flex items-center justify-center text-violet-600 dark:text-violet-400 shrink-0">
                    <FaBookOpen />
                  </div>
                  <div className="min-w-0">
                    <p className="font-semibold text-slate-900 dark:text-white truncate uppercase text-sm tracking-tight">
                      {paperName(p)}
                    </p>
                    <p className="text-xs text-slate-500 dark:text-slate-400 truncate">
                      {p.teacher?.name ? p.teacher.name : `Sem ${p.semester || "-"} · ${p.year || ""}`}
                    </p>
                  </div>
                  <FaArrowRight className="ml-auto text-slate-300 dark:text-slate-700 group-hover:text-violet-500 group-hover:translate-x-1 transition-all shrink-0" />
                </Link>
              ))}
            </div>
          ) : (
            <div className="text-center py-10 border-2 border-dashed border-slate-200 dark:border-slate-800 rounded-2xl">
              <FaBookOpen className="text-3xl text-slate-300 dark:text-slate-700 mx-auto mb-3" />
              <p className="text-slate-500 dark:text-slate-400 mb-4">No papers yet.</p>
              <Link
                to={isStudent ? "/dash/join_paper" : "/dash/add_paper"}
                className="inline-flex items-center gap-2 px-5 py-2.5 bg-violet-600 hover:bg-violet-700 text-white font-semibold rounded-xl transition-all"
              >
                {isStudent ? "Join a paper" : "Add a paper"}
              </Link>
            </div>
          )}
        </div>

        {/* Right: performance (student) or quick panel (staff) */}
        {isStudent ? (
          <PerformanceSnapshot perf={perf} loading={loading} />
        ) : (
          <div className="bg-gradient-to-br from-violet-600 to-indigo-700 p-6 rounded-2xl text-white shadow-lg shadow-violet-500/20 relative overflow-hidden">
            <div className="relative z-10">
              <h2 className="text-lg font-bold mb-1">Teaching tools</h2>
              <p className="text-violet-100/90 text-sm mb-5">
                Everything you need to run your classes.
              </p>
              <div className="space-y-2.5">
                {actions.slice(1).map((a, i) => (
                  <Link
                    key={i}
                    to={a.to}
                    className="flex items-center gap-3 p-3 rounded-xl bg-white/10 hover:bg-white/20 transition-all"
                  >
                    <span className="text-lg">{a.icon}</span>
                    <span className="font-semibold text-sm">{a.label}</span>
                    <FaArrowRight className="ml-auto opacity-70" />
                  </Link>
                ))}
              </div>
            </div>
            <FaChalkboardTeacher className="absolute -bottom-6 -right-4 text-[140px] opacity-10 pointer-events-none" />
          </div>
        )}
      </div>

      {/* Quick actions */}
      <div>
        <h2 className="text-lg font-bold text-slate-900 dark:text-white mb-3">
          Quick actions
        </h2>
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          {actions.map((a, i) => (
            <Link
              key={i}
              to={a.to}
              className="group flex items-center gap-3 p-4 bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm hover:shadow-md hover:border-violet-300 dark:hover:border-violet-700 transition-all"
            >
              <div className="w-11 h-11 rounded-xl bg-violet-100 dark:bg-violet-900/30 flex items-center justify-center text-violet-600 dark:text-violet-400 group-hover:scale-110 transition-transform">
                {a.icon}
              </div>
              <div>
                <p className="font-semibold text-slate-900 dark:text-white text-sm">{a.label}</p>
                <p className="text-xs text-slate-500 dark:text-slate-400">{a.desc}</p>
              </div>
            </Link>
          ))}
        </div>
      </div>
    </div>
  );
};

// Attendance ring + key metrics for students
const PerformanceSnapshot = ({ perf, loading }) => {
  const pct = perf?.attendancePercent ?? 0;
  const r = 52;
  const c = 2 * Math.PI * r;
  const offset = c * (1 - Math.min(pct, 100) / 100);
  const ringColor = pct >= 75 ? "#10b981" : pct >= 50 ? "#f59e0b" : "#ef4444";

  return (
    <div className="bg-white dark:bg-slate-900 p-6 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm flex flex-col">
      <h2 className="text-lg font-bold text-slate-900 dark:text-white mb-4">
        My Performance
      </h2>

      <div className="flex items-center justify-center py-2">
        <div className="relative w-[130px] h-[130px]">
          <svg className="w-full h-full -rotate-90" viewBox="0 0 130 130">
            <circle cx="65" cy="65" r={r} fill="none" strokeWidth="12" className="stroke-slate-100 dark:stroke-slate-800" />
            <circle
              cx="65"
              cy="65"
              r={r}
              fill="none"
              strokeWidth="12"
              stroke={ringColor}
              strokeLinecap="round"
              strokeDasharray={c}
              strokeDashoffset={loading ? c : offset}
              style={{ transition: "stroke-dashoffset 1s ease" }}
            />
          </svg>
          <div className="absolute inset-0 flex flex-col items-center justify-center">
            <span className="text-3xl font-bold text-slate-900 dark:text-white">
              {loading ? "…" : `${pct}%`}
            </span>
            <span className="text-xs text-slate-500 dark:text-slate-400">Attendance</span>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-2 gap-3 mt-4">
        <Metric label="CGPA" value={perf ? (perf.cgpa ?? 0).toFixed(2) : "—"} />
        <Metric label="Quiz Avg" value={perf ? `${perf.quizzes?.avgPercent ?? 0}%` : "—"} />
      </div>

      <Link
        to="/dash/performance"
        className="mt-4 flex items-center justify-center gap-2 py-2.5 bg-violet-600 hover:bg-violet-700 text-white font-semibold rounded-xl transition-all"
      >
        Full report <FaArrowRight />
      </Link>
    </div>
  );
};

const Metric = ({ label, value }) => (
  <div className="text-center p-3 rounded-xl bg-slate-50 dark:bg-slate-800/50">
    <p className="text-xl font-bold text-slate-900 dark:text-white">{value}</p>
    <p className="text-xs text-slate-500 dark:text-slate-400">{label}</p>
  </div>
);

export default Dash;
