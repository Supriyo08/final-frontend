import { useState, useEffect } from "react";
import axios from "../../config/api/axios";
import { toast } from "react-toastify";
import Loading from "../Layouts/Loading";
import {
  FaVideo,
  FaPlus,
  FaTrash,
  FaCalendarAlt,
  FaClock,
  FaUserTie,
  FaListUl,
  FaRobot,
  FaPlay,
  FaStop,
  FaExternalLinkAlt,
  FaFileAlt,
} from "react-icons/fa";

const fmtDateTime = (d) => {
  if (!d) return "No start time";
  try {
    return new Date(d).toLocaleString(undefined, {
      month: "short",
      day: "numeric",
      year: "numeric",
      hour: "numeric",
      minute: "2-digit",
    });
  } catch {
    return "No start time";
  }
};

const STATUS_META = {
  scheduled: {
    label: "Scheduled",
    badge:
      "bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300",
    dot: "bg-slate-400",
    pulse: false,
  },
  live: {
    label: "Live",
    badge:
      "bg-green-100 dark:bg-green-900/30 text-green-700 dark:text-green-300",
    dot: "bg-green-500",
    pulse: true,
  },
  ended: {
    label: "Ended",
    badge: "bg-gray-100 dark:bg-gray-800 text-gray-500 dark:text-gray-400",
    dot: "bg-gray-400",
    pulse: false,
  },
};

