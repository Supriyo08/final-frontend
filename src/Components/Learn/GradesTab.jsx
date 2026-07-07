import { useState, useEffect } from "react";
import axios from "../../config/api/axios";
import { toast } from "react-toastify";
import Loading from "../Layouts/Loading";
import {
  FaGraduationCap,
  FaFilePdf,
  FaSave,
  FaUserGraduate,
  FaAward,
  FaChartPie,
  FaClipboardList,
} from "react-icons/fa";

/* ------------------------------------------------------------------ */
/* Helpers                                                             */
/* ------------------------------------------------------------------ */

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

// Colour classes for a letter grade.
const gradeColor = (grade) => {
  const g = (grade || "").toUpperCase();
  if (g === "O" || g === "A+") return "text-emerald-600 dark:text-emerald-400";
  if (g === "A" || g === "B+") return "text-blue-600 dark:text-blue-400";
  if (g === "B" || g === "C") return "text-amber-600 dark:text-amber-400";
  if (g === "F") return "text-red-600 dark:text-red-400";
  return "text-slate-600 dark:text-slate-300";
};

const gradeBg = (grade) => {
  const g = (grade || "").toUpperCase();
  if (g === "O" || g === "A+")
    return "bg-emerald-100 dark:bg-emerald-900/30 text-emerald-700 dark:text-emerald-300";
  if (g === "A" || g === "B+")
    return "bg-blue-100 dark:bg-blue-900/30 text-blue-700 dark:text-blue-300";
  if (g === "B" || g === "C")
    return "bg-amber-100 dark:bg-amber-900/30 text-amber-700 dark:text-amber-300";
  if (g === "F")
    return "bg-red-100 dark:bg-red-900/30 text-red-700 dark:text-red-300";
  return "bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300";
};

const numOr = (v, fallback) => {
  if (v === undefined || v === null || v === "") return fallback;
  const n = Number(v);
  return Number.isNaN(n) ? fallback : n;
};

/* ------------------------------------------------------------------ */
/* Root                                                                */
/* ------------------------------------------------------------------ */

