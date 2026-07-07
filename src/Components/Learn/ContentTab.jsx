import { useState, useEffect } from "react";
import axios from "../../config/api/axios";
import { toast } from "react-toastify";
import Loading from "../Layouts/Loading";
import {
  FaLayerGroup,
  FaPlus,
  FaTrash,
  FaVideo,
  FaFileAlt,
  FaLink,
  FaAlignLeft,
  FaCheck,
  FaCheckCircle,
  FaRegCircle,
  FaExternalLinkAlt,
  FaClock,
  FaTimes,
} from "react-icons/fa";

const LESSON_TYPES = [
  { value: "video", label: "Video", icon: FaVideo },
  { value: "document", label: "Document", icon: FaFileAlt },
  { value: "link", label: "Link", icon: FaLink },
  { value: "text", label: "Text", icon: FaAlignLeft },
];

const typeMeta = (type) =>
  LESSON_TYPES.find((t) => t.value === type) || LESSON_TYPES[3];

const emptyLesson = () => ({ title: "", type: "video", url: "", body: "" });

export default function ContentTab({ paperId, paperName, user }) {
  const isTeacher = user?.userType === "staff";
  const isStudent = user?.userType === "student";

  const [modules, setModules] = useState([]);
  const [loading, setLoading] = useState(true);

  // student progress
  const [completed, setCompleted] = useState([]);
  const [percent, setPercent] = useState(0);
  const [completing, setCompleting] = useState(null);

  // teacher add-module form
  const [showForm, setShowForm] = useState(false);
  const [title, setTitle] = useState("");
  const [order, setOrder] = useState("");
  const [lessons, setLessons] = useState([emptyLesson()]);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    let active = true;

    const fetchAll = async () => {
      setLoading(true);
      // Modules — treat any error as an empty list
      try {
        const res = await axios.get(`/content/paper/${paperId}`);
        if (active) setModules(Array.isArray(res.data) ? res.data : []);
      } catch (err) {
        if (active) setModules([]);
      }
      // Student progress — best effort, never crash
      if (isStudent) {
        try {
          const res = await axios.get(`/content/progress/${paperId}`);
          if (active) {
            setCompleted(res.data?.completedLessons || []);
            setPercent(Number(res.data?.percent) || 0);
          }
        } catch (err) {
          if (active) {
            setCompleted([]);
            setPercent(0);
          }
        }
      }
      if (active) setLoading(false);
    };

    fetchAll();
    return () => {
      active = false;
    };
  }, [paperId, isStudent]);

  const isDone = (lessonId) => completed.includes(lessonId);

  const totalLessons = modules.reduce(
    (n, m) => n + (m.lessons?.length || 0),
    0
  );

  const handleComplete = async (contentId, lessonId) => {
    if (isDone(lessonId) || completing) return;
    setCompleting(lessonId);
    try {
      const res = await axios.post(
        `/content/${contentId}/lesson/${lessonId}/complete`
      );
      // Prefer server-returned progress; fall back to local optimistic update
      const nextCompleted =
        res.data?.completedLessons || [...completed, lessonId];
      setCompleted(nextCompleted);
      setPercent(
        res.data?.percent !== undefined
          ? Number(res.data.percent) || 0
          : totalLessons
          ? Math.round((nextCompleted.length / totalLessons) * 100)
          : 0
      );
      toast.success("Lesson marked complete!");
    } catch (err) {
      toast.error(err.response?.data?.message || "Something went wrong");
    } finally {
      setCompleting(null);
    }
  };

  // ---- teacher form helpers ----
  const updateLesson = (idx, field, value) => {
    setLessons((prev) =>
      prev.map((l, i) => (i === idx ? { ...l, [field]: value } : l))
    );
  };
  const addLessonRow = () => setLessons((prev) => [...prev, emptyLesson()]);
  const removeLessonRow = (idx) =>
    setLessons((prev) =>
      prev.length > 1 ? prev.filter((_, i) => i !== idx) : prev
    );

  const resetForm = () => {
    setTitle("");
    setOrder("");
    setLessons([emptyLesson()]);
    setShowForm(false);
  };

  const handleCreate = async (e) => {
    e.preventDefault();
    if (!title.trim()) {
      toast.error("Module title is required");
      return;
    }
    const cleanLessons = lessons
      .filter((l) => l.title.trim())
      .map((l) => ({
        title: l.title.trim(),
        type: l.type,
        url: l.url.trim(),
        body: l.body.trim(),
      }));
    if (cleanLessons.length === 0) {
      toast.error("Add at least one lesson");
      return;
    }
    setSaving(true);
    try {
      const res = await axios.post(`/content`, {
        paper: paperId,
        title: title.trim(),
        order: order === "" ? modules.length + 1 : Number(order),
        lessons: cleanLessons,
      });
      // Append returned module, or optimistic fallback
      const created = res.data?._id
        ? res.data
        : {
            _id: `tmp-${Date.now()}`,
            title: title.trim(),
            order: order === "" ? modules.length + 1 : Number(order),
            lessons: cleanLessons.map((l, i) => ({
              ...l,
              _id: `tmp-${Date.now()}-${i}`,
            })),
          };
      setModules((prev) => [...prev, created]);
      toast.success("Module added!");
      resetForm();
    } catch (err) {
      toast.error(err.response?.data?.message || "Something went wrong");
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id) => {
    try {
      await axios.delete(`/content/${id}`);
      setModules((prev) => prev.filter((m) => m._id !== id));
      toast.success("Module deleted");
    } catch (err) {
      toast.error(err.response?.data?.message || "Something went wrong");
    }
  };

  if (loading) return <Loading />;

  const orderedModules = [...modules].sort(
    (a, b) => (a.order ?? 0) - (b.order ?? 0)
  );

  return (
    <div className="animate-fadeIn space-y-6">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-bold text-slate-900 dark:text-white font-spectral">
            Course Content
          </h2>
          <p className="text-slate-500 dark:text-slate-400">
            Modules &amp; lessons for{" "}
            <span className="font-semibold uppercase">{paperName}</span>
          </p>
        </div>
        {isTeacher && (
          <button
            onClick={() => setShowForm((s) => !s)}
            className="flex items-center gap-2 px-6 py-3 bg-violet-600 hover:bg-violet-700 text-white font-bold rounded-xl transition-all shadow-lg shadow-violet-500/30 active:scale-95"
          >
            {showForm ? <FaTimes /> : <FaPlus />}
            {showForm ? "Cancel" : "Add Module"}
          </button>
        )}
      </div>

      {/* Student progress bar */}
      {isStudent && (
        <div className="bg-white dark:bg-slate-900 p-6 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm">
          <div className="flex items-center justify-between mb-3">
            <span className="font-bold text-slate-900 dark:text-white">
              Your Progress
            </span>
            <span className="font-bold text-violet-600">{percent}%</span>
          </div>
          <div className="h-3 w-full bg-slate-100 dark:bg-slate-800 rounded-full overflow-hidden">
            <div
              className="h-full bg-violet-600 rounded-full transition-all duration-500"
              style={{ width: `${Math.min(Math.max(percent, 0), 100)}%` }}
            />
          </div>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-2">
            {completed.length} of {totalLessons} lessons completed
          </p>
        </div>
      )}

      {/* Teacher add-module form */}
      {isTeacher && showForm && (
        <form
          onSubmit={handleCreate}
          className="bg-white dark:bg-slate-900 p-6 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm space-y-5"
        >
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div className="sm:col-span-2">
              <label className="block text-sm font-semibold text-slate-700 dark:text-slate-300 mb-1">
                Module Title
              </label>
              <input
                type="text"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="e.g. Introduction to Operating Systems"
                className="w-full px-4 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-violet-500"
              />
            </div>
            <div>
              <label className="block text-sm font-semibold text-slate-700 dark:text-slate-300 mb-1">
                Order
              </label>
              <input
                type="number"
                value={order}
                onChange={(e) => setOrder(e.target.value)}
                placeholder={String(modules.length + 1)}
                className="w-full px-4 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-violet-500"
              />
            </div>
          </div>

          {/* Lessons repeatable list */}
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-sm font-semibold text-slate-700 dark:text-slate-300">
                Lessons
              </span>
              <button
                type="button"
                onClick={addLessonRow}
                className="flex items-center gap-1 text-sm font-semibold text-violet-600 hover:text-violet-700"
              >
                <FaPlus className="text-xs" /> Add Lesson
              </button>
            </div>

            {lessons.map((lesson, idx) => (
              <div
                key={idx}
                className="p-4 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-800/50 space-y-3"
              >
                <div className="flex items-center gap-3">
                  <input
                    type="text"
                    value={lesson.title}
                    onChange={(e) =>
                      updateLesson(idx, "title", e.target.value)
                    }
                    placeholder="Lesson title"
                    className="flex-1 px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-900 dark:text-white text-sm focus:outline-none focus:ring-2 focus:ring-violet-500"
                  />
                  <select
                    value={lesson.type}
                    onChange={(e) => updateLesson(idx, "type", e.target.value)}
                    className="px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-900 dark:text-white text-sm focus:outline-none focus:ring-2 focus:ring-violet-500"
                  >
                    {LESSON_TYPES.map((t) => (
                      <option key={t.value} value={t.value}>
                        {t.label}
                      </option>
                    ))}
                  </select>
                  {lessons.length > 1 && (
                    <button
                      type="button"
                      onClick={() => removeLessonRow(idx)}
                      className="p-2 text-red-400 hover:text-red-600 hover:bg-red-50 dark:hover:bg-red-900/20 rounded-lg transition-all"
                      title="Remove lesson"
                    >
                      <FaTrash />
                    </button>
                  )}
                </div>
                <input
                  type="text"
                  value={lesson.url}
                  onChange={(e) => updateLesson(idx, "url", e.target.value)}
                  placeholder="URL (optional)"
                  className="w-full px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-900 dark:text-white text-sm focus:outline-none focus:ring-2 focus:ring-violet-500"
                />
                <textarea
                  value={lesson.body}
                  onChange={(e) => updateLesson(idx, "body", e.target.value)}
                  placeholder="Body / notes (optional)"
                  rows={2}
                  className="w-full px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-900 dark:text-white text-sm focus:outline-none focus:ring-2 focus:ring-violet-500 resize-none"
                />
              </div>
            ))}
          </div>

          <div className="flex items-center gap-3">
            <button
              type="submit"
              disabled={saving}
              className="flex items-center gap-2 px-6 py-2.5 bg-violet-600 hover:bg-violet-700 text-white font-bold rounded-xl transition-all shadow-lg shadow-violet-500/30 active:scale-95 disabled:opacity-60"
            >
              <FaCheck />
              {saving ? "Saving…" : "Save Module"}
            </button>
            <button
              type="button"
              onClick={resetForm}
              className="px-6 py-2.5 font-bold text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-xl transition-all"
            >
              Cancel
            </button>
          </div>
        </form>
      )}

      {/* Modules list */}
      {orderedModules.length > 0 ? (
        <div className="space-y-5">
          {orderedModules.map((mod, mIdx) => (
            <div
              key={mod._id}
              className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm overflow-hidden"
            >
              <div className="flex items-center justify-between gap-4 p-5 border-b border-slate-100 dark:border-slate-800">
                <div className="flex items-center gap-3">
                  <div className="w-11 h-11 bg-violet-100 dark:bg-violet-900/30 rounded-xl flex items-center justify-center text-violet-600 dark:text-violet-400 font-bold">
                    {mod.order ?? mIdx + 1}
                  </div>
                  <div>
                    <h3 className="text-lg font-bold text-slate-900 dark:text-white">
                      {mod.title}
                    </h3>
                    <p className="text-xs text-slate-500 dark:text-slate-400">
                      {mod.lessons?.length || 0} lesson
                      {(mod.lessons?.length || 0) === 1 ? "" : "s"}
                    </p>
                  </div>
                </div>
                {isTeacher && (
                  <button
                    onClick={() => handleDelete(mod._id)}
                    className="p-3 text-red-400 hover:text-red-600 hover:bg-red-50 dark:hover:bg-red-900/20 rounded-xl transition-all"
                    title="Delete module"
                  >
                    <FaTrash className="text-lg" />
                  </button>
                )}
              </div>

              {/* Lessons */}
              <ul className="divide-y divide-slate-100 dark:divide-slate-800">
                {(mod.lessons || []).map((lesson) => {
                  const meta = typeMeta(lesson.type);
                  const Icon = meta.icon;
                  const done = isDone(lesson._id);
                  return (
                    <li
                      key={lesson._id}
                      className="flex items-center gap-4 px-5 py-4 hover:bg-slate-50 dark:hover:bg-slate-800/40 transition-colors"
                    >
                      <div className="w-9 h-9 shrink-0 bg-slate-100 dark:bg-slate-800 rounded-lg flex items-center justify-center text-slate-500 dark:text-slate-400">
                        <Icon />
                      </div>
                      <div className="flex-1 min-w-0">
                        <p
                          className={`font-semibold truncate ${
                            done
                              ? "text-slate-400 dark:text-slate-500 line-through"
                              : "text-slate-900 dark:text-white"
                          }`}
                        >
                          {lesson.title}
                        </p>
                        <div className="flex items-center gap-3 text-xs text-slate-500 dark:text-slate-400">
                          <span className="capitalize">{meta.label}</span>
                          {lesson.duration && (
                            <span className="flex items-center gap-1">
                              <FaClock className="text-[10px]" />
                              {lesson.duration}
                            </span>
                          )}
                        </div>
                      </div>

                      {/* Open link */}
                      {lesson.url && (
                        <a
                          href={lesson.url}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="flex items-center gap-1.5 px-3 py-1.5 text-sm font-semibold text-violet-600 hover:bg-violet-50 dark:hover:bg-violet-900/20 rounded-lg transition-all"
                        >
                          <FaExternalLinkAlt className="text-xs" /> Open
                        </a>
                      )}

                      {/* Student complete control */}
                      {isStudent &&
                        (done ? (
                          <span className="flex items-center gap-1.5 px-3 py-1.5 text-sm font-semibold text-green-600">
                            <FaCheckCircle /> Done
                          </span>
                        ) : (
                          <button
                            onClick={() =>
                              handleComplete(mod._id, lesson._id)
                            }
                            disabled={completing === lesson._id}
                            className="flex items-center gap-1.5 px-3 py-1.5 text-sm font-semibold text-slate-500 dark:text-slate-400 hover:text-violet-600 hover:bg-violet-50 dark:hover:bg-violet-900/20 rounded-lg transition-all disabled:opacity-60"
                            title="Mark complete"
                          >
                            <FaRegCircle />
                            {completing === lesson._id
                              ? "Saving…"
                              : "Mark complete"}
                          </button>
                        ))}
                    </li>
                  );
                })}
                {(mod.lessons || []).length === 0 && (
                  <li className="px-5 py-4 text-sm text-slate-400 dark:text-slate-600 italic">
                    No lessons in this module yet.
                  </li>
                )}
              </ul>
            </div>
          ))}
        </div>
      ) : (
        <div className="bg-white dark:bg-slate-900 p-12 rounded-3xl border-2 border-dashed border-slate-200 dark:border-slate-800 text-center">
          <div className="bg-slate-100 dark:bg-slate-800 w-20 h-20 rounded-full flex items-center justify-center mx-auto mb-6">
            <FaLayerGroup className="text-3xl text-slate-400" />
          </div>
          <h3 className="text-xl font-bold text-slate-900 dark:text-white mb-2">
            No Content Yet
          </h3>
          <p className="text-slate-500 dark:text-slate-400 max-w-sm mx-auto">
            {isTeacher
              ? 'No modules have been added yet. Click "Add Module" to create the first one.'
              : "Course modules and lessons will appear here once your instructor adds them."}
          </p>
        </div>
      )}
    </div>
  );
}
