import { useState, useContext, useEffect } from "react";
import UserContext from "../../Hooks/UserContext";
import axios from "../../config/api/axios";
import { toast } from "react-toastify";
import { FaSave, FaUserGraduate, FaTrophy } from "react-icons/fa";
import Loading from "../Layouts/Loading";

// Each component is graded out of 10.
const COMPONENTS = [
  { key: "test", label: "Test" },
  { key: "seminar", label: "Seminar" },
  { key: "assignment", label: "Assignment" },
  { key: "attendance", label: "Attendance" },
];
const MAX_PER_COMPONENT = 10;
const MAX_TOTAL = COMPONENTS.length * MAX_PER_COMPONENT; // 40

const InternalLayout = () => {
  const { user } = useContext(UserContext);
  return (
    <div className="animate-fadeIn">
      <header className="mb-8">
        <h2 className="text-3xl font-bold text-slate-900 dark:text-white font-spectral mb-2">Internal Assessments</h2>
        <p className="text-slate-500 dark:text-slate-400">
          {user.userType === "staff" ? "Record and publish internal marks." : "View your scores for all assessments."}
        </p>
      </header>

      {user.userType === "staff" ? <InternalStaff /> : <InternalStudent />}
    </div>
  );
};

const InternalStudent = () => {
  const { user } = useContext(UserContext);
  const [results, setResults] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let ignore = false;
    const fetchResults = async () => {
      try {
        const res = await axios.get(`/internal/student/${user._id}`);
        if (!ignore) setResults(Array.isArray(res.data) ? res.data : []);
      } catch (err) {
        // 404/400 -> no records yet, treat as empty (never crash).
        if (![400, 404].includes(err.response?.status)) {
          toast.error(err.response?.data?.message || "Something went wrong");
        }
        if (!ignore) setResults([]);
      } finally {
        if (!ignore) setLoading(false);
      }
    };
    fetchResults();
    return () => {
      ignore = true;
    };
  }, [user._id]);

  if (loading) return <Loading />;

  if (!results.length) {
    return (
      <div className="bg-white dark:bg-slate-900 p-12 rounded-3xl border border-slate-200 dark:border-slate-800 shadow-sm text-center">
        <div className="w-16 h-16 mx-auto bg-violet-100 dark:bg-violet-900/30 rounded-2xl flex items-center justify-center text-violet-600 mb-4">
          <FaTrophy className="text-3xl" />
        </div>
        <h3 className="font-bold text-slate-900 dark:text-white text-lg mb-1">No internal marks yet</h3>
        <p className="text-sm text-slate-500 dark:text-slate-400">Your internal assessment results will appear here once published.</p>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {results.map((res, idx) => {
        const marks = res.marks || {};
        const paperName = res.paper?.paper || "Untitled Paper";
        const total = Number(marks.total ?? 0);
        return (
          <div
            key={res._id || idx}
            className="bg-white dark:bg-slate-900 p-6 rounded-3xl border border-slate-200 dark:border-slate-800 shadow-sm transition-all hover:translate-x-2"
          >
            <div className="flex items-center justify-between gap-4 flex-wrap">
              <div className="flex items-center gap-4">
                <div className="w-14 h-14 bg-violet-100 dark:bg-violet-900/30 rounded-2xl flex items-center justify-center text-violet-600">
                  <FaTrophy className="text-2xl" />
                </div>
                <div>
                  <h3 className="font-bold text-slate-900 dark:text-white text-lg uppercase tracking-tight">{paperName}</h3>
                  <p className="text-sm text-slate-500 dark:text-slate-400">Internal Assessment</p>
                </div>
              </div>
              <div className="text-right">
                <span className="text-3xl font-black text-slate-900 dark:text-white">{total}</span>
                <span className="text-slate-400 font-bold ml-1">/ {MAX_TOTAL}</span>
                <div className="w-24 h-2 bg-slate-100 dark:bg-slate-800 rounded-full mt-2 ml-auto">
                  <div
                    className="h-full bg-violet-600 rounded-full"
                    style={{ width: `${Math.min(100, (total / MAX_TOTAL) * 100)}%` }}
                  ></div>
                </div>
              </div>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mt-5">
              {COMPONENTS.map((c) => (
                <div
                  key={c.key}
                  className="bg-slate-50 dark:bg-slate-800/50 rounded-2xl px-4 py-3 text-center border border-slate-100 dark:border-slate-700"
                >
                  <p className="text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider">{c.label}</p>
                  <p className="text-xl font-black text-slate-900 dark:text-white mt-1">
                    {Number(marks[c.key] ?? 0)}
                    <span className="text-sm text-slate-400 font-bold"> / {MAX_PER_COMPONENT}</span>
                  </p>
                </div>
              ))}
            </div>
          </div>
        );
      })}
    </div>
  );
};

