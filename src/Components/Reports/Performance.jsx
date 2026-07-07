import { useState, useEffect, useContext } from "react";
import { useParams } from "react-router-dom";
import axios from "../../config/api/axios";
import UserContext from "../../Hooks/UserContext";
import Loading from "../Layouts/Loading";
import { toast } from "react-toastify";
import {
  FaChartLine,
  FaDownload,
  FaGraduationCap,
  FaUserCheck,
  FaQuestionCircle,
  FaTasks,
  FaRobot,
  FaTable,
  FaPercentage,
  FaExclamationTriangle,
} from "react-icons/fa";

/* ------------------------------------------------------------------ */
/* Helpers                                                             */
/* ------------------------------------------------------------------ */

const num = (v, fallback = 0) =>
  typeof v === "number" && !Number.isNaN(v) ? v : fallback;

const fmtNum = (v, digits = 2) => {
  if (v === undefined || v === null || Number.isNaN(Number(v))) return "—";
  const n = Number(v);
  return Number.isInteger(n) ? String(n) : n.toFixed(digits);
};

const fmtPct = (v) => {
  if (v === undefined || v === null || Number.isNaN(Number(v))) return "—";
  return `${Math.round(Number(v))}%`;
};

// Colour a letter grade.
const gradeClasses = (grade) => {
  const g = String(grade || "").trim().toUpperCase();
  if (["O", "A+", "A", "S"].includes(g))
    return "bg-emerald-100 dark:bg-emerald-900/30 text-emerald-700 dark:text-emerald-300";
  if (["B+", "B", "C+", "C"].includes(g))
    return "bg-violet-100 dark:bg-violet-900/30 text-violet-700 dark:text-violet-300";
  if (["D", "E"].includes(g))
    return "bg-amber-100 dark:bg-amber-900/30 text-amber-700 dark:text-amber-300";
  if (["F", "U"].includes(g))
    return "bg-red-100 dark:bg-red-900/30 text-red-700 dark:text-red-300";
  return "bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300";
};

const isPass = (status) => {
  const s = String(status || "").trim().toLowerCase();
  return s === "pass" || s === "passed" || s === "p";
};

// Blob download that carries the auth header via the axios instance.
const downloadPdf = async (url, filename) => {
  try {
    const res = await axios.get(url, { responseType: "blob" });
    const blobUrl = URL.createObjectURL(res.data);
    const a = document.createElement("a");
    a.href = blobUrl;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(blobUrl);
  } catch {
    toast.error("Download failed");
  }
};

/* ------------------------------------------------------------------ */
/* Main dashboard                                                      */
/* ------------------------------------------------------------------ */