export default function GradesTab({ paperId, paperName, user }) {
  const isTeacher = user?.userType === "staff";
  const isStudent = user?.userType === "student";

  if (isTeacher) {
    return <TeacherGrades paperId={paperId} paperName={paperName} />;
  }
  if (isStudent) {
    return <StudentGrade paperId={paperId} user={user} />;
  }

  // Unknown role — nothing to show.
  return (
    <div className="text-center py-20 text-slate-400 dark:text-slate-600 italic">
      Grades are not available for your account.
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Teacher view                                                        */
/* ------------------------------------------------------------------ */

function TeacherGrades({ paperId, paperName }) {
  const [rows, setRows] = useState([]); // merged [{ student, grade }]
  const [loading, setLoading] = useState(true);
  const [downloading, setDownloading] = useState(false);

  useEffect(() => {
    let active = true;
    (async () => {
      setLoading(true);

      // Enrolled students (may 400 when none) — treat any error as empty.
      let students = [];
      try {
        const res = await axios.get(`/paper/students/${paperId}`);
        if (Array.isArray(res.data)) students = res.data;
      } catch {
        students = [];
      }

      // Existing grades — treat any error as empty.
      let grades = [];
      try {
        const res = await axios.get(`/grades/paper/${paperId}`);
        if (Array.isArray(res.data)) grades = res.data;
      } catch {
        grades = [];
      }

      if (!active) return;

      // Merge: key by student id, prefer full student object from the
      // students list but fall back to the (populated) student on a grade.
      const gradeByStudent = {};
      grades.forEach((g) => {
        const sid = g.student?._id || g.student;
        if (sid) gradeByStudent[sid] = g;
      });

      const merged = [];
      const seen = new Set();

      students.forEach((s) => {
        seen.add(s._id);
        merged.push({ student: s, grade: gradeByStudent[s._id] || null });
      });

      // Include any graded students that weren't in the enrolled list.
      grades.forEach((g) => {
        const sid = g.student?._id || g.student;
        if (sid && !seen.has(sid)) {
          seen.add(sid);
          merged.push({ student: g.student || { _id: sid }, grade: g });
        }
      });

      setRows(merged);
      setLoading(false);
    })();
    return () => {
      active = false;
    };
  }, [paperId]);

  const handleDownload = async () => {
    setDownloading(true);
    await downloadPdf(
      `/reports/paper/${paperId}/marksheet`,
      "marksheet-" + paperName + ".pdf"
    );
    setDownloading(false);
  };

  // Called after a row saves — patch the grade into local state.
  const applySaved = (studentId, grade) => {
    setRows((prev) =>
      prev.map((r) =>
        (r.student?._id || r.student) === studentId ? { ...r, grade } : r
      )
    );
  };

  if (loading) return <Loading />;

  return (
    <div className="animate-fadeIn space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="w-11 h-11 bg-violet-100 dark:bg-violet-900/30 rounded-xl flex items-center justify-center text-violet-600 dark:text-violet-400">
            <FaGraduationCap className="text-xl" />
          </div>
          <div>
            <h2 className="text-2xl font-bold text-slate-900 dark:text-white font-spectral">
              Grades
            </h2>
            <p className="text-slate-500 dark:text-slate-400 text-sm">
              {paperName} · {rows.length}{" "}
              {rows.length === 1 ? "student" : "students"}
            </p>
          </div>
        </div>
        <button
          onClick={handleDownload}
          disabled={downloading}
          className="flex items-center gap-2 px-5 py-2.5 bg-violet-600 hover:bg-violet-700 disabled:opacity-60 text-white font-bold rounded-xl shadow-lg shadow-violet-500/30 transition-all active:scale-95"
        >
          <FaFilePdf />
          {downloading ? "Preparing…" : "Download Marksheet (PDF)"}
        </button>
      </div>

      {rows.length > 0 ? (
        <div className="space-y-4">
          {rows.map((r) => (
            <TeacherGradeRow
              key={r.student?._id || r.student}
              paperId={paperId}
              student={r.student}
              grade={r.grade}
              onSaved={applySaved}
            />
          ))}
        </div>
      ) : (
        <div className="text-center py-20 bg-slate-50 dark:bg-slate-900/50 rounded-3xl border-2 border-dashed border-slate-200 dark:border-slate-800">
          <div className="bg-slate-100 dark:bg-slate-800 w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-4">
            <FaUserGraduate className="text-2xl text-slate-400" />
          </div>
          <p className="text-slate-400 dark:text-slate-600 italic">
            No students are enrolled in this paper yet.
          </p>
        </div>
      )}
    </div>
  );
}

function TeacherGradeRow({ paperId, student, grade, onSaved }) {
  // Default maxes: CA 40, Practical 0, End-Sem 60.
  const [ca, setCa] = useState({
    obtained: grade?.ca?.obtained ?? "",
    max: grade?.ca?.max ?? 40,
  });
  const [practical, setPractical] = useState({
    obtained: grade?.practical?.obtained ?? "",
    max: grade?.practical?.max ?? 0,
  });
  const [endSem, setEndSem] = useState({
    obtained: grade?.endSem?.obtained ?? "",
    max: grade?.endSem?.max ?? 60,
  });
  const [saving, setSaving] = useState(false);
  const [result, setResult] = useState(
    grade
      ? {
          grade: grade.grade,
          percentage: grade.percentage,
          status: grade.status,
          totalMarks: grade.totalMarks,
          maxMarks: grade.maxMarks,
        }
      : null
  );

  const studentId = student?._id || student;
  const studentName = student?.name || student?.username || "Student";

  const handleSave = async () => {
    setSaving(true);
    try {
      const payload = {
        paper: paperId,
        student: studentId,
        semester: grade?.semester,
        credits: grade?.credits,
        ca: { obtained: numOr(ca.obtained, 0), max: numOr(ca.max, 40) },
        practical: {
          obtained: numOr(practical.obtained, 0),
          max: numOr(practical.max, 0),
        },
        endSem: {
          obtained: numOr(endSem.obtained, 0),
          max: numOr(endSem.max, 60),
        },
      };
      const res = await axios.post("/grades", payload);
      const g = res.data || {};
      setResult({
        grade: g.grade,
        percentage: g.percentage,
        status: g.status,
        totalMarks: g.totalMarks,
        maxMarks: g.maxMarks,
      });
      onSaved?.(studentId, g);
      toast.success("Grade saved");
    } catch (err) {
      toast.error(err.response?.data?.message || "Something went wrong");
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm p-5 space-y-4">
      <div className="flex items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 bg-violet-100 dark:bg-violet-900/30 rounded-lg flex items-center justify-center text-violet-600 dark:text-violet-400 shrink-0">
            <FaUserGraduate />
          </div>
          <div>
            <p className="font-bold text-slate-900 dark:text-white leading-tight">
              {studentName}
            </p>
            {student?.username && (
              <p className="text-xs text-slate-400">@{student.username}</p>
            )}
          </div>
        </div>
        {result && (result.grade || result.percentage !== undefined) && (
          <div className="flex items-center gap-2">
            {result.percentage !== undefined && result.percentage !== null && (
              <span className="text-sm font-semibold text-slate-500 dark:text-slate-400">
                {Math.round(result.percentage)}%
              </span>
            )}
            {result.grade && (
              <span
                className={`px-3 py-1 rounded-full text-sm font-bold ${gradeBg(
                  result.grade
                )}`}
              >
                {result.grade}
              </span>
            )}
            {result.status && (
              <span
                className={`px-2.5 py-1 rounded-full text-xs font-bold ${
                  String(result.status).toLowerCase() === "pass"
                    ? "bg-emerald-100 dark:bg-emerald-900/30 text-emerald-700 dark:text-emerald-300"
                    : "bg-red-100 dark:bg-red-900/30 text-red-700 dark:text-red-300"
                }`}
              >
                {result.status}
              </span>
            )}
          </div>
        )}
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <MarkField label="CA" value={ca} onChange={setCa} />
        <MarkField
          label="Practical"
          value={practical}
          onChange={setPractical}
        />
        <MarkField label="End-Sem" value={endSem} onChange={setEndSem} />
      </div>

      <div className="flex items-center justify-between gap-3 flex-wrap">
        {result &&
        result.totalMarks !== undefined &&
        result.totalMarks !== null ? (
          <span className="text-sm text-slate-500 dark:text-slate-400">
            Total:{" "}
            <span className="font-bold text-slate-900 dark:text-white">
              {result.totalMarks}
              {result.maxMarks !== undefined && result.maxMarks !== null
                ? ` / ${result.maxMarks}`
                : ""}
            </span>
          </span>
        ) : (
          <span className="text-xs text-slate-400 italic">
            Enter marks and save to compute the grade.
          </span>
        )}
        <button
          onClick={handleSave}
          disabled={saving}
          className="flex items-center gap-2 px-5 py-2.5 bg-violet-600 hover:bg-violet-700 disabled:opacity-60 text-white font-bold text-sm rounded-lg transition-all active:scale-95 ml-auto"
        >
          <FaSave />
          {saving ? "Saving…" : "Save"}
        </button>
      </div>
    </div>
  );
}

// A labelled obtained / max pair.
function MarkField({ label, value, onChange }) {
  return (
    <div>
      <label className="block text-xs font-semibold text-slate-500 dark:text-slate-400 mb-1.5">
        {label}
      </label>
      <div className="flex items-center gap-2">
        <input
          type="number"
          min="0"
          value={value.obtained}
          onChange={(e) => onChange({ ...value, obtained: e.target.value })}
          placeholder="Obt."
          className="w-full px-3 py-2.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-violet-500 transition-all"
        />
        <span className="text-slate-400 font-bold">/</span>
        <input
          type="number"
          min="0"
          value={value.max}
          onChange={(e) => onChange({ ...value, max: e.target.value })}
          placeholder="Max"
          className="w-full px-3 py-2.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-violet-500 transition-all"
        />
      </div>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Student view                                                        */
/* ------------------------------------------------------------------ */

function StudentGrade({ paperId, user }) {
  const [grade, setGrade] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    (async () => {
      setLoading(true);
      try {
        const res = await axios.get(
          `/grades/paper/${paperId}/student/${user._id}`
        );
        if (active) setGrade(res.data || null);
      } catch {
        // 404 => no grade released yet; treat as empty.
        if (active) setGrade(null);
      } finally {
        if (active) setLoading(false);
      }
    })();
    return () => {
      active = false;
    };
  }, [paperId, user._id]);

  if (loading) return <Loading />;

  if (!grade) {
    return (
      <div className="animate-fadeIn">
        <div className="text-center py-20 bg-slate-50 dark:bg-slate-900/50 rounded-3xl border-2 border-dashed border-slate-200 dark:border-slate-800">
          <div className="bg-slate-100 dark:bg-slate-800 w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-4">
            <FaGraduationCap className="text-2xl text-slate-400" />
          </div>
          <h3 className="text-lg font-bold text-slate-900 dark:text-white mb-1">
            No grade yet
          </h3>
          <p className="text-slate-400 dark:text-slate-600 italic">
            Your marks for this paper haven't been published yet.
          </p>
        </div>
      </div>
    );
  }

  const isPass = String(grade.status || "").toLowerCase() === "pass";
  const pct =
    grade.percentage !== undefined && grade.percentage !== null
      ? Math.round(grade.percentage)
      : null;

  return (
    <div className="animate-fadeIn space-y-6">
      {/* Header banner */}
      <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm overflow-hidden">
        <div className="p-6 flex flex-col sm:flex-row items-center sm:items-stretch gap-6">
          {/* Big letter grade */}
          <div className="flex flex-col items-center justify-center px-6 py-4 rounded-2xl bg-violet-50 dark:bg-violet-900/20 min-w-[9rem]">
            <span className="text-xs font-semibold uppercase tracking-wide text-slate-500 dark:text-slate-400 mb-1">
              Grade
            </span>
            <span
              className={`text-6xl font-black leading-none ${gradeColor(
                grade.grade
              )}`}
            >
              {grade.grade || "—"}
            </span>
            {grade.status && (
              <span
                className={`mt-3 px-3 py-1 rounded-full text-xs font-bold ${
                  isPass
                    ? "bg-emerald-100 dark:bg-emerald-900/30 text-emerald-700 dark:text-emerald-300"
                    : "bg-red-100 dark:bg-red-900/30 text-red-700 dark:text-red-300"
                }`}
              >
                {grade.status}
              </span>
            )}
          </div>

          {/* Total + percentage */}
          <div className="flex-1 grid grid-cols-2 gap-4">
            <div className="flex flex-col justify-center p-4 rounded-2xl bg-slate-50 dark:bg-slate-800/40">
              <div className="flex items-center gap-2 text-slate-500 dark:text-slate-400 text-xs font-semibold mb-1">
                <FaAward className="text-violet-500" /> Total Marks
              </div>
              <p className="text-2xl font-bold text-slate-900 dark:text-white">
                {grade.totalMarks ?? "—"}
                {grade.maxMarks !== undefined && grade.maxMarks !== null && (
                  <span className="text-base font-semibold text-slate-400">
                    {" "}
                    / {grade.maxMarks}
                  </span>
                )}
              </p>
            </div>
            <div className="flex flex-col justify-center p-4 rounded-2xl bg-slate-50 dark:bg-slate-800/40">
              <div className="flex items-center gap-2 text-slate-500 dark:text-slate-400 text-xs font-semibold mb-1">
                <FaChartPie className="text-violet-500" /> Percentage
              </div>
              <p className="text-2xl font-bold text-slate-900 dark:text-white">
                {pct !== null ? `${pct}%` : "—"}
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Breakdown */}
      <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm p-6">
        <h3 className="flex items-center gap-2 font-bold text-slate-900 dark:text-white mb-4">
          <FaClipboardList className="text-violet-600" /> Marks Breakdown
        </h3>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <BreakdownCard label="CA" part={grade.ca} />
          <BreakdownCard label="Practical" part={grade.practical} />
          <BreakdownCard label="End-Sem" part={grade.endSem} />
        </div>
      </div>
    </div>
  );
}

function BreakdownCard({ label, part }) {
  const obtained = part?.obtained;
  const max = part?.max;
  const pct =
    obtained !== undefined &&
    obtained !== null &&
    max !== undefined &&
    max !== null &&
    Number(max) > 0
      ? Math.round((Number(obtained) / Number(max)) * 100)
      : null;

  return (
    <div className="p-4 rounded-2xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-800/40">
      <p className="text-xs font-semibold uppercase tracking-wide text-slate-500 dark:text-slate-400 mb-2">
        {label}
      </p>
      <p className="text-2xl font-bold text-slate-900 dark:text-white">
        {obtained ?? "—"}
        <span className="text-base font-semibold text-slate-400">
          {" "}
          / {max ?? "—"}
        </span>
      </p>
      {pct !== null && (
        <div className="mt-3">
          <div className="h-1.5 w-full rounded-full bg-slate-200 dark:bg-slate-700 overflow-hidden">
            <div
              className="h-full rounded-full bg-violet-500"
              style={{ width: `${Math.min(pct, 100)}%` }}
            />
          </div>
        </div>
      )}
    </div>
  );
}
