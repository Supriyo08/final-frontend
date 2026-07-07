import { useState, useContext, useEffect } from "react";
import UserContext from "../../Hooks/UserContext";
import axios from "../../config/api/axios";
import { toast } from "react-toastify";
import {
  FaCalendarAlt,
  FaCheckCircle,
  FaTimesCircle,
  FaUserGraduate,
} from "react-icons/fa";
import Loading from "../Layouts/Loading";

const todayStr = () => {
  const d = new Date();
  const m = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return `${d.getFullYear()}-${m}-${day}`;
};

const AttendanceLayout = () => {
  const { user } = useContext(UserContext);
  return (
    <div className="animate-fadeIn">
      <header className="mb-8">
        <h2 className="text-3xl font-bold text-slate-900 dark:text-white font-spectral mb-2">Attendance Management</h2>
        <p className="text-slate-500 dark:text-slate-400">
          {user.userType === "staff" ? "Record and track student attendance." : "View your attendance records for all papers."}
        </p>
      </header>

      {user.userType === "staff" ? <AttendanceStaff /> : <AttendanceStudent />}
    </div>
  );
};

const AttendanceStudent = () => {
  const { user } = useContext(UserContext);
  const [summary, setSummary] = useState([]);
  const [overall, setOverall] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    (async () => {
      if (!user?._id) {
        setLoading(false);
        return;
      }
      try {
        const res = await axios.get(
          `/reports/student/${user._id}/performance.json?ai=0`
        );
        if (!active) return;
        const data = res.data || {};
        setSummary(Array.isArray(data.attendanceSummary) ? data.attendanceSummary : []);
        setOverall(
          typeof data.attendancePercent === "number" ? data.attendancePercent : null
        );
      } catch {
        // 404 / 400 => no data; show graceful empty state, never crash.
        if (active) {
          setSummary([]);
          setOverall(null);
        }
      } finally {
        if (active) setLoading(false);
      }
    })();
    return () => {
      active = false;
    };
  }, [user?._id]);

  if (loading) return <Loading />;

  return (
    <div className="space-y-6">
      {/* Overall attendance banner */}
      {overall !== null && (
        <div className="bg-white dark:bg-slate-900 p-6 rounded-3xl border border-slate-200 dark:border-slate-800 shadow-sm flex items-center justify-between transition-colors duration-300">
          <div>
            <p className="text-sm text-slate-500 dark:text-slate-400 mb-1">Overall Attendance</p>
            <div className="flex items-end gap-2">
              <span className="text-4xl font-black text-slate-900 dark:text-white">{Math.round(overall)}%</span>
              <span className={`text-sm font-bold mb-1 ${overall >= 75 ? 'text-green-500' : 'text-red-500'}`}>
                {overall >= 75 ? 'Low Risk' : 'Shortage'}
              </span>
            </div>
          </div>
          <div className={`p-4 rounded-2xl ${overall >= 75 ? 'bg-green-100 text-green-600' : 'bg-red-100 text-red-600'}`}>
            <FaCalendarAlt className="text-2xl" />
          </div>
        </div>
      )}

      {summary.length > 0 ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {summary.map((rec, i) => {
            const pct = Math.max(0, Math.min(100, Math.round(Number(rec.percent) || 0)));
            const ok = pct >= 75;
            return (
              <div key={rec.paper || i} className="bg-white dark:bg-slate-900 p-6 rounded-3xl border border-slate-200 dark:border-slate-800 shadow-sm relative overflow-hidden">
                <div className="flex justify-between items-start mb-6">
                  <div>
                    <h3 className="font-bold text-xl text-slate-900 dark:text-white mb-1 uppercase tracking-tight">{rec.paper || "—"}</h3>
                    <p className="text-sm text-slate-500 dark:text-slate-400">Overall Attendance</p>
                  </div>
                  <div className={`p-3 rounded-2xl ${ok ? 'bg-green-100 text-green-600' : 'bg-red-100 text-red-600'}`}>
                    <FaCalendarAlt className="text-xl" />
                  </div>
                </div>

                <div className="flex items-end gap-2 mb-4">
                  <span className="text-4xl font-black text-slate-900 dark:text-white">{pct}%</span>
                  <span className={`text-sm font-bold mb-1 ${ok ? 'text-green-500' : 'text-red-500'}`}>
                    {ok ? 'Low Risk' : 'Shortage'}
                  </span>
                </div>

                <div className="w-full h-3 bg-slate-100 dark:bg-slate-800 rounded-full mb-2">
                  <div
                    className={`h-full rounded-full transition-all duration-1000 ${ok ? 'bg-green-500 shadow-[0_0_10px_rgba(34,197,94,0.4)]' : 'bg-red-500'}`}
                    style={{ width: `${pct}%` }}
                  ></div>
                </div>
              </div>
            );
          })}
        </div>
      ) : (
        <div className="bg-white dark:bg-slate-900 p-12 rounded-3xl border-2 border-dashed border-slate-200 dark:border-slate-800 text-center">
          <div className="bg-slate-100 dark:bg-slate-800 w-20 h-20 rounded-full flex items-center justify-center mx-auto mb-6">
            <FaCalendarAlt className="text-3xl text-slate-400" />
          </div>
          <h3 className="text-xl font-bold text-slate-900 dark:text-white mb-2">No attendance records yet</h3>
          <p className="text-slate-500 dark:text-slate-400 max-w-sm mx-auto">
            Your per-paper attendance will appear here once your teachers start recording classes.
          </p>
        </div>
      )}
    </div>
  );
};