export default function Performance() {
  const { studentId } = useParams();
  const { user } = useContext(UserContext);
  const id = studentId || user?._id;

  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [notFound, setNotFound] = useState(false);
  const [downloading, setDownloading] = useState(false);

  useEffect(() => {
    let active = true;
    (async () => {
      if (!id) {
        setLoading(false);
        setNotFound(true);
        return;
      }
      setLoading(true);
      setNotFound(false);
      try {
        const res = await axios.get(
          `/reports/student/${id}/performance.json?ai=1`
        );
        if (active) setData(res.data || null);
      } catch {
        // 404 / 400 => no data for this student; show graceful "not found".
        if (active) {
          setData(null);
          setNotFound(true);
        }
      } finally {
        if (active) setLoading(false);
      }
    })();
    return () => {
      active = false;
    };
  }, [id]);

  const handleDownload = async () => {
    if (!id) return;
    setDownloading(true);
    try {
      await downloadPdf(`/reports/student/${id}/performance`, "performance.pdf");
    } finally {
      setDownloading(false);
    }
  };

  if (loading) return <Loading />;

  if (notFound || !data) {
    return (
      <div className="animate-fadeIn">
        <div className="bg-white dark:bg-slate-900 p-12 rounded-3xl border-2 border-dashed border-slate-200 dark:border-slate-800 text-center">
          <div className="bg-slate-100 dark:bg-slate-800 w-20 h-20 rounded-full flex items-center justify-center mx-auto mb-6">
            <FaExclamationTriangle className="text-3xl text-slate-400" />
          </div>
          <h3 className="text-xl font-bold text-slate-900 dark:text-white mb-2">
            No performance data
          </h3>
          <p className="text-slate-500 dark:text-slate-400 max-w-sm mx-auto">
            We couldn't find a performance report for this student yet. Grades,
            attendance and activity will appear here once available.
          </p>
        </div>
      </div>
    );
  }

  const student = data.student || {};
  const grades = Array.isArray(data.grades) ? data.grades : [];
  const attendanceSummary = Array.isArray(data.attendanceSummary)
    ? data.attendanceSummary
    : [];
  const quizzes = data.quizzes || {};
  const assignments = data.assignments || {};

  return (
    <div className="animate-fadeIn space-y-8 w-full">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="flex items-center gap-4">
          <div className="w-14 h-14 bg-violet-100 dark:bg-violet-900/30 rounded-2xl flex items-center justify-center text-violet-600 dark:text-violet-400 shrink-0">
            <FaChartLine className="text-2xl" />
          </div>
          <div>
            <h2 className="text-3xl font-bold text-slate-900 dark:text-white font-spectral">
              {student.name || "Student"}
            </h2>
            <p className="text-slate-500 dark:text-slate-400">
              {[student.course, student.username && `@${student.username}`]
                .filter(Boolean)
                .join(" · ") || "Performance overview"}
            </p>
          </div>
        </div>
        <button
          onClick={handleDownload}
          disabled={downloading}
          className="flex items-center justify-center gap-2 px-6 py-3 bg-violet-600 hover:bg-violet-700 disabled:opacity-60 text-white font-bold rounded-xl shadow-lg shadow-violet-500/30 transition-all active:scale-95 shrink-0"
        >
          <FaDownload />
          {downloading ? "Preparing…" : "Download PDF Report"}
        </button>
      </div>

      {/* Big stat cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
        <StatCard
          icon={<FaGraduationCap />}
          label="CGPA"
          value={fmtNum(data.cgpa)}
          sub="Cumulative GPA"
        />
        <StatCard
          icon={<FaUserCheck />}
          label="Overall Attendance"
          value={fmtPct(data.attendancePercent)}
          sub="Across all papers"
        />
        <StatCard
          icon={<FaQuestionCircle />}
          label="Quizzes Avg"
          value={
            quizzes.avgPercent !== undefined && quizzes.avgPercent !== null
              ? fmtPct(quizzes.avgPercent)
              : "—"
          }
          sub={`${num(quizzes.attempted)} attempted`}
        />
        <StatCard
          icon={<FaTasks />}
          label="Assignments"
          value={String(num(assignments.submitted))}
          sub={`${num(assignments.graded)} graded${
            assignments.avgGrade !== undefined && assignments.avgGrade !== null
              ? ` · avg ${fmtNum(assignments.avgGrade)}`
              : ""
          }`}
        />
      </div>

      {/* Grades table */}
      <section className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm overflow-hidden">
        <div className="p-6 border-b border-slate-200 dark:border-slate-800 flex items-center gap-3">
          <div className="w-10 h-10 bg-violet-100 dark:bg-violet-900/30 rounded-xl flex items-center justify-center text-violet-600 dark:text-violet-400">
            <FaTable />
          </div>
          <div>
            <h3 className="text-lg font-bold text-slate-900 dark:text-white">
              Grades
            </h3>
            <p className="text-sm text-slate-500 dark:text-slate-400">
              Marks and result per paper
            </p>
          </div>
        </div>

        {grades.length > 0 ? (
          <div className="overflow-x-auto">
            <table className="w-full text-sm min-w-[720px]">
              <thead>
                <tr className="text-left text-slate-500 dark:text-slate-400 border-b border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-800/40">
                  <th className="py-3 px-4 font-semibold">Paper</th>
                  <th className="py-3 px-4 font-semibold text-center">CA</th>
                  <th className="py-3 px-4 font-semibold text-center">
                    Practical
                  </th>
                  <th className="py-3 px-4 font-semibold text-center">
                    End-Sem
                  </th>
                  <th className="py-3 px-4 font-semibold text-center">
                    Total / Max
                  </th>
                  <th className="py-3 px-4 font-semibold text-center">%</th>
                  <th className="py-3 px-4 font-semibold text-center">Grade</th>
                  <th className="py-3 px-4 font-semibold text-center">Result</th>
                </tr>
              </thead>
              <tbody>
                {grades.map((g, i) => (
                  <tr
                    key={i}
                    className="border-b border-slate-100 dark:border-slate-800 last:border-0 hover:bg-slate-50 dark:hover:bg-slate-800/30 transition-colors"
                  >
                    <td className="py-3 px-4 font-semibold text-slate-900 dark:text-white">
                      {g.paper || "—"}
                    </td>
                    <td className="py-3 px-4 text-center text-slate-700 dark:text-slate-300">
                      {fmtNum(g.ca)}
                    </td>
                    <td className="py-3 px-4 text-center text-slate-700 dark:text-slate-300">
                      {fmtNum(g.practical)}
                    </td>
                    <td className="py-3 px-4 text-center text-slate-700 dark:text-slate-300">
                      {fmtNum(g.endSem)}
                    </td>
                    <td className="py-3 px-4 text-center text-slate-700 dark:text-slate-300 whitespace-nowrap">
                      <span className="font-semibold text-slate-900 dark:text-white">
                        {fmtNum(g.total)}
                      </span>
                      <span className="text-slate-400">
                        {" "}
                        / {fmtNum(g.max)}
                      </span>
                    </td>
                    <td className="py-3 px-4 text-center font-semibold text-slate-900 dark:text-white">
                      {fmtPct(g.percentage)}
                    </td>
                    <td className="py-3 px-4 text-center">
                      <span
                        className={`inline-flex items-center justify-center min-w-[2.5rem] px-2.5 py-1 rounded-lg text-xs font-bold ${gradeClasses(
                          g.grade
                        )}`}
                      >
                        {g.grade || "—"}
                      </span>
                    </td>
                    <td className="py-3 px-4 text-center">
                      <span
                        className={`inline-flex items-center gap-1 px-3 py-1 rounded-full text-xs font-bold ${
                          isPass(g.status)
                            ? "bg-emerald-100 dark:bg-emerald-900/30 text-emerald-700 dark:text-emerald-300"
                            : "bg-red-100 dark:bg-red-900/30 text-red-700 dark:text-red-300"
                        }`}
                      >
                        {isPass(g.status) ? "Pass" : g.status || "Fail"}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <div className="text-center py-14 px-6">
            <div className="bg-slate-100 dark:bg-slate-800 w-14 h-14 rounded-full flex items-center justify-center mx-auto mb-3">
              <FaTable className="text-xl text-slate-400" />
            </div>
            <p className="text-slate-500 dark:text-slate-400 italic">
              No grades have been recorded yet.
            </p>
          </div>
        )}
      </section>

      {/* Attendance by paper */}
      <section className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm p-6">
        <div className="flex items-center gap-3 mb-5">
          <div className="w-10 h-10 bg-violet-100 dark:bg-violet-900/30 rounded-xl flex items-center justify-center text-violet-600 dark:text-violet-400">
            <FaPercentage />
          </div>
          <div>
            <h3 className="text-lg font-bold text-slate-900 dark:text-white">
              Attendance by paper
            </h3>
            <p className="text-sm text-slate-500 dark:text-slate-400">
              Percentage of classes attended
            </p>
          </div>
        </div>

        {attendanceSummary.length > 0 ? (
          <div className="space-y-4">
            {attendanceSummary.map((a, i) => {
              const pct = Math.max(0, Math.min(100, num(a.percent)));
              const low = pct < 75;
              return (
                <div key={i}>
                  <div className="flex items-center justify-between mb-1.5 text-sm">
                    <span className="font-semibold text-slate-800 dark:text-slate-200">
                      {a.paper || "—"}
                    </span>
                    <span
                      className={`font-bold ${
                        low
                          ? "text-amber-600 dark:text-amber-400"
                          : "text-violet-600 dark:text-violet-400"
                      }`}
                    >
                      {fmtPct(a.percent)}
                    </span>
                  </div>
                  <div className="h-3 w-full rounded-full bg-slate-100 dark:bg-slate-800 overflow-hidden">
                    <div
                      className={`h-full rounded-full transition-all duration-500 ${
                        low
                          ? "bg-gradient-to-r from-amber-400 to-amber-500"
                          : "bg-gradient-to-r from-violet-500 to-indigo-600"
                      }`}
                      style={{ width: `${pct}%` }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        ) : (
          <div className="text-center py-10">
            <p className="text-slate-500 dark:text-slate-400 italic">
              No attendance records yet.
            </p>
          </div>
        )}
      </section>

      {/* AI Performance Insights */}
      {data.aiSummary && (
        <section className="rounded-2xl border border-violet-200 dark:border-violet-900/50 bg-violet-50 dark:bg-violet-900/10 p-6">
          <div className="flex items-center gap-2 mb-3 text-violet-700 dark:text-violet-300 font-bold">
            <FaRobot />
            AI Performance Insights
          </div>
          <p className="text-sm leading-relaxed text-slate-700 dark:text-slate-300 whitespace-pre-wrap">
            {data.aiSummary}
          </p>
        </section>
      )}
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Stat card                                                           */
/* ------------------------------------------------------------------ */

function StatCard({ icon, label, value, sub }) {
  return (
    <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm p-6 hover:shadow-md transition-all">
      <div className="flex items-center gap-3 mb-4">
        <div className="w-10 h-10 bg-violet-100 dark:bg-violet-900/30 rounded-xl flex items-center justify-center text-violet-600 dark:text-violet-400">
          {icon}
        </div>
        <p className="text-xs font-semibold uppercase tracking-wide text-slate-500 dark:text-slate-400">
          {label}
        </p>
      </div>
      <p className="text-3xl font-bold text-slate-900 dark:text-white leading-none">
        {value}
      </p>
      {sub && (
        <p className="text-xs text-slate-500 dark:text-slate-400 mt-2">{sub}</p>
      )}
    </div>
  );
}
