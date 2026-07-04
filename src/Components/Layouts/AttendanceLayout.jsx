import { useState, useContext, useEffect } from "react";
import UserContext from "../../Hooks/UserContext";
import axios from "../../config/api/axios";
import { FaCalendarAlt, FaCheckCircle, FaTimesCircle, FaUserGraduate, FaFilter } from "react-icons/fa";
import Loading from "../Layouts/Loading";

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
  const [records, setRecords] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // Mock data for student
    setTimeout(() => {
      setRecords([
        { id: 1, paper: "Operating Systems", attended: 24, total: 30, percentage: 80 },
        { id: 2, paper: "Web Development", attended: 28, total: 30, percentage: 93 },
        { id: 3, paper: "Database Management", attended: 15, total: 30, percentage: 50 },
      ]);
      setLoading(false);
    }, 800);
  }, []);

  if (loading) return <Loading />;

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
      {records.map((rec) => (
        <div key={rec.id} className="bg-white dark:bg-slate-900 p-6 rounded-3xl border border-slate-200 dark:border-slate-800 shadow-sm relative overflow-hidden">
          <div className="flex justify-between items-start mb-6">
            <div>
              <h3 className="font-bold text-xl text-slate-900 dark:text-white mb-1 uppercase tracking-tight">{rec.paper}</h3>
              <p className="text-sm text-slate-500 dark:text-slate-400">Overall Attendance</p>
            </div>
            <div className={`p-3 rounded-2xl ${rec.percentage >= 75 ? 'bg-green-100 text-green-600' : 'bg-red-100 text-red-600'}`}>
              <FaCalendarAlt className="text-xl" />
            </div>
          </div>

          <div className="flex items-end gap-2 mb-4">
            <span className="text-4xl font-black text-slate-900 dark:text-white">{rec.percentage}%</span>
            <span className={`text-sm font-bold mb-1 ${rec.percentage >= 75 ? 'text-green-500' : 'text-red-500'}`}>
              {rec.percentage >= 75 ? 'Low Risk' : 'Shortage'}
            </span>
          </div>

          <div className="w-full h-3 bg-slate-100 dark:bg-slate-800 rounded-full mb-6">
            <div 
              className={`h-full rounded-full transition-all duration-1000 ${rec.percentage >= 75 ? 'bg-green-500 shadow-[0_0_10px_rgba(34,197,94,0.4)]' : 'bg-red-500'}`}
              style={{ width: `${rec.percentage}%` }}
            ></div>
          </div>

          <div className="flex justify-between text-sm font-medium text-slate-600 dark:text-slate-400">
            <span>{rec.attended} Attended</span>
            <span>{rec.total} Total</span>
          </div>
        </div>
      ))}
    </div>
  );
};

const AttendanceStaff = () => {
  const [selectedPaper, setSelectedPaper] = useState("");
  const [students, setStudents] = useState([]);
  const [date, setDate] = useState(new Date().toISOString().split('T')[0]);

  const handleFetchStudents = () => {
    // Mocking fetching students for a paper
    setStudents([
      { id: 1, name: "Alice Johnson", present: true },
      { id: 2, name: "Bob Smith", present: true },
      { id: 3, name: "Charlie Brown", present: false },
      { id: 4, name: "Diana Prince", present: true },
    ]);
  };

  const toggleAttendance = (id) => {
    setStudents(prev => prev.map(s => s.id === id ? { ...s, present: !s.present } : s));
  };

  return (
    <div className="space-y-6">
      <div className="bg-white dark:bg-slate-900 p-6 rounded-3xl border border-slate-200 dark:border-slate-800 flex flex-wrap gap-4 items-end shadow-sm transition-colors duration-300">
        <div className="flex-1 min-w-[200px]">
          <label className="block text-sm font-semibold mb-2 text-slate-600 dark:text-slate-400">Select Subject</label>
          <select 
            value={selectedPaper}
            onChange={(e) => setSelectedPaper(e.target.value)}
            className="w-full px-4 py-3 bg-slate-50 dark:bg-slate-800 border border-slate-100 dark:border-slate-700 rounded-xl focus:ring-2 focus:ring-violet-500 transition-all outline-none"
          >
            <option value="">Choose a paper...</option>
            <option value="os">Operating Systems</option>
            <option value="db">Database Management</option>
          </select>
        </div>
        <div className="flex-1 min-w-[200px]">
          <label className="block text-sm font-semibold mb-2 text-slate-600 dark:text-slate-400">Date</label>
          <input 
            type="date"
            value={date}
            onChange={(e) => setDate(e.target.value)}
            className="w-full px-4 py-3 bg-slate-50 dark:bg-slate-800 border border-slate-100 dark:border-slate-700 rounded-xl focus:ring-2 focus:ring-violet-500 transition-all outline-none"
          />
        </div>
        <button 
          onClick={handleFetchStudents}
          className="px-8 py-3 bg-violet-600 hover:bg-violet-700 text-white font-bold rounded-xl shadow-lg shadow-violet-500/30 active:scale-95 transition-all"
        >
          Manage
        </button>
      </div>

      {students.length > 0 && (
        <div className="bg-white dark:bg-slate-900 rounded-3xl border border-slate-200 dark:border-slate-800 overflow-hidden shadow-sm transition-colors duration-300">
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
                    <span className={`px-3 py-1 rounded-full text-xs font-black uppercase tracking-widest ${s.present ? 'bg-green-100 text-green-600' : 'bg-red-100 text-red-600'}`}>
                      {s.present ? 'Present' : 'Absent'}
                    </span>
                  </td>
                  <td className="px-6 py-5 text-right">
                    <button 
                      onClick={() => toggleAttendance(s.id)}
                      className={`p-2 rounded-lg transition-all ${s.present ? 'text-red-500 hover:bg-red-50' : 'text-green-500 hover:bg-green-50'}`}
                    >
                      {s.present ? <FaTimesCircle className="text-xl" /> : <FaCheckCircle className="text-xl" />}
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          <div className="p-6 bg-slate-50 dark:bg-slate-800/50 flex justify-end border-t border-slate-100 dark:border-slate-700">
            <button className="px-10 py-3 bg-violet-600 hover:bg-violet-700 text-white font-bold rounded-xl shadow-lg shadow-violet-500/30 active:scale-95 transition-all">
              Save Attendance
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

export default AttendanceLayout;