const AttendanceStaff = () => {
  const { user } = useContext(UserContext);
  const [papers, setPapers] = useState([]);
  const [papersLoading, setPapersLoading] = useState(true);
  const [selectedPaper, setSelectedPaper] = useState("");
  const [date, setDate] = useState(todayStr());
  const [hour, setHour] = useState(1);

  const [students, setStudents] = useState([]);
  const [existingId, setExistingId] = useState(null);
  const [fetching, setFetching] = useState(false);
  const [saving, setSaving] = useState(false);
  const [loaded, setLoaded] = useState(false); // a roster has been fetched

  // Load the staff member's papers for the dropdown.
  useEffect(() => {
    let active = true;
    (async () => {
      if (!user?._id) {
        setPapersLoading(false);
        return;
      }
      try {
        const res = await axios.get(`/paper/staff/${user._id}`);
        if (active) setPapers(Array.isArray(res.data) ? res.data : []);
      } catch {
        if (active) setPapers([]);
      } finally {
        if (active) setPapersLoading(false);
      }
    })();
    return () => {
      active = false;
    };
  }, [user?._id]);

  const handleFetchStudents = async () => {
    if (!selectedPaper) {
      toast.error("Please select a subject first");
      return;
    }
    setFetching(true);
    try {
      // 1) Enrolled students (may 400 when none).
      let roster = [];
      try {
        const res = await axios.get(`/paper/students/${selectedPaper}`);
        if (Array.isArray(res.data)) roster = res.data;
      } catch {
        toast.error("No students");
        roster = [];
      }

      // 2) Existing attendance record for this paper+date+hour (404 => none).
      let record = null;
      try {
        const res = await axios.get(
          `/attendance/${selectedPaper}/${date}/${hour}`
        );
        record = res.data && typeof res.data === "object" ? res.data : null;
      } catch {
        record = null;
      }

      // Build a lookup of present/absent from the existing record.
      const presentMap = {};
      if (record && Array.isArray(record.attendance)) {
        record.attendance.forEach((a) => {
          const sid = a?.student?._id || a?.student;
          if (sid) presentMap[sid] = !!a.present;
        });
      }
      setExistingId(record?._id || null);

      // Merge: one row per enrolled student. Default to present when no record.
      const rows = roster.map((s) => ({
        _id: s._id,
        name: s.name,
        present:
          Object.prototype.hasOwnProperty.call(presentMap, s._id)
            ? presentMap[s._id]
            : true,
      }));

      setStudents(rows);
      setLoaded(true);
    } finally {
      setFetching(false);
    }
  };

  const toggleAttendance = (id) => {
    setStudents((prev) =>
      prev.map((s) => (s._id === id ? { ...s, present: !s.present } : s))
    );
  };

  const handleSave = async () => {
    if (!selectedPaper || students.length === 0) return;
    const attendance = students.map((s) => ({
      student: s._id,
      present: !!s.present,
    }));
    setSaving(true);
    try {
      if (existingId) {
        const res = await axios.patch(
          `/attendance/${selectedPaper}/${date}/${hour}`,
          { id: existingId, paper: selectedPaper, date, hour, attendance }
        );
        setExistingId(res.data?._id || existingId);
        toast.success("Attendance updated");
      } else {
        const res = await axios.post(
          `/attendance/${selectedPaper}/${date}/${hour}`,
          { paper: selectedPaper, date, hour, attendance }
        );
        setExistingId(res.data?._id || null);
        toast.success("Attendance saved");
      }
    } catch (err) {
      toast.error(err.response?.data?.message || "Something went wrong");
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="bg-white dark:bg-slate-900 p-6 rounded-3xl border border-slate-200 dark:border-slate-800 flex flex-wrap gap-4 items-end shadow-sm transition-colors duration-300">
        <div className="flex-1 min-w-[200px]">
          <label className="block text-sm font-semibold mb-2 text-slate-600 dark:text-slate-400">Select Subject</label>
          <select
            value={selectedPaper}
            onChange={(e) => {
              setSelectedPaper(e.target.value);
              setLoaded(false);
              setStudents([]);
              setExistingId(null);
            }}
            disabled={papersLoading}
            className="w-full px-4 py-3 bg-slate-50 dark:bg-slate-800 border border-slate-100 dark:border-slate-700 rounded-xl focus:ring-2 focus:ring-violet-500 transition-all outline-none disabled:opacity-60"
          >
            <option value="">
              {papersLoading ? "Loading papers…" : "Choose a paper..."}
            </option>
            {papers.map((p) => (
              <option key={p._id} value={p._id}>
                {p.paper}
              </option>
            ))}
          </select>
        </div>
        <div className="flex-1 min-w-[160px]">
          <label className="block text-sm font-semibold mb-2 text-slate-600 dark:text-slate-400">Date</label>
          <input
            type="date"
            value={date}
            onChange={(e) => {
              setDate(e.target.value);
              setLoaded(false);
              setStudents([]);
              setExistingId(null);
            }}
            className="w-full px-4 py-3 bg-slate-50 dark:bg-slate-800 border border-slate-100 dark:border-slate-700 rounded-xl focus:ring-2 focus:ring-violet-500 transition-all outline-none"
          />
        </div>
        <div className="min-w-[110px]">
          <label className="block text-sm font-semibold mb-2 text-slate-600 dark:text-slate-400">Hour</label>
          <select
            value={hour}
            onChange={(e) => {
              setHour(Number(e.target.value));
              setLoaded(false);
              setStudents([]);
              setExistingId(null);
            }}
            className="w-full px-4 py-3 bg-slate-50 dark:bg-slate-800 border border-slate-100 dark:border-slate-700 rounded-xl focus:ring-2 focus:ring-violet-500 transition-all outline-none"
          >
            {[1, 2, 3, 4, 5, 6, 7, 8].map((h) => (
              <option key={h} value={h}>
                {h}
              </option>
            ))}
          </select>
        </div>
        <button
          onClick={handleFetchStudents}
          disabled={fetching || !selectedPaper}
          className="px-8 py-3 bg-violet-600 hover:bg-violet-700 disabled:opacity-60 disabled:hover:bg-violet-600 text-white font-bold rounded-xl shadow-lg shadow-violet-500/30 active:scale-95 transition-all"
        >
          {fetching ? "Loading…" : "Manage"}
        </button>
      </div>

      {loaded && students.length > 0 && (
        <div className="bg-white dark:bg-slate-900 rounded-3xl border border-slate-200 dark:border-slate-800 overflow-hidden shadow-sm transition-colors duration-300">
          <div className="overflow-x-auto">
            <table className="w-full text-left">
              <thead className="bg-slate-50 dark:bg-slate-800/50 border-b border-slate-100 dark:border-slate-700">
                <tr>
                  <th className="px-6 py-4 font-bold text-slate-700 dark:text-slate-300 uppercase tracking-wider text-xs">Student Name</th>
                  <th className="px-6 py-4 font-bold text-slate-700 dark:text-slate-300 uppercase tracking-wider text-xs">Status</th>
                  <th className="px-6 py-4 font-bold text-slate-700 dark:text-slate-300 uppercase tracking-wider text-xs text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                {students.map((s) => (
                  <tr key={s._id} className="hover:bg-slate-50 dark:hover:bg-slate-800/30 transition-colors">
                    <td className="px-6 py-5">
                      <div className="flex items-center gap-3">
                        <div className="w-10 h-10 rounded-full bg-slate-100 dark:bg-slate-800 flex items-center justify-center text-violet-600">
                          <FaUserGraduate />
                        </div>
                        <span className="font-semibold text-slate-900 dark:text-white">{s.name}</span>
                      </div>
                    </td>
                    <td className="px-6 py-5">
                      <span className={`px-3 py-1 rounded-full text-xs font-black uppercase tracking-widest ${s.present ? 'bg-green-100 text-green-600' : 'bg-red-100 text-red-600'}`}>
                        {s.present ? 'Present' : 'Absent'}
                      </span>
                    </td>
                    <td className="px-6 py-5 text-right">
                      <button
                        onClick={() => toggleAttendance(s._id)}
                        className={`p-2 rounded-lg transition-all ${s.present ? 'text-red-500 hover:bg-red-50' : 'text-green-500 hover:bg-green-50'}`}
                      >
                        {s.present ? <FaTimesCircle className="text-xl" /> : <FaCheckCircle className="text-xl" />}
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <div className="p-6 bg-slate-50 dark:bg-slate-800/50 flex justify-end border-t border-slate-100 dark:border-slate-700">
            <button
              onClick={handleSave}
              disabled={saving}
              className="px-10 py-3 bg-violet-600 hover:bg-violet-700 disabled:opacity-60 disabled:hover:bg-violet-600 text-white font-bold rounded-xl shadow-lg shadow-violet-500/30 active:scale-95 transition-all"
            >
              {saving ? "Saving…" : existingId ? "Update Attendance" : "Save Attendance"}
            </button>
          </div>
        </div>
      )}

      {loaded && students.length === 0 && (
        <div className="bg-white dark:bg-slate-900 p-12 rounded-3xl border-2 border-dashed border-slate-200 dark:border-slate-800 text-center">
          <div className="bg-slate-100 dark:bg-slate-800 w-20 h-20 rounded-full flex items-center justify-center mx-auto mb-6">
            <FaUserGraduate className="text-3xl text-slate-400" />
          </div>
          <h3 className="text-xl font-bold text-slate-900 dark:text-white mb-2">No students enrolled</h3>
          <p className="text-slate-500 dark:text-slate-400 max-w-sm mx-auto">
            There are no students enrolled in this paper yet, so there is nothing to record.
          </p>
        </div>
      )}
    </div>
  );
};

export default AttendanceLayout;
