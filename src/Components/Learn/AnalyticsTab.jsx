import { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import axios from "../../config/api/axios";
import Loading from "../Layouts/Loading";
import {
  FaChartPie,
  FaExclamationTriangle,
  FaExclamationCircle,
  FaCheckCircle,
  FaUserGraduate,
  FaArrowRight,
  FaCalendarCheck,
  FaGraduationCap,
  FaClipboardList,
  FaTasks,
  FaShieldAlt,
} from "react-icons/fa";

/* ------------------------------------------------------------------ */
/* Level styling helpers                                               */
/* ------------------------------------------------------------------ */

const LEVELS = {
  high: {
    label: "High risk",
    chip: "bg-red-100 dark:bg-red-900/30 text-red-700 dark:text-red-300",
    border: "border-l-red-500",
    ring: "border-red-200 dark:border-red-900/50",
    iconBg: "bg-red-100 dark:bg-red-900/30 text-red-600 dark:text-red-400",
    icon: <FaExclamationTriangle />,
  },
  medium: {
    label: "Medium risk",
    chip: "bg-amber-100 dark:bg-amber-900/30 text-amber-700 dark:text-amber-300",
    border: "border-l-amber-500",
    ring: "border-amber-200 dark:border-amber-900/50",
    iconBg: "bg-amber-100 dark:bg-amber-900/30 text-amber-600 dark:text-amber-400",
    icon: <FaExclamationCircle />,
  },
  low: {
    label: "Low risk",
    chip: "bg-emerald-100 dark:bg-emerald-900/30 text-emerald-700 dark:text-emerald-300",
    border: "border-l-emerald-500",
    ring: "border-emerald-200 dark:border-emerald-900/50",
    iconBg:
      "bg-emerald-100 dark:bg-emerald-900/30 text-emerald-600 dark:text-emerald-400",
    icon: <FaCheckCircle />,
  },
};

const levelOf = (lvl) => LEVELS[lvl] || LEVELS.low;

const fmtPct = (v) =>
  v === undefined || v === null || Number.isNaN(Number(v))
    ? "—"
    : `${Math.round(Number(v))}%`;

const fmtNum = (v) =>
  v === undefined || v === null || Number.isNaN(Number(v)) ? "—" : String(v);

export default function AnalyticsTab({ paperId, paperName, user }) {
  const isStudent = user?.userType === "student";

  const [summary, setSummary] = useState({
    total: 0,
    high: 0,
    medium: 0,
    low: 0,
  });
  const [students, setStudents] = useState([]);
  // Students never fetch, so they start un-loaded (guard message renders instantly).
  const [loading, setLoading] = useState(!isStudent);

  useEffect(() => {
    if (isStudent) return;
    let active = true;
    (async () => {
      setLoading(true);
      try {
        const res = await axios.get(`/analytics/paper/${paperId}/at-risk`);
        if (!active) return;
        const data = res.data || {};
        setSummary({
          total: data.summary?.total ?? 0,
          high: data.summary?.high ?? 0,
          medium: data.summary?.medium ?? 0,
          low: data.summary?.low ?? 0,
        });
        setStudents(Array.isArray(data.students) ? data.students : []);
      } catch {
        // Any error (incl. 404/400) => empty analytics, never crash.
        if (active) {
          setSummary({ total: 0, high: 0, medium: 0, low: 0 });
          setStudents([]);
        }
      } finally {
        if (active) setLoading(false);
      }
    })();
    return () => {
      active = false;
    };
  }, [paperId, isStudent]);

  /* Students shouldn't reach this tab, but guard anyway. */
  if (isStudent) {
    return (
      <div className="animate-fadeIn">
        <div className="text-center py-20 bg-slate-50 dark:bg-slate-900/50 rounded-3xl border-2 border-dashed border-slate-200 dark:border-slate-800">
          <div className="bg-slate-100 dark:bg-slate-800 w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-4">
            <FaShieldAlt className="text-2xl text-slate-400" />
          </div>
          <p className="text-slate-400 dark:text-slate-600 italic">
            This analytics view is for staff only.
          </p>
        </div>
      </div>
    );
  }

  if (loading) return <Loading />;

  return (
    <div className="animate-fadeIn space-y-6">
      {/* Header */}
      <div className="flex items-center gap-3">
        <div className="w-11 h-11 bg-violet-100 dark:bg-violet-900/30 rounded-xl flex items-center justify-center text-violet-600 dark:text-violet-400">
          <FaChartPie className="text-xl" />
        </div>
        <div>
          <h2 className="text-2xl font-bold text-slate-900 dark:text-white font-spectral">
            At-Risk Analytics
          </h2>
          <p className="text-slate-500 dark:text-slate-400 text-sm">
            {paperName} · {summary.total}{" "}
            {summary.total === 1 ? "student analysed" : "students analysed"}
          </p>
        </div>
      </div>

      {/* Summary stat cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <StatCard
          level="high"
          count={summary.high}
          hint="Need immediate attention"
        />
        <StatCard
          level="medium"
          count={summary.medium}
          hint="Keep an eye on these"
        />
        <StatCard level="low" count={summary.low} hint="On track" />
      </div>

      {/* Ranked student list */}
      {students.length > 0 ? (
        <div className="space-y-4">
          <h3 className="text-lg font-bold text-slate-900 dark:text-white">
            Ranked by risk
          </h3>
          {students.map((row, i) => (
            <StudentRiskCard key={row.student?._id || i} row={row} rank={i + 1} />
          ))}
        </div>
      ) : (
        <div className="text-center py-20 bg-slate-50 dark:bg-slate-900/50 rounded-3xl border-2 border-dashed border-slate-200 dark:border-slate-800">
          <div className="bg-emerald-100 dark:bg-emerald-900/30 w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-4 text-emerald-600 dark:text-emerald-400">
            <FaCheckCircle className="text-2xl" />
          </div>
          <h3 className="text-lg font-bold text-slate-900 dark:text-white mb-1">
            No at-risk students
          </h3>
          <p className="text-slate-500 dark:text-slate-400 text-sm">
            Nothing to flag right now — either no data has been collected yet, or
            everyone is on track.
          </p>
        </div>
      )}
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Summary stat card                                                   */
/* ------------------------------------------------------------------ */

function StatCard({ level, count, hint }) {
  const cfg = levelOf(level);
  return (
    <div
      className={`bg-white dark:bg-slate-900 rounded-2xl border ${cfg.ring} border-l-4 ${cfg.border} shadow-sm p-5 flex items-center gap-4`}
    >
      <div
        className={`w-12 h-12 rounded-xl flex items-center justify-center text-xl ${cfg.iconBg}`}
      >
        {cfg.icon}
      </div>
      <div>
        <p className="text-3xl font-bold text-slate-900 dark:text-white leading-none">
          {count ?? 0}
        </p>
        <p className="text-sm font-semibold text-slate-700 dark:text-slate-200 mt-1">
          {cfg.label}
        </p>
        <p className="text-xs text-slate-400 dark:text-slate-500">{hint}</p>
      </div>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Individual student risk card                                        */
/* ------------------------------------------------------------------ */

function StudentRiskCard({ row, rank }) {
  const cfg = levelOf(row.level);
  const student = row.student || {};
  const name = student.name || student.username || "Student";
  const reasons = Array.isArray(row.reasons) ? row.reasons : [];
  const score =
    row.riskScore === undefined || row.riskScore === null
      ? "—"
      : Math.round(Number(row.riskScore));

  return (
    <div
      className={`bg-white dark:bg-slate-900 rounded-2xl border ${cfg.ring} border-l-4 ${cfg.border} shadow-sm p-5 space-y-4`}
    >
      <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4">
        <div className="flex items-center gap-3 min-w-0">
          <span className="inline-flex items-center justify-center w-8 h-8 shrink-0 rounded-lg bg-slate-100 dark:bg-slate-800 text-slate-500 dark:text-slate-400 text-sm font-bold">
            {rank}
          </span>
          <div className="w-10 h-10 shrink-0 bg-violet-100 dark:bg-violet-900/30 rounded-xl flex items-center justify-center text-violet-600 dark:text-violet-400">
            <FaUserGraduate />
          </div>
          <div className="min-w-0">
            {student._id ? (
              <Link
                to={`/dash/performance/${student._id}`}
                className="group inline-flex items-center gap-1.5 font-bold text-slate-900 dark:text-white hover:text-violet-600 dark:hover:text-violet-400 transition-colors truncate"
              >
                <span className="truncate">{name}</span>
                <FaArrowRight className="text-xs opacity-0 group-hover:opacity-100 group-hover:translate-x-0.5 transition-all shrink-0" />
              </Link>
            ) : (
              <span className="font-bold text-slate-900 dark:text-white truncate">
                {name}
              </span>
            )}
            {student.username && (
              <p className="text-xs text-slate-400">@{student.username}</p>
            )}
          </div>
        </div>

        {/* Risk badge */}
        <span
          className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-bold shrink-0 ${cfg.chip}`}
        >
          {cfg.icon}
          {cfg.label} · {score}/100
        </span>
      </div>

      {/* Reasons */}
      {reasons.length > 0 && (
        <div className="flex flex-wrap gap-2">
          {reasons.map((reason, i) => (
            <span
              key={i}
              className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-xs font-medium bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300"
            >
              <span className="w-1.5 h-1.5 rounded-full bg-slate-400 dark:bg-slate-500 shrink-0" />
              {reason}
            </span>
          ))}
        </div>
      )}

      {/* Metrics */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 pt-1">
        <Metric
          icon={<FaCalendarCheck className="text-violet-500" />}
          label="Attendance"
          value={fmtPct(row.attendancePercent)}
        />
        <Metric
          icon={<FaGraduationCap className="text-violet-500" />}
          label="CGPA"
          value={fmtNum(row.cgpa)}
        />
        <Metric
          icon={<FaClipboardList className="text-violet-500" />}
          label="Quiz avg"
          value={fmtPct(row.quizAvg)}
        />
        <Metric
          icon={<FaTasks className="text-violet-500" />}
          label="Assignments"
          value={fmtNum(row.assignmentsSubmitted)}
        />
      </div>
    </div>
  );
}

function Metric({ icon, label, value }) {
  return (
    <div className="bg-slate-50 dark:bg-slate-800/50 rounded-xl p-3">
      <div className="flex items-center gap-1.5 text-xs font-semibold text-slate-500 dark:text-slate-400">
        {icon}
        {label}
      </div>
      <p className="mt-1 text-lg font-bold text-slate-900 dark:text-white leading-none">
        {value}
      </p>
    </div>
  );
}