function StatusBadge({ status }) {
  const meta = STATUS_META[status] || STATUS_META.scheduled;
  return (
    <span
      className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold ${meta.badge}`}
    >
      <span className="relative flex h-2 w-2">
        {meta.pulse && (
          <span
            className={`absolute inline-flex h-full w-full rounded-full ${meta.dot} opacity-75 animate-ping`}
          />
        )}
        <span
          className={`relative inline-flex rounded-full h-2 w-2 ${meta.dot}`}
        />
      </span>
      {meta.label}
    </span>
  );
}

export default function LiveTab({ paperId, paperName, user }) {
  const isTeacher = user?.userType === "staff";

  const [lectures, setLectures] = useState([]);
  const [loading, setLoading] = useState(true);

  // Teacher schedule form
  const [form, setForm] = useState({
    title: "",
    description: "",
    startTime: "",
    durationMins: "",
  });
  const [creating, setCreating] = useState(false);

  const fetchLectures = async () => {
    try {
      const res = await axios.get(`/live/paper/${paperId}`);
      setLectures(Array.isArray(res.data) ? res.data : []);
    } catch {
      // Any error (incl. 404/400) => empty list, never crash.
      setLectures([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    setLoading(true);
    fetchLectures();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [paperId]);

  const handleCreate = async (e) => {
    e.preventDefault();
    if (!form.title.trim()) {
      toast.error("Title is required");
      return;
    }
    if (!form.startTime) {
      toast.error("Please pick a start time");
      return;
    }
    setCreating(true);
    try {
      await axios.post("/live", {
        paper: paperId,
        title: form.title.trim(),
        description: form.description.trim(),
        startTime: new Date(form.startTime).toISOString(),
        durationMins:
          form.durationMins === "" ? undefined : Number(form.durationMins),
      });
      setForm({ title: "", description: "", startTime: "", durationMins: "" });
      toast.success("Live class scheduled");
      await fetchLectures();
    } catch (err) {
      toast.error(err.response?.data?.message || "Something went wrong");
    } finally {
      setCreating(false);
    }
  };

  const handleStatus = async (id, status) => {
    try {
      await axios.patch(`/live/${id}/status`, { status });
      toast.success(
        status === "live"
          ? "Class is now live"
          : status === "ended"
          ? "Class ended"
          : "Status updated"
      );
      await fetchLectures();
    } catch (err) {
      toast.error(err.response?.data?.message || "Something went wrong");
    }
  };

  const handleGenerateAgenda = async (id) => {
    try {
      const res = await axios.post(`/live/${id}/agenda`, {});
      const agenda = Array.isArray(res.data?.agenda) ? res.data.agenda : null;
      if (agenda) {
        setLectures((prev) =>
          prev.map((l) => (l._id === id ? { ...l, agenda } : l))
        );
        toast.success("Agenda generated");
      } else {
        toast.success("Agenda generated");
        await fetchLectures();
      }
    } catch (err) {
      toast.error(err.response?.data?.message || "Something went wrong");
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm("Delete this live class? This cannot be undone.")) return;
    try {
      await axios.delete(`/live/${id}`);
      setLectures((prev) => prev.filter((l) => l._id !== id));
      toast.success("Live class deleted");
    } catch (err) {
      toast.error(err.response?.data?.message || "Something went wrong");
    }
  };

  if (loading) return <Loading />;

  return (
    <div className="animate-fadeIn space-y-6">
      <div className="flex items-center gap-3">
        <div className="w-11 h-11 bg-violet-100 dark:bg-violet-900/30 rounded-xl flex items-center justify-center text-violet-600 dark:text-violet-400">
          <FaVideo className="text-xl" />
        </div>
        <div>
          <h2 className="text-2xl font-bold text-slate-900 dark:text-white font-spectral">
            Live Classes
          </h2>
          <p className="text-slate-500 dark:text-slate-400 text-sm">
            {paperName} · {lectures.length}{" "}
            {lectures.length === 1 ? "session" : "sessions"}
          </p>
        </div>
      </div>

      {isTeacher && (
        <form
          onSubmit={handleCreate}
          className="bg-white dark:bg-slate-900 p-6 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm space-y-4"
        >
          <h3 className="font-bold text-slate-900 dark:text-white flex items-center gap-2">
            <FaPlus className="text-violet-600" /> Schedule a Live Class
          </h3>
          <input
            type="text"
            placeholder="Class title"
            value={form.title}
            onChange={(e) => setForm({ ...form, title: e.target.value })}
            className="w-full px-4 py-3 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-violet-500 transition-all"
          />
          <textarea
            placeholder="Description / what will be covered"
            rows={3}
            value={form.description}
            onChange={(e) => setForm({ ...form, description: e.target.value })}
            className="w-full px-4 py-3 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-violet-500 transition-all resize-y"
          />
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-slate-500 dark:text-slate-400 mb-1">
                Start time
              </label>
              <input
                type="datetime-local"
                value={form.startTime}
                onChange={(e) =>
                  setForm({ ...form, startTime: e.target.value })
                }
                className="w-full px-4 py-3 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-violet-500 transition-all"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-500 dark:text-slate-400 mb-1">
                Duration (min)
              </label>
              <input
                type="number"
                min="0"
                placeholder="e.g. 60"
                value={form.durationMins}
                onChange={(e) =>
                  setForm({ ...form, durationMins: e.target.value })
                }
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
            {creating ? "Scheduling…" : "Schedule Class"}
          </button>
        </form>
      )}

      {lectures.length > 0 ? (
        <div className="space-y-4">
          {lectures.map((lec) => (
            <LectureCard
              key={lec._id}
              lecture={lec}
              isTeacher={isTeacher}
              onStatus={handleStatus}
              onGenerateAgenda={handleGenerateAgenda}
              onDelete={handleDelete}
            />
          ))}
        </div>
      ) : (
        <div className="text-center py-20 bg-slate-50 dark:bg-slate-900/50 rounded-3xl border-2 border-dashed border-slate-200 dark:border-slate-800">
          <div className="bg-slate-100 dark:bg-slate-800 w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-4">
            <FaVideo className="text-2xl text-slate-400" />
          </div>
          <p className="text-slate-400 dark:text-slate-600 italic">
            {isTeacher
              ? "No live classes yet. Schedule one above."
              : "No live classes have been scheduled for this paper yet."}
          </p>
        </div>
      )}
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Lecture card                                                        */
/* ------------------------------------------------------------------ */

function LectureCard({
  lecture,
  isTeacher,
  onStatus,
  onGenerateAgenda,
  onDelete,
}) {
  const [busy, setBusy] = useState(false);

  const runAction = async (fn) => {
    setBusy(true);
    try {
      await fn();
    } finally {
      setBusy(false);
    }
  };

  const agenda = Array.isArray(lecture.agenda) ? lecture.agenda : [];
  const canJoin = !!lecture.meetingUrl;

  const joinClass = () => {
    if (!lecture.meetingUrl) return;
    window.open(lecture.meetingUrl, "_blank");
  };

  return (
    <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm overflow-hidden">
      <div className="p-6 space-y-4">
        <div className="flex flex-col md:flex-row md:items-start justify-between gap-4">
          <div className="flex-1">
            <div className="flex items-center gap-3 flex-wrap">
              <h3 className="text-lg font-bold text-slate-900 dark:text-white">
                {lecture.title}
              </h3>
              <StatusBadge status={lecture.status} />
            </div>
            {lecture.description && (
              <p className="text-slate-500 dark:text-slate-400 text-sm mt-1 whitespace-pre-wrap">
                {lecture.description}
              </p>
            )}
            <div className="flex flex-wrap items-center gap-4 mt-3 text-xs font-medium text-slate-500 dark:text-slate-400">
              <span className="flex items-center gap-1.5">
                <FaCalendarAlt className="text-violet-500" />
                {fmtDateTime(lecture.startTime)}
              </span>
              {lecture.durationMins ? (
                <span className="flex items-center gap-1.5">
                  <FaClock className="text-violet-500" />
                  {lecture.durationMins} min
                </span>
              ) : null}
              {lecture.hostName && (
                <span className="flex items-center gap-1.5">
                  <FaUserTie className="text-violet-500" />
                  {lecture.hostName}
                </span>
              )}
            </div>
          </div>

          <button
            onClick={joinClass}
            disabled={!canJoin}
            title={
              canJoin ? "Open the meeting" : "No meeting link available yet"
            }
            className="flex items-center gap-2 px-5 py-2.5 bg-violet-600 hover:bg-violet-700 disabled:opacity-50 disabled:cursor-not-allowed text-white font-bold text-sm rounded-xl shadow-lg shadow-violet-500/30 transition-all active:scale-95 shrink-0"
          >
            <FaExternalLinkAlt />
            Join Class
          </button>
        </div>

        {agenda.length > 0 && (
          <div className="bg-violet-50 dark:bg-violet-900/20 border border-violet-100 dark:border-violet-800/40 rounded-xl p-4">
            <p className="text-xs font-bold text-violet-700 dark:text-violet-300 mb-2 flex items-center gap-1.5">
              <FaListUl /> Agenda
            </p>
            <ul className="space-y-1">
              {agenda.map((item, i) => (
                <li
                  key={i}
                  className="text-sm text-slate-700 dark:text-slate-300 pl-4 relative before:content-['•'] before:absolute before:left-1 before:text-violet-500"
                >
                  {typeof item === "string"
                    ? item
                    : item?.title || item?.text || JSON.stringify(item)}
                </li>
              ))}
            </ul>
          </div>
        )}

        {lecture.summary && (
          <div className="bg-slate-50 dark:bg-slate-800/50 border border-slate-200 dark:border-slate-700 rounded-xl p-4">
            <p className="text-xs font-bold text-slate-600 dark:text-slate-300 mb-1.5 flex items-center gap-1.5">
              <FaFileAlt className="text-slate-400" /> Summary
            </p>
            <p className="text-sm text-slate-600 dark:text-slate-300 whitespace-pre-wrap">
              {lecture.summary}
            </p>
          </div>
        )}
      </div>

      {isTeacher && (
        <div className="border-t border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900/50 px-6 py-4 flex flex-wrap items-center gap-2">
          {lecture.status !== "live" && lecture.status !== "ended" && (
            <button
              onClick={() => runAction(() => onStatus(lecture._id, "live"))}
              disabled={busy}
              className="flex items-center gap-2 px-4 py-2 bg-green-600 hover:bg-green-700 disabled:opacity-60 text-white font-bold text-sm rounded-lg transition-all active:scale-95"
            >
              <FaPlay /> Start
            </button>
          )}
          {lecture.status === "live" && (
            <button
              onClick={() => runAction(() => onStatus(lecture._id, "ended"))}
              disabled={busy}
              className="flex items-center gap-2 px-4 py-2 bg-gray-600 hover:bg-gray-700 disabled:opacity-60 text-white font-bold text-sm rounded-lg transition-all active:scale-95"
            >
              <FaStop /> End
            </button>
          )}
          <button
            onClick={() =>
              runAction(() => onGenerateAgenda(lecture._id))
            }
            disabled={busy}
            className="flex items-center gap-2 px-4 py-2 border border-violet-200 dark:border-violet-800 text-violet-600 dark:text-violet-400 hover:bg-violet-50 dark:hover:bg-violet-900/20 disabled:opacity-60 font-bold text-sm rounded-lg transition-all active:scale-95"
          >
            <FaRobot />
            Generate agenda (AI)
          </button>
          <button
            onClick={() => runAction(() => onDelete(lecture._id))}
            disabled={busy}
            className="ml-auto p-2.5 text-red-400 hover:text-red-600 hover:bg-red-50 dark:hover:bg-red-900/20 rounded-lg transition-all disabled:opacity-50"
            title="Delete live class"
          >
            <FaTrash />
          </button>
        </div>
      )}
    </div>
  );
}