const InternalStaff = () => {
  const { user } = useContext(UserContext);
  const [papers, setPapers] = useState([]);
  const [papersLoading, setPapersLoading] = useState(true);
  const [selectedPaper, setSelectedPaper] = useState("");

  const [rows, setRows] = useState([]); // [{ _id, name, test, seminar, assignment, attendance }]
  const [internalId, setInternalId] = useState(null); // existing internal record _id (if any)
  const [fetching, setFetching] = useState(false);
  const [publishing, setPublishing] = useState(false);
  const [hasFetched, setHasFetched] = useState(false);

  // Load the papers this staff member teaches.
  useEffect(() => {
    let ignore = false;
    const fetchPapers = async () => {
      try {
        const res = await axios.get(`/paper/staff/${user._id}`);
        if (!ignore) setPapers(Array.isArray(res.data) ? res.data : []);
      } catch (err) {
        if (![400, 404].includes(err.response?.status)) {
          toast.error(err.response?.data?.message || "Something went wrong");
        }
        if (!ignore) setPapers([]);
      } finally {
        if (!ignore) setPapersLoading(false);
      }
    };
    fetchPapers();
    return () => {
      ignore = true;
    };
  }, [user._id]);

  const toNum = (v) => {
    const n = Number(v);
    return Number.isFinite(n) ? n : 0;
  };

  const rowTotal = (row) =>
    COMPONENTS.reduce((sum, c) => sum + toNum(row[c.key]), 0);

  const handleFetch = async () => {
    if (!selectedPaper) {
      toast.error("Please choose a paper first");
      return;
    }
    setFetching(true);
    setHasFetched(false);
    try {
      // 1) Enrolled students for the paper -> [{ _id, name }]
      let students = [];
      try {
        const stuRes = await axios.get(`/paper/students/${selectedPaper}`);
        students = Array.isArray(stuRes.data) ? stuRes.data : [];
      } catch (err) {
        if ([400, 404].includes(err.response?.status)) {
          students = [];
        } else {
          throw err;
        }
      }

      // 2) Existing internal record for the paper (may 404).
      let record = null;
      try {
        const intRes = await axios.get(`/internal/${selectedPaper}`);
        record = intRes.data || null;
      } catch (err) {
        if (![400, 404].includes(err.response?.status)) throw err;
        record = null;
      }

      setInternalId(record?._id || null);
      const existingMarks = Array.isArray(record?.marks) ? record.marks : [];

      // Pre-fill each student's row from the record's marks (match by _id).
      const nextRows = students.map((s) => {
        const prev = existingMarks.find((m) => String(m._id) === String(s._id));
        return {
          _id: s._id,
          name: s.name,
          test: prev ? toNum(prev.test) : 0,
          seminar: prev ? toNum(prev.seminar) : 0,
          assignment: prev ? toNum(prev.assignment) : 0,
          attendance: prev ? toNum(prev.attendance) : 0,
        };
      });

      setRows(nextRows);
      setHasFetched(true);
      if (!nextRows.length) {
        toast.info("No students are enrolled in this paper yet");
      }
    } catch (err) {
      toast.error(err.response?.data?.message || "Something went wrong");
      setRows([]);
      setInternalId(null);
      setHasFetched(true);
    } finally {
      setFetching(false);
    }
  };

  const updateMark = (studentId, key, value) => {
    // Clamp to [0, MAX_PER_COMPONENT]; keep empty string editable as 0-ish.
    let n = value === "" ? "" : Math.max(0, Math.min(MAX_PER_COMPONENT, Number(value)));
    if (Number.isNaN(n)) n = 0;
    setRows((prev) =>
      prev.map((r) => (r._id === studentId ? { ...r, [key]: n } : r))
    );
  };

  const handlePublish = async () => {
    if (!selectedPaper || !rows.length) return;
    setPublishing(true);
    try {
      const marks = rows.map((r) => ({
        _id: r._id,
        name: r.name,
        test: toNum(r.test),
        seminar: toNum(r.seminar),
        assignment: toNum(r.assignment),
        attendance: toNum(r.attendance),
        total: rowTotal(r),
      }));

      if (internalId) {
        await axios.patch(`/internal/${selectedPaper}`, {
          id: internalId,
          paper: selectedPaper,
          marks,
        });
      } else {
        await axios.post(`/internal/${selectedPaper}`, {
          paper: selectedPaper,
          marks,
        });
      }
      toast.success("Marks published successfully");

      // Refetch so we pick up the new record _id and persisted values.
      await handleFetch();
    } catch (err) {
      toast.error(err.response?.data?.message || "Something went wrong");
    } finally {
      setPublishing(false);
    }
  };

  if (papersLoading) return <Loading />;

  return (
    <div className="space-y-6">
      <div className="bg-white dark:bg-slate-900 p-6 rounded-3xl border border-slate-200 dark:border-slate-800 flex flex-wrap gap-4 items-end shadow-sm">
        <div className="flex-1 min-w-[200px]">
          <label className="block text-sm font-semibold mb-2 text-slate-600 dark:text-slate-400">Paper</label>
          <select
            value={selectedPaper}
            onChange={(e) => setSelectedPaper(e.target.value)}
            className="w-full px-4 py-3 bg-slate-50 dark:bg-slate-800 border border-slate-100 dark:border-slate-700 rounded-xl outline-none focus:ring-2 focus:ring-violet-500"
          >
            <option value="">Choose a paper...</option>
            {papers.map((p) => (
              <option key={p._id} value={p._id}>
                {p.paper}
              </option>
            ))}
          </select>
          {!papers.length && (
            <p className="text-xs text-slate-400 mt-2">No papers assigned to you.</p>
          )}
        </div>
        <button
          onClick={handleFetch}
          disabled={fetching || !selectedPaper}
          className="px-8 py-3 bg-violet-600 hover:bg-violet-700 text-white font-bold rounded-xl shadow-lg shadow-violet-500/30 active:scale-95 transition-all disabled:opacity-50 disabled:cursor-not-allowed disabled:active:scale-100"
        >
          {fetching ? "Fetching..." : "Fetch List"}
        </button>
      </div>

      {hasFetched && !rows.length && !fetching && (
        <div className="bg-white dark:bg-slate-900 p-12 rounded-3xl border border-slate-200 dark:border-slate-800 shadow-sm text-center">
          <div className="w-16 h-16 mx-auto bg-violet-100 dark:bg-violet-900/30 rounded-2xl flex items-center justify-center text-violet-600 mb-4">
            <FaUserGraduate className="text-3xl" />
          </div>
          <h3 className="font-bold text-slate-900 dark:text-white text-lg mb-1">No students enrolled</h3>
          <p className="text-sm text-slate-500 dark:text-slate-400">There are no students enrolled in this paper yet.</p>
        </div>
      )}

      {rows.length > 0 && (
        <div className="bg-white dark:bg-slate-900 rounded-3xl border border-slate-200 dark:border-slate-800 overflow-hidden shadow-sm">
          <div className="overflow-x-auto">
            <table className="w-full text-left min-w-[720px]">
              <thead className="bg-slate-50 dark:bg-slate-800/50 border-b border-slate-100 dark:border-slate-700">
                <tr>
                  <th className="px-6 py-4 font-bold text-slate-700 dark:text-slate-300 text-xs uppercase tracking-wider">Student</th>
                  {COMPONENTS.map((c) => (
                    <th
                      key={c.key}
                      className="px-4 py-4 font-bold text-slate-700 dark:text-slate-300 text-xs uppercase tracking-wider text-center"
                    >
                      {c.label} <span className="text-slate-400 normal-case">/ {MAX_PER_COMPONENT}</span>
                    </th>
                  ))}
                  <th className="px-6 py-4 font-bold text-slate-700 dark:text-slate-300 text-xs uppercase tracking-wider text-center">
                    Total <span className="text-slate-400 normal-case">/ {MAX_TOTAL}</span>
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                {rows.map((row) => (
                  <tr key={row._id} className="hover:bg-slate-50 dark:hover:bg-slate-800/30 transition-colors">
                    <td className="px-6 py-5">
                      <div className="flex items-center gap-3">
                        <div className="w-10 h-10 rounded-full bg-slate-100 dark:bg-slate-800 flex items-center justify-center text-violet-600">
                          <FaUserGraduate />
                        </div>
                        <span className="font-semibold text-slate-900 dark:text-white">{row.name}</span>
                      </div>
                    </td>
                    {COMPONENTS.map((c) => (
                      <td key={c.key} className="px-4 py-5 text-center">
                        <input
                          type="number"
                          min="0"
                          max={MAX_PER_COMPONENT}
                          value={row[c.key]}
                          onChange={(e) => updateMark(row._id, c.key, e.target.value)}
                          className="w-20 px-3 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl outline-none focus:ring-2 focus:ring-violet-500 text-center font-bold"
                        />
                      </td>
                    ))}
                    <td className="px-6 py-5 text-center">
                      <span className="inline-block min-w-[3rem] text-lg font-black text-violet-600 dark:text-violet-400">
                        {rowTotal(row)}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <div className="p-6 bg-slate-50 dark:bg-slate-800/50 border-t border-slate-100 dark:border-slate-700 flex justify-end">
            <button
              onClick={handlePublish}
              disabled={publishing}
              className="flex items-center gap-2 px-10 py-3 bg-violet-600 hover:bg-violet-700 text-white font-bold rounded-xl shadow-lg shadow-violet-500/30 active:scale-95 transition-all disabled:opacity-50 disabled:cursor-not-allowed disabled:active:scale-100"
            >
              <FaSave />
              {publishing ? "Publishing..." : internalId ? "Update Marks" : "Publish Marks"}
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

export default InternalLayout;
