import { useState, useEffect } from "react";
import { useParams } from "react-router-dom";
import { FaUserGraduate, FaEnvelope, FaChevronRight } from "react-icons/fa";
import Loading from "../Layouts/Loading";

const StudentsList = () => {
  const { paper } = useParams();
  const [students, setStudents] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // Mocking student list for a paper
    setTimeout(() => {
      setStudents([
        { id: 1, name: "Alice Johnson", username: "alice_j", email: "alice@example.com" },
        { id: 2, name: "Bob Smith", username: "bob_s", email: "bob@example.com" },
        { id: 3, name: "Charlie Brown", username: "charlie_b", email: "charlie@example.com" },
        { id: 4, name: "Diana Prince", username: "diana_p", email: "diana@example.com" },
        { id: 5, name: "Edward Norton", username: "ed_n", email: "ed@example.com" },
      ]);
      setLoading(false);
    }, 800);
  }, [paper]);

  if (loading) return <Loading />;

  return (
    <div className="max-w-5xl mx-auto animate-fadeIn">
      <header className="mb-8">
        <h2 className="text-3xl font-bold text-slate-900 dark:text-white font-spectral mb-2">Student Roster</h2>
        <p className="text-slate-500 dark:text-slate-400">Students enrolled in <span className="text-violet-600 font-bold uppercase">{paper}</span></p>
      </header>

      <div className="bg-white dark:bg-slate-900 rounded-3xl border border-slate-200 dark:border-slate-800 shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left">
            <thead className="bg-slate-50 dark:bg-slate-800/50 border-b border-slate-100 dark:border-slate-700">
              <tr>
                <th className="px-8 py-5 font-bold text-slate-700 dark:text-slate-300 text-xs uppercase tracking-widest">Student</th>
                <th className="px-8 py-5 font-bold text-slate-700 dark:text-slate-300 text-xs uppercase tracking-widest">Username</th>
                <th className="px-8 py-5 font-bold text-slate-700 dark:text-slate-300 text-xs uppercase tracking-widest">Contact</th>
                <th className="px-8 py-5"></th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
              {students.map((s) => (
                <tr key={s.id} className="group hover:bg-slate-50 dark:hover:bg-slate-800/30 transition-colors">
                  <td className="px-8 py-6">
                    <div className="flex items-center gap-4">
                      <div className="w-12 h-12 rounded-2xl bg-violet-100 dark:bg-violet-900/30 flex items-center justify-center text-violet-600 group-hover:scale-110 transition-transform">
                        <FaUserGraduate className="text-xl" />
                      </div>
                      <span className="font-bold text-slate-900 dark:text-white text-lg">{s.name}</span>
                    </div>
                  </td>
                  <td className="px-8 py-6">
                    <span className="font-medium text-slate-500 dark:text-slate-400">@{s.username}</span>
                  </td>
                  <td className="px-8 py-6">
                    <div className="flex items-center gap-2 text-slate-600 dark:text-slate-400">
                      <FaEnvelope className="text-violet-400" />
                      <span className="text-sm">{s.email}</span>
                    </div>
                  </td>
                  <td className="px-8 py-6 text-right">
                    <button className="p-2 text-slate-300 group-hover:text-violet-500 transition-colors">
                      <FaChevronRight />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <div className="p-6 bg-slate-50 dark:bg-slate-800/50 border-t border-slate-100 dark:border-slate-700 flex justify-between items-center">
           <p className="text-sm font-bold text-slate-500">{students.length} Total Enrolled</p>
           <button className="text-sm font-black text-violet-600 hover:text-violet-700 uppercase tracking-widest">Export List</button>
        </div>
      </div>
    </div>
  );
};

export default StudentsList;
