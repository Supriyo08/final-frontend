import { useState, useContext, useEffect } from "react";
import UserContext from "../../Hooks/UserContext";
import axios from "../../config/api/axios";
import { FaChartBar, FaEdit, FaSave, FaUserGraduate, FaTrophy } from "react-icons/fa";
import Loading from "../Layouts/Loading";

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
  const [results, setResults] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // Mock data for student
    setTimeout(() => {
      setResults([
        { id: 1, paper: "Operating Systems", mark: 45, max: 50, exam: "Internal 1" },
        { id: 2, paper: "Web Development", mark: 48, max: 50, exam: "Internal 1" },
        { id: 3, paper: "Data Structures", mark: 32, max: 50, exam: "Internal 1" },
      ]);
      setLoading(false);
    }, 800);
  }, []);

  if (loading) return <Loading />;

  return (
    <div className="space-y-4">
      {results.map((res) => (
        <div key={res.id} className="bg-white dark:bg-slate-900 p-6 rounded-3xl border border-slate-200 dark:border-slate-800 shadow-sm flex items-center justify-between transition-all hover:translate-x-2">
          <div className="flex items-center gap-4">
            <div className="w-14 h-14 bg-violet-100 dark:bg-violet-900/30 rounded-2xl flex items-center justify-center text-violet-600">
              <FaTrophy className="text-2xl" />
            </div>
            <div>
              <h3 className="font-bold text-slate-900 dark:text-white text-lg uppercase tracking-tight">{res.paper}</h3>
              <p className="text-sm text-slate-500 dark:text-slate-400">{res.exam}</p>
            </div>
          </div>
          <div className="text-right">
            <span className="text-3xl font-black text-slate-900 dark:text-white">{res.mark}</span>
            <span className="text-slate-400 font-bold ml-1">/ {res.max}</span>
            <div className="w-24 h-2 bg-slate-100 dark:bg-slate-800 rounded-full mt-2">
               <div className="h-full bg-violet-600 rounded-full" style={{ width: `${(res.mark/res.max)*100}%` }}></div>
            </div>
          </div>
        </div>
      ))}
    </div>
  );
};

const InternalStaff = () => {
  const [selectedPaper, setSelectedPaper] = useState("");
  const [selectedExam, setSelectedExam] = useState("Internal 1");
  const [students, setStudents] = useState([]);

  const handleFetch = () => {
    setStudents([
      { id: 1, name: "Alice Johnson", mark: 45 },
      { id: 2, name: "Bob Smith", mark: 38 },
      { id: 3, name: "Charlie Brown", mark: 22 },
      { id: 4, name: "Diana Prince", mark: 49 },
    ]);
  };

  const updateMark = (id, mark) => {
    setStudents(prev => prev.map(s => s.id === id ? { ...s, mark: mark } : s));
  };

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
            <option value="os">Operating Systems</option>
          </select>
        </div>
        <div className="flex-1 min-w-[200px]">
          <label className="block text-sm font-semibold mb-2 text-slate-600 dark:text-slate-400">Exam Type</label>
          <select 
            value={selectedExam}
            onChange={(e) => setSelectedExam(e.target.value)}
            className="w-full px-4 py-3 bg-slate-50 dark:bg-slate-800 border border-slate-100 dark:border-slate-700 rounded-xl outline-none focus:ring-2 focus:ring-violet-500"
          >
            <option value="Internal 1">Internal 1</option>
            <option value="Internal 2">Internal 2</option>
            <option value="Model Exam">Model Exam</option>
          </select>
        </div>
        <button onClick={handleFetch} className="px-8 py-3 bg-violet-600 hover:bg-violet-700 text-white font-bold rounded-xl shadow-lg shadow-violet-500/30 active:scale-95 transition-all">
          Fetch List
        </button>
      </div>

      {students.length > 0 && (
        <div className="bg-white dark:bg-slate-900 rounded-3xl border border-slate-200 dark:border-slate-800 overflow-hidden shadow-sm">
          <table className="w-full text-left">
            <thead className="bg-slate-50 dark:bg-slate-800/50 border-b border-slate-100 dark:border-slate-700">
              <tr>
                <th className="px-6 py-4 font-bold text-slate-700 dark:text-slate-300 text-xs uppercase tracking-wider">Student</th>
                <th className="px-6 py-4 font-bold text-slate-700 dark:text-slate-300 text-xs uppercase tracking-wider">Marks (Out of 50)</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
              {students.map((s) => (
                <tr key={s.id} className="hover:bg-slate-50 dark:hover:bg-slate-800/30 transition-colors">
                  <td className="px-6 py-5">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 rounded-full bg-slate-100 dark:bg-slate-800 flex items-center justify-center text-violet-600">
                        <FaUserGraduate />
                      </div>
                      <span className="font-semibold text-slate-900 dark:text-white">{s.name}</span>
                    </div>
                  </td>
                  <td className="px-6 py-5">
                    <input 
                      type="number"
                      value={s.mark}
                      max="50"
                      onChange={(e) => updateMark(s.id, e.target.value)}
                      className="w-24 px-4 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl outline-none focus:ring-2 focus:ring-violet-500 text-center font-bold"
                    />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          <div className="p-6 bg-slate-50 dark:bg-slate-800/50 border-t border-slate-100 dark:border-slate-700 flex justify-end">
            <button className="flex items-center gap-2 px-10 py-3 bg-violet-600 hover:bg-violet-700 text-white font-bold rounded-xl shadow-lg shadow-violet-500/30 active:scale-95 transition-all">
              <FaSave />
              Publish Marks
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

export default InternalLayout;
