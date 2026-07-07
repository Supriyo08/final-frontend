import { useState, useEffect } from "react";
import axios from "../../config/api/axios";
import { toast } from "react-toastify";
import Loading from "../Layouts/Loading";
import {
  FaQrcode,
  FaPlus,
  FaCalendarAlt,
  FaClock,
  FaCamera,
  FaLock,
  FaLockOpen,
  FaUsers,
  FaCheckCircle,
  FaKeyboard,
  FaSignInAlt,
} from "react-icons/fa";

const todayStr = () => {
  const d = new Date();
  const m = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return `${d.getFullYear()}-${m}-${day}`;
};

const fmtDate = (d) => {
  if (!d) return "—";
  try {
    return new Date(d).toLocaleDateString(undefined, {
      year: "numeric",
      month: "short",
      day: "numeric",
    });
  } catch {
    return "—";
  }
};

const methodLabel = (m) =>
  m === "ai_photo" ? "AI Photo" : m === "code" ? "QR / Code" : m || "—";

const presentCount = (session) =>
  Array.isArray(session?.records)
    ? session.records.filter((r) => r.present).length
    : 0;

export default function SmartAttendanceTab({ paperId, paperName, user }) {
  const isTeacher = user?.userType === "staff";
  const isStudent = user?.userType === "student";

  const [sessions, setSessions] = useState([]);
  const [loading, setLoading] = useState(true);

  const fetchSessions = async () => {
    try {
      const res = await axios.get(`/smart-attendance/paper/${paperId}`);
      setSessions(Array.isArray(res.data) ? res.data : []);
    } catch (err) {
      // Any error (incl. 404/400) => empty list, never crash.
      setSessions([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    setLoading(true);
    fetchSessions();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [paperId]);

  const upsertSession = (session) => {
    if (!session?._id) return;
    setSessions((prev) => {
      const exists = prev.some((s) => s._id === session._id);
      return exists
        ? prev.map((s) => (s._id === session._id ? { ...s, ...session } : s))
        : [session, ...prev];
    });
  };

  if (loading) return <Loading />;

  return (
    <div className="animate-fadeIn space-y-6">
      <div className="flex items-center gap-3">
        <div className="w-11 h-11 bg-violet-100 dark:bg-violet-900/30 rounded-xl flex items-center justify-center text-violet-600 dark:text-violet-400">
          <FaQrcode className="text-xl" />
        </div>
        <div>
          <h2 className="text-2xl font-bold text-slate-900 dark:text-white font-spectral">
            Smart Attendance
          </h2>
          <p className="text-slate-500 dark:text-slate-400 text-sm">
            {paperName} · {sessions.length}{" "}
            {sessions.length === 1 ? "session" : "sessions"}
          </p>
        </div>
      </div>

      {isTeacher && (
        <TeacherStartForm
          paperId={paperId}
          onCreated={upsertSession}
        />
      )}

      <SessionList
        sessions={sessions}
        isTeacher={isTeacher}
        isStudent={isStudent}
        onSessionChange={upsertSession}
      />
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Teacher: start a session + live controls                            */
/* ------------------------------------------------------------------ */

function TeacherStartForm({ paperId, onCreated }) {
  const [date, setDate] = useState(todayStr());
  const [hour, setHour] = useState(1);
  const [method, setMethod] = useState("code");
  const [creating, setCreating] = useState(false);

  // The freshly-created session with its QR + code stays here so the
  // teacher can show it on a projector.
  const [active, setActive] = useState(null);
  const [qr, setQr] = useState(null);

  const handleCreate = async (e) => {
    e.preventDefault();
    setCreating(true);
    try {
      const res = await axios.post("/smart-attendance/session", {
        paper: paperId,
        date,
        hour: Number(hour) || 1,
        method,
      });
      const session = res.data?.session || null;
      setActive(session);
      setQr(res.data?.qrDataUrl || null);
      if (session) onCreated?.(session);
      toast.success("Attendance session started");
    } catch (err) {
      toast.error(err.response?.data?.message || "Something went wrong");
    } finally {
      setCreating(false);
    }
  };

  const handleClosed = (closed) => {
    setActive((cur) => (cur ? { ...cur, ...closed, open: false } : cur));
    onCreated?.({ ...(active || {}), ...closed, open: false });
  };

  return (
    <div className="bg-white dark:bg-slate-900 p-6 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm space-y-5">
      <form onSubmit={handleCreate} className="space-y-4">
        <h3 className="font-bold text-slate-900 dark:text-white flex items-center gap-2">
          <FaPlus className="text-violet-600" /> Start Attendance Session
        </h3>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div>
            <label className="block text-xs font-semibold text-slate-500 dark:text-slate-400 mb-1">
              Date
            </label>
            <input
              type="date"
              value={date}
              onChange={(e) => setDate(e.target.value)}
              className="w-full px-4 py-3 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-violet-500 transition-all"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-500 dark:text-slate-400 mb-1">
              Hour
            </label>
            <input
              type="number"
              min={1}
              value={hour}
              onChange={(e) => setHour(e.target.value)}
              className="w-full px-4 py-3 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-violet-500 transition-all"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-500 dark:text-slate-400 mb-1">
              Method
            </label>
            <select
              value={method}
              onChange={(e) => setMethod(e.target.value)}
              className="w-full px-4 py-3 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-violet-500 transition-all"
            >
              <option value="code">QR / Code</option>
              <option value="ai_photo">AI Photo</option>
            </select>
          </div>
        </div>
        <button
          type="submit"
          disabled={creating}
          className="flex items-center gap-2 px-6 py-3 bg-violet-600 hover:bg-violet-700 disabled:opacity-60 text-white font-bold rounded-xl shadow-lg shadow-violet-500/30 transition-all active:scale-95"
        >
          <FaQrcode />
          {creating ? "Starting…" : "Start Session"}
        </button>
      </form>

      {active && (
        <ActiveSessionPanel
          paperId={paperId}
          session={active}
          qrDataUrl={qr}
          onClosed={handleClosed}
        />
      )}
    </div>
  );
}

function ActiveSessionPanel({ paperId, session, qrDataUrl, onClosed }) {
  const [closing, setClosing] = useState(false);
  const [aiLoading, setAiLoading] = useState(false);
  const open = session?.open !== false;

  const runAiPhoto = async () => {
    setAiLoading(true);
    try {
      // Fetch the enrolled roster and map to the { id, name } shape the API wants.
      let enrolled = [];
      try {
        const roster = await axios.get(`/paper/students/${paperId}`);
        enrolled = (Array.isArray(roster.data) ? roster.data : []).map((s) => ({
          id: s._id,
          name: s.name || s.username || "Student",
        }));
      } catch {
        enrolled = [];
      }

      const res = await axios.post(
        `/smart-attendance/session/${session._id}/ai-photo`,
        { image: "", enrolled }
      );
      const data = res.data || {};
      const detected =
        typeof data.detected === "number"
          ? data.detected
          : Array.isArray(data.presentIds)
          ? data.presentIds.length
          : 0;
      toast.success(
        `AI detected ${detected} student${detected === 1 ? "" : "s"} present${
          data.mock ? " (mock)" : ""
        }`
      );
    } catch (err) {
      toast.error(err.response?.data?.message || "Something went wrong");
    } finally {
      setAiLoading(false);
    }
  };

  const closeSession = async () => {
    setClosing(true);
    try {
      const res = await axios.patch(
        `/smart-attendance/session/${session._id}/close`
      );
      toast.success("Session closed");
      onClosed?.(res.data || {});
    } catch (err) {
      toast.error(err.response?.data?.message || "Something went wrong");
    } finally {
      setClosing(false);
    }
  };

  return (
    <div className="rounded-2xl border border-violet-200 dark:border-violet-900/50 bg-violet-50 dark:bg-violet-900/10 p-6">
      <div className="flex flex-col md:flex-row md:items-center gap-6">
        <div className="flex-1 space-y-3">
          <div className="flex items-center gap-2 text-violet-700 dark:text-violet-300 font-bold">
            <FaLockOpen /> Session is {open ? "open" : "closed"}
          </div>
          <p className="text-sm text-slate-600 dark:text-slate-400">
            Students scan the QR code or enter this code to check in:
          </p>
          <div className="inline-flex items-center gap-2 px-6 py-4 rounded-2xl bg-white dark:bg-slate-900 border border-violet-200 dark:border-violet-800 shadow-sm">
            <span className="font-mono text-4xl sm:text-5xl font-black tracking-[0.3em] text-violet-600 dark:text-violet-400 select-all">
              {session.checkinCode || "—"}
            </span>
          </div>
          <div className="flex flex-wrap items-center gap-4 text-xs font-medium text-slate-500 dark:text-slate-400 pt-1">
            <span className="flex items-center gap-1.5">
              <FaCalendarAlt className="text-violet-500" />
              {fmtDate(session.date)}
            </span>
            <span className="flex items-center gap-1.5">
              <FaClock className="text-violet-500" />
              Hour {session.hour}
            </span>
            <span className="flex items-center gap-1.5">
              <FaQrcode className="text-violet-500" />
              {methodLabel(session.method)}
            </span>
          </div>
        </div>

        {qrDataUrl && (
          <div className="shrink-0 self-center">
            <div className="p-3 bg-white rounded-2xl border border-violet-200 dark:border-violet-800 shadow-sm">
              <img
                src={qrDataUrl}
                alt="Attendance check-in QR code"
                className="w-40 h-40 sm:w-48 sm:h-48 object-contain"
              />
            </div>
          </div>
        )}
      </div>

      <div className="flex flex-wrap items-center gap-3 mt-6">
        <button
          onClick={runAiPhoto}
          disabled={aiLoading || !open}
          className="flex items-center gap-2 px-5 py-2.5 border border-violet-300 dark:border-violet-800 text-violet-600 dark:text-violet-400 hover:bg-violet-100 dark:hover:bg-violet-900/20 disabled:opacity-50 font-bold text-sm rounded-xl transition-all active:scale-95"
        >
          <FaCamera />
          {aiLoading ? "Analysing…" : "AI Photo Attendance (simulate)"}
        </button>
        <button
          onClick={closeSession}
          disabled={closing || !open}
          className="flex items-center gap-2 px-5 py-2.5 bg-red-500 hover:bg-red-600 disabled:opacity-50 text-white font-bold text-sm rounded-xl transition-all active:scale-95"
        >
          <FaLock />
          {closing ? "Closing…" : "Close Session"}
        </button>
      </div>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Session list (both roles)                                           */
/* ------------------------------------------------------------------ */

function SessionList({ sessions, isTeacher, isStudent, onSessionChange }) {
  if (!sessions.length) {
    return (
      <div className="text-center py-16 bg-slate-50 dark:bg-slate-900/50 rounded-3xl border-2 border-dashed border-slate-200 dark:border-slate-800">
        <div className="bg-slate-100 dark:bg-slate-800 w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-4">
          <FaQrcode className="text-2xl text-slate-400" />
        </div>
        <h3 className="text-lg font-bold text-slate-900 dark:text-white mb-1">
          No attendance sessions yet
        </h3>
        <p className="text-slate-500 dark:text-slate-400 text-sm">
          {isTeacher
            ? "Start your first session using the form above."
            : "Your instructor hasn't started any attendance sessions yet."}
        </p>
      </div>
    );
  }

  return (
    <div>
      <h3 className="text-lg font-bold text-slate-900 dark:text-white mb-4">
        {isTeacher ? "Sessions" : "Attendance Sessions"}
      </h3>
      <div className="space-y-4">
        {sessions.map((session) => (
          <SessionCard
            key={session._id}
            session={session}
            isStudent={isStudent}
            onSessionChange={onSessionChange}
          />
        ))}
      </div>
    </div>
  );
}

function SessionCard({ session, isStudent, onSessionChange }) {
  const open = session?.open !== false;

  return (
    <div className="bg-white dark:bg-slate-900 p-5 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-center gap-4">
          <div className="w-12 h-12 bg-violet-100 dark:bg-violet-900/30 rounded-xl flex items-center justify-center text-violet-600 dark:text-violet-400">
            <FaQrcode className="text-xl" />
          </div>
          <div>
            <div className="flex flex-wrap items-center gap-3 text-sm font-bold text-slate-900 dark:text-white">
              <span className="flex items-center gap-1.5">
                <FaCalendarAlt className="text-violet-500" />
                {fmtDate(session.date)}
              </span>
              <span className="flex items-center gap-1.5 text-slate-500 dark:text-slate-400 font-semibold">
                <FaClock className="text-violet-500" />
                Hour {session.hour}
              </span>
            </div>
            <div className="flex flex-wrap items-center gap-3 mt-1.5 text-xs font-medium text-slate-500 dark:text-slate-400">
              <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-slate-100 dark:bg-slate-800">
                {methodLabel(session.method)}
              </span>
              <span className="inline-flex items-center gap-1.5">
                <FaUsers className="text-violet-500" />
                {presentCount(session)} present
              </span>
            </div>
          </div>
        </div>

        <span
          className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold ${
            open
              ? "bg-green-100 dark:bg-green-900/30 text-green-700 dark:text-green-400"
              : "bg-slate-100 dark:bg-slate-800 text-slate-500 dark:text-slate-400"
          }`}
        >
          {open ? <FaLockOpen /> : <FaLock />}
          {open ? "Open" : "Closed"}
        </span>
      </div>

      {isStudent && open && (
        <StudentCheckIn
          session={session}
          onCheckedIn={onSessionChange}
        />
      )}
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Student: check in to an open session                                */
/* ------------------------------------------------------------------ */

function StudentCheckIn({ session, onCheckedIn }) {
  const [code, setCode] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [done, setDone] = useState(false);

  const handleCheckIn = async (e) => {
    e.preventDefault();
    if (!code.trim()) {
      toast.error("Enter the check-in code");
      return;
    }
    setSubmitting(true);
    try {
      const res = await axios.post(
        `/smart-attendance/session/${session._id}/checkin`,
        { code: code.trim() }
      );
      setDone(true);
      onCheckedIn?.({ ...session });
      toast.success(res.data?.message || "Checked in successfully");
    } catch (err) {
      toast.error(err.response?.data?.message || "Something went wrong");
    } finally {
      setSubmitting(false);
    }
  };

  if (done) {
    return (
      <div className="mt-4 pt-4 border-t border-slate-100 dark:border-slate-800">
        <div className="flex items-center gap-2 px-4 py-3 rounded-xl bg-emerald-50 dark:bg-emerald-900/20 border border-emerald-100 dark:border-emerald-800/40 text-emerald-700 dark:text-emerald-300 font-semibold text-sm">
          <FaCheckCircle /> You're checked in for this session.
        </div>
      </div>
    );
  }

  return (
    <form
      onSubmit={handleCheckIn}
      className="mt-4 pt-4 border-t border-slate-100 dark:border-slate-800 flex flex-col sm:flex-row gap-3"
    >
      <div className="relative flex-1">
        <FaKeyboard className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
        <input
          type="text"
          inputMode="numeric"
          value={code}
          onChange={(e) => setCode(e.target.value)}
          placeholder="Enter 6-digit code"
          maxLength={6}
          className="w-full pl-10 pr-4 py-3 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-white font-mono tracking-widest focus:outline-none focus:ring-2 focus:ring-violet-500 transition-all"
        />
      </div>
      <button
        type="submit"
        disabled={submitting}
        className="flex items-center justify-center gap-2 px-6 py-3 bg-violet-600 hover:bg-violet-700 disabled:opacity-60 text-white font-bold rounded-xl shadow-lg shadow-violet-500/30 transition-all active:scale-95"
      >
        <FaSignInAlt />
        {submitting ? "Checking in…" : "Check In"}
      </button>
    </form>
  );
}
