import { useState, useEffect } from "react";
import axios from "../../config/api/axios";
import { toast } from "react-toastify";
import Loading from "../Layouts/Loading";
import {
  FaTasks,
  FaPlus,
  FaTrash,
  FaCalendarAlt,
  FaStar,
  FaChevronDown,
  FaChevronUp,
  FaRobot,
  FaCheckCircle,
  FaHourglassHalf,
  FaUserGraduate,
  FaPaperPlane,
  FaCheck,
  FaTimes,
} from "react-icons/fa";

const fmtDate = (d) => {
  if (!d) return "No due date";
  try {
    return new Date(d).toLocaleDateString(undefined, {
      year: "numeric",
      month: "short",
      day: "numeric",
    });
  } catch {
    return "No due date";
  }
};

export default function AssignmentsTab({ paperId, paperName, user }) {
  const isTeacher = user?.userType === "staff";
  const isStudent = user?.userType === "student";

  const [assignments, setAssignments] = useState([]);
  const [loading, setLoading] = useState(true);

  // Teacher create form
  const [form, setForm] = useState({
    title: "",
    description: "",
    dueDate: "",
    maxMarks: "",
  });
  const [creating, setCreating] = useState(false);

  useEffect(() => {
    let active = true;
    (async () => {
      setLoading(true);
      try {
        const res = await axios.get(`/assignments/paper/${paperId}`);
        if (active) setAssignments(Array.isArray(res.data) ? res.data : []);
      } catch (err) {
        if (active) setAssignments([]);
      } finally {
        if (active) setLoading(false);
      }
    })();
    return () => {
      active = false;
    };
  }, [paperId]);

  const handleCreate = async (e) => {
    e.preventDefault();
    if (!form.title.trim()) {
      toast.error("Title is required");
      return;
    }
    setCreating(true);
    try {
      const res = await axios.post("/assignments", {
        paper: paperId,
        title: form.title.trim(),
        description: form.description.trim(),
        dueDate: form.dueDate || undefined,
        maxMarks: form.maxMarks === "" ? undefined : Number(form.maxMarks),
      });
      setAssignments((prev) => [res.data, ...prev]);
      setForm({ title: "", description: "", dueDate: "", maxMarks: "" });
      toast.success("Assignment created");
    } catch (err) {
      toast.error(err.response?.data?.message || "Something went wrong");
    } finally {
      setCreating(false);
    }
  };

  const handleDelete = async (id) => {
    try {
      await axios.delete(`/assignments/${id}`);
      setAssignments((prev) => prev.filter((a) => a._id !== id));
      toast.success("Assignment deleted");
    } catch (err) {
      toast.error(err.response?.data?.message || "Something went wrong");
    }
  };

  if (loading) return <Loading />;

  return (
    <div className="animate-fadeIn space-y-6">
      <div className="flex items-center gap-3">
        <div className="w-11 h-11 bg-violet-100 dark:bg-violet-900/30 rounded-xl flex items-center justify-center text-violet-600 dark:text-violet-400">
          <FaTasks className="text-xl" />
        </div>
        <div>
          <h2 className="text-2xl font-bold text-slate-900 dark:text-white font-spectral">
            Assignments
          </h2>
          <p className="text-slate-500 dark:text-slate-400 text-sm">
            {paperName} · {assignments.length}{" "}
            {assignments.length === 1 ? "assignment" : "assignments"}
          </p>
        </div>
      </div>

      {isTeacher && (
        <form
          onSubmit={handleCreate}
          className="bg-white dark:bg-slate-900 p-6 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm space-y-4"
        >
          <h3 className="font-bold text-slate-900 dark:text-white flex items-center gap-2">
            <FaPlus className="text-violet-600" /> New Assignment
          </h3>
          <input
            type="text"
            placeholder="Assignment title"
            value={form.title}
            onChange={(e) => setForm({ ...form, title: e.target.value })}
            className="w-full px-4 py-3 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-violet-500 transition-all"
          />
          <textarea
            placeholder="Description / instructions"
            rows={3}
            value={form.description}
            onChange={(e) => setForm({ ...form, description: e.target.value })}
            className="w-full px-4 py-3 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-violet-500 transition-all resize-y"
          />
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-slate-500 dark:text-slate-400 mb-1">
                Due date
              </label>
              <input
                type="date"
                value={form.dueDate}
                onChange={(e) => setForm({ ...form, dueDate: e.target.value })}
                className="w-full px-4 py-3 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-violet-500 transition-all"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-500 dark:text-slate-400 mb-1">
                Max marks
              </label>
              <input
                type="number"
                min="0"
                placeholder="e.g. 100"
                value={form.maxMarks}
                onChange={(e) => setForm({ ...form, maxMarks: e.target.value })}
                className="w-full px-4 py-3 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-violet-500 transition-all"
              />
            </div>
          </div>
          <button
            type="submit"
            disabled={creating}
            className="flex items-center gap-2 px-6 py-3 bg-violet-600 hover:bg-violet-700 disabled:opacity-60 text-white font-bold rounded-xl shadow-lg shadow-violet-500/30 transition-all active:scale-95"
          >
            <FaPlus />
            {creating ? "Creating…" : "Create Assignment"}
          </button>
        </form>
      )}

      {assignments.length > 0 ? (
        <div className="space-y-4">
          {assignments.map((a) =>
            isTeacher ? (
              <TeacherAssignmentCard
                key={a._id}
                assignment={a}
                onDelete={handleDelete}
              />
            ) : (
              <StudentAssignmentCard key={a._id} assignment={a} />
            )
          )}
        </div>
      ) : (
        <div className="text-center py-20 bg-slate-50 dark:bg-slate-900/50 rounded-3xl border-2 border-dashed border-slate-200 dark:border-slate-800">
          <div className="bg-slate-100 dark:bg-slate-800 w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-4">
            <FaTasks className="text-2xl text-slate-400" />
          </div>
          <p className="text-slate-400 dark:text-slate-600 italic">
            {isTeacher
              ? "No assignments yet. Create one above."
              : "No assignments have been posted for this paper yet."}
          </p>
        </div>
      )}
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Teacher: assignment card + submissions                              */
/* ------------------------------------------------------------------ */

function TeacherAssignmentCard({ assignment, onDelete }) {
  const [open, setOpen] = useState(false);
  const [loaded, setLoaded] = useState(false);
  const [loadingSubs, setLoadingSubs] = useState(false);
  const [submissions, setSubmissions] = useState([]);

  const toggle = async () => {
    const next = !open;
    setOpen(next);
    if (next && !loaded) {
      setLoadingSubs(true);
      try {
        const res = await axios.get(`/assignments/${assignment._id}/submissions`);
        setSubmissions(Array.isArray(res.data) ? res.data : []);
      } catch (err) {
        setSubmissions([]);
      } finally {
        setLoaded(true);
        setLoadingSubs(false);
      }
    }
  };

  const updateSubmission = (id, patch) => {
    setSubmissions((prev) =>
      prev.map((s) => (s._id === id ? { ...s, ...patch } : s))
    );
  };

  return (
    <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm overflow-hidden">
      <div className="p-6 flex flex-col md:flex-row md:items-start justify-between gap-4">
        <div className="flex-1">
          <h3 className="text-lg font-bold text-slate-900 dark:text-white">
            {assignment.title}
          </h3>
          {assignment.description && (
            <p className="text-slate-500 dark:text-slate-400 text-sm mt-1 whitespace-pre-wrap">
              {assignment.description}
            </p>
          )}
          <div className="flex flex-wrap items-center gap-4 mt-3 text-xs font-medium text-slate-500 dark:text-slate-400">
            <span className="flex items-center gap-1.5">
              <FaCalendarAlt className="text-violet-500" />
              {fmtDate(assignment.dueDate)}
            </span>
            <span className="flex items-center gap-1.5">
              <FaStar className="text-amber-500" />
              {assignment.maxMarks ?? "—"} marks
            </span>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <button
            onClick={toggle}
            className="flex items-center gap-2 px-4 py-2 text-sm font-semibold text-violet-600 hover:bg-violet-50 dark:hover:bg-violet-900/20 rounded-xl transition-all"
          >
            {open ? <FaChevronUp /> : <FaChevronDown />}
            {open ? "Hide submissions" : "View submissions"}
          </button>
          <button
            onClick={() => onDelete(assignment._id)}
            className="p-2.5 text-red-400 hover:text-red-600 hover:bg-red-50 dark:hover:bg-red-900/20 rounded-xl transition-all"
            title="Delete assignment"
          >
            <FaTrash />
          </button>
        </div>
      </div>

      {open && (
        <div className="border-t border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900/50 p-6 space-y-4">
          {loadingSubs ? (
            <Loading />
          ) : submissions.length > 0 ? (
            submissions.map((sub) => (
              <SubmissionCard
                key={sub._id}
                submission={sub}
                maxMarks={assignment.maxMarks}
                onUpdate={updateSubmission}
              />
            ))
          ) : (
            <p className="text-center text-sm text-slate-400 dark:text-slate-600 italic py-6">
              No submissions yet.
            </p>
          )}
        </div>
      )}
    </div>
  );
}

function SubmissionCard({ submission, maxMarks, onUpdate }) {
  const [grade, setGrade] = useState(
    submission.grade === undefined || submission.grade === null
      ? ""
      : String(submission.grade)
  );
  const [feedback, setFeedback] = useState(submission.feedback || "");
  const [saving, setSaving] = useState(false);
  const [aiLoading, setAiLoading] = useState(false);
  const [ai, setAi] = useState(submission.aiFeedback || null);

  const saveGrade = async () => {
    setSaving(true);
    try {
      await axios.patch(`/assignments/submission/${submission._id}/grade`, {
        grade: grade === "" ? undefined : Number(grade),
        feedback,
      });
      onUpdate(submission._id, {
        grade: grade === "" ? undefined : Number(grade),
        feedback,
        status: "graded",
      });
      toast.success("Grade saved");
    } catch (err) {
      toast.error(err.response?.data?.message || "Something went wrong");
    } finally {
      setSaving(false);
    }
  };

  const suggestWithAI = async () => {
    setAiLoading(true);
    try {
      const res = await axios.post("/ai/feedback", {
        submissionId: submission._id,
        maxMarks,
      });
      const data = res.data || {};
      setAi(data);
      if (data.suggestedGrade !== undefined && data.suggestedGrade !== null) {
        setGrade(String(data.suggestedGrade));
      }
      if (data.feedback) setFeedback(data.feedback);
      toast.success(
        data.mock ? "AI suggestion ready (mock)" : "AI suggestion ready"
      );
    } catch (err) {
      toast.error(err.response?.data?.message || "Something went wrong");
    } finally {
      setAiLoading(false);
    }
  };

  const studentName =
    submission.student?.name || submission.student?.username || "Student";

  return (
    <div className="bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800 p-5 space-y-4">
      <div className="flex items-center justify-between gap-3">
        <div className="flex items-center gap-2">
          <div className="w-9 h-9 bg-violet-100 dark:bg-violet-900/30 rounded-lg flex items-center justify-center text-violet-600 dark:text-violet-400">
            <FaUserGraduate />
          </div>
          <div>
            <p className="font-bold text-slate-900 dark:text-white text-sm leading-tight">
              {studentName}
            </p>
            {submission.student?.username && (
              <p className="text-xs text-slate-400">
                @{submission.student.username}
              </p>
            )}
          </div>
        </div>
        <StatusBadge status={submission.status} grade={submission.grade} />
      </div>

      <div className="bg-slate-50 dark:bg-slate-800/50 rounded-lg p-4 text-sm text-slate-700 dark:text-slate-300 whitespace-pre-wrap max-h-56 overflow-y-auto">
        {submission.content || (
          <span className="italic text-slate-400">No content.</span>
        )}
      </div>

      {ai && (
        <div className="bg-violet-50 dark:bg-violet-900/20 border border-violet-100 dark:border-violet-800/40 rounded-lg p-4 space-y-3">
          <div className="flex items-center gap-2 text-violet-700 dark:text-violet-300 font-bold text-sm">
            <FaRobot />
            AI Feedback
            {ai.mock && (
              <span className="text-[10px] uppercase tracking-wide bg-violet-200 dark:bg-violet-800 text-violet-800 dark:text-violet-200 px-2 py-0.5 rounded-full">
                mock
              </span>
            )}
            {ai.suggestedGrade !== undefined && ai.suggestedGrade !== null && (
              <span className="ml-auto text-xs font-semibold text-violet-600 dark:text-violet-400">
                Suggested: {ai.suggestedGrade}
                {ai.maxMarks ? ` / ${ai.maxMarks}` : ""}
              </span>
            )}
          </div>
          {Array.isArray(ai.strengths) && ai.strengths.length > 0 && (
            <div>
              <p className="text-xs font-bold text-emerald-600 dark:text-emerald-400 mb-1 flex items-center gap-1">
                <FaCheck /> Strengths
              </p>
              <ul className="space-y-1">
                {ai.strengths.map((s, i) => (
                  <li
                    key={i}
                    className="text-xs text-slate-600 dark:text-slate-300 pl-4 relative before:content-['•'] before:absolute before:left-1 before:text-emerald-500"
                  >
                    {s}
                  </li>
                ))}
              </ul>
            </div>
          )}
          {Array.isArray(ai.improvements) && ai.improvements.length > 0 && (
            <div>
              <p className="text-xs font-bold text-amber-600 dark:text-amber-400 mb-1 flex items-center gap-1">
                <FaTimes /> Improvements
              </p>
              <ul className="space-y-1">
                {ai.improvements.map((s, i) => (
                  <li
                    key={i}
                    className="text-xs text-slate-600 dark:text-slate-300 pl-4 relative before:content-['•'] before:absolute before:left-1 before:text-amber-500"
                  >
                    {s}
                  </li>
                ))}
              </ul>
            </div>
          )}
        </div>
      )}

      <div className="grid grid-cols-1 sm:grid-cols-4 gap-3">
        <div className="sm:col-span-1">
          <label className="block text-xs font-semibold text-slate-500 dark:text-slate-400 mb-1">
            Grade{maxMarks ? ` / ${maxMarks}` : ""}
          </label>
          <input
            type="number"
            min="0"
            max={maxMarks || undefined}
            value={grade}
            onChange={(e) => setGrade(e.target.value)}
            placeholder="—"
            className="w-full px-3 py-2.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-violet-500 transition-all"
          />
        </div>
        <div className="sm:col-span-3">
          <label className="block text-xs font-semibold text-slate-500 dark:text-slate-400 mb-1">
            Feedback
          </label>
          <textarea
            rows={2}
            value={feedback}
            onChange={(e) => setFeedback(e.target.value)}
            placeholder="Feedback for the student…"
            className="w-full px-3 py-2.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-violet-500 transition-all resize-y"
          />
        </div>
      </div>

      <div className="flex flex-wrap items-center gap-2">
        <button
          onClick={saveGrade}
          disabled={saving}
          className="flex items-center gap-2 px-5 py-2.5 bg-violet-600 hover:bg-violet-700 disabled:opacity-60 text-white font-bold text-sm rounded-lg transition-all active:scale-95"
        >
          <FaCheckCircle />
          {saving ? "Saving…" : "Save grade"}
        </button>
        <button
          onClick={suggestWithAI}
          disabled={aiLoading}
          className="flex items-center gap-2 px-5 py-2.5 border border-violet-200 dark:border-violet-800 text-violet-600 dark:text-violet-400 hover:bg-violet-50 dark:hover:bg-violet-900/20 disabled:opacity-60 font-bold text-sm rounded-lg transition-all active:scale-95"
        >
          <FaRobot />
          {aiLoading ? "Thinking…" : "Suggest with AI"}
        </button>
      </div>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Student: assignment card + own submission                           */
/* ------------------------------------------------------------------ */

function StudentAssignmentCard({ assignment }) {
  const [mine, setMine] = useState(null);
  const [loadingMine, setLoadingMine] = useState(true);
  const [content, setContent] = useState("");
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    let active = true;
    (async () => {
      setLoadingMine(true);
      try {
        const res = await axios.get(
          `/assignments/${assignment._id}/submission`
        );
        if (active) {
          setMine(res.data || null);
          setContent(res.data?.content || "");
        }
      } catch (err) {
        // 404 => no submission yet; treat as empty
        if (active) setMine(null);
      } finally {
        if (active) setLoadingMine(false);
      }
    })();
    return () => {
      active = false;
    };
  }, [assignment._id]);

  const submit = async () => {
    if (!content.trim()) {
      toast.error("Write your submission first");
      return;
    }
    setSubmitting(true);
    try {
      const res = await axios.post(`/assignments/${assignment._id}/submit`, {
        content: content.trim(),
      });
      setMine(res.data || { content: content.trim(), status: "submitted" });
      toast.success("Submission sent");
    } catch (err) {
      toast.error(err.response?.data?.message || "Something went wrong");
    } finally {
      setSubmitting(false);
    }
  };

  const hasSubmitted = !!mine;

  return (
    <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm p-6 space-y-4">
      <div className="flex flex-col md:flex-row md:items-start justify-between gap-3">
        <div className="flex-1">
          <h3 className="text-lg font-bold text-slate-900 dark:text-white">
            {assignment.title}
          </h3>
          {assignment.description && (
            <p className="text-slate-500 dark:text-slate-400 text-sm mt-1 whitespace-pre-wrap">
              {assignment.description}
            </p>
          )}
          <div className="flex flex-wrap items-center gap-4 mt-3 text-xs font-medium text-slate-500 dark:text-slate-400">
            <span className="flex items-center gap-1.5">
              <FaCalendarAlt className="text-violet-500" />
              {fmtDate(assignment.dueDate)}
            </span>
            <span className="flex items-center gap-1.5">
              <FaStar className="text-amber-500" />
              {assignment.maxMarks ?? "—"} marks
            </span>
          </div>
        </div>
        {!loadingMine && (
          <StatusBadge status={mine?.status} grade={mine?.grade} />
        )}
      </div>

      {loadingMine ? (
        <div className="h-10 flex items-center text-sm text-slate-400 dark:text-slate-600">
          Checking your submission…
        </div>
      ) : hasSubmitted ? (
        <div className="bg-slate-50 dark:bg-slate-800/50 rounded-xl p-4 space-y-3">
          <div className="flex items-center gap-2 text-sm font-semibold text-emerald-600 dark:text-emerald-400">
            <FaCheckCircle /> You have submitted this assignment.
          </div>
          {mine.content && (
            <div className="text-sm text-slate-600 dark:text-slate-300 whitespace-pre-wrap max-h-48 overflow-y-auto">
              {mine.content}
            </div>
          )}
          {(mine.grade !== undefined && mine.grade !== null) && (
            <p className="text-sm font-bold text-slate-900 dark:text-white">
              Grade: {mine.grade}
              {assignment.maxMarks ? ` / ${assignment.maxMarks}` : ""}
            </p>
          )}
          {mine.feedback && (
            <div className="bg-violet-50 dark:bg-violet-900/20 border border-violet-100 dark:border-violet-800/40 rounded-lg p-3">
              <p className="text-xs font-bold text-violet-700 dark:text-violet-300 mb-1">
                Instructor feedback
              </p>
              <p className="text-sm text-slate-700 dark:text-slate-300 whitespace-pre-wrap">
                {mine.feedback}
              </p>
            </div>
          )}
        </div>
      ) : (
        <div className="space-y-3">
          <textarea
            rows={4}
            value={content}
            onChange={(e) => setContent(e.target.value)}
            placeholder="Write your submission here…"
            className="w-full px-4 py-3 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-violet-500 transition-all resize-y"
          />
          <button
            onClick={submit}
            disabled={submitting}
            className="flex items-center gap-2 px-6 py-3 bg-violet-600 hover:bg-violet-700 disabled:opacity-60 text-white font-bold rounded-xl shadow-lg shadow-violet-500/30 transition-all active:scale-95"
          >
            <FaPaperPlane />
            {submitting ? "Submitting…" : "Submit"}
          </button>
        </div>
      )}
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Shared status badge                                                 */
/* ------------------------------------------------------------------ */

function StatusBadge({ status, grade }) {
  const graded =
    status === "graded" || (grade !== undefined && grade !== null);
  if (graded) {
    return (
      <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold bg-emerald-100 dark:bg-emerald-900/30 text-emerald-700 dark:text-emerald-300">
        <FaCheckCircle /> Graded
      </span>
    );
  }
  if (status === "submitted") {
    return (
      <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold bg-blue-100 dark:bg-blue-900/30 text-blue-700 dark:text-blue-300">
        <FaHourglassHalf /> Submitted
      </span>
    );
  }
  return (
    <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold bg-slate-100 dark:bg-slate-800 text-slate-500 dark:text-slate-400">
      <FaHourglassHalf /> Pending
    </span>
  );
}
