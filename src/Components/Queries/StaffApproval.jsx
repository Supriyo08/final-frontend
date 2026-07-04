import { useState, useEffect } from "react";
import axios from "../../config/api/axios";
import { FaUserCheck, FaUserTimes, FaUserShield, FaClock } from "react-icons/fa";
import { toast } from "react-toastify";
import Loading from "../Layouts/Loading";

const StaffApproval = () => {
  const [staff, setStaff] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchPendingStaff = async () => {
      try {
        const response = await axios.get("/staff/pending");
        setStaff(response.data);
      } catch (err) {
        console.error("Using mock pending staff");
        setStaff([
          { _id: "1", name: "Dr. Alan Turing", username: "alan_t", department: "Computer Science" },
          { _id: "2", name: "Ada Lovelace", username: "ada_l", department: "Information Technology" },
          { _id: "3", name: "Grace Hopper", username: "grace_h", department: "Computer Science" },
        ]);
      } finally {
        setLoading(false);
      }
    };
    fetchPendingStaff();
  }, []);

  const handleAction = (id, action) => {
    // Mocking the approval/rejection logic
    setStaff(prev => prev.filter(s => s._id !== id));
    toast.success(`Staff member ${action === 'approve' ? 'approved' : 'rejected'} successfully!`);
  };

  if (loading) return <Loading />;

  return (
    <div className="max-w-5xl mx-auto animate-fadeIn">
      <header className="mb-8">
        <h2 className="text-3xl font-bold text-slate-900 dark:text-white font-spectral mb-2">Staff Approvals</h2>
        <p className="text-slate-500 dark:text-slate-400">Review and authorize new faculty registrations.</p>
      </header>

      {staff.length > 0 ? (
        <div className="space-y-4">
          {staff.map((s) => (
            <div 
              key={s._id}
              className="flex flex-col md:flex-row md:items-center justify-between p-6 bg-white dark:bg-slate-900 rounded-3xl border border-slate-200 dark:border-slate-800 shadow-sm hover:shadow-md transition-all"
            >
              <div className="flex items-center gap-4 mb-4 md:mb-0">
                <div className="w-16 h-16 bg-slate-100 dark:bg-slate-800 rounded-2xl flex items-center justify-center text-slate-400 text-3xl">
                  <FaUserShield />
                </div>
                <div>
                  <h3 className="text-xl font-bold text-slate-900 dark:text-white">{s.name}</h3>
                  <div className="flex items-center gap-4 text-sm text-slate-500 dark:text-slate-400 mt-1">
                    <span className="flex items-center gap-1 font-medium"><FaClock className="text-violet-500" /> @{s.username}</span>
                    <span className="px-2 py-0.5 bg-slate-100 dark:bg-slate-800 rounded text-xs font-bold uppercase tracking-wider">{s.department}</span>
                  </div>
                </div>
              </div>
              
              <div className="flex gap-3">
                <button 
                  onClick={() => handleAction(s._id, 'reject')}
                  className="flex-1 md:flex-none flex items-center justify-center gap-2 px-6 py-3 bg-red-50 text-red-600 hover:bg-red-600 hover:text-white font-bold rounded-2xl transition-all"
                >
                  <FaUserTimes />
                  Reject
                </button>
                <button 
                  onClick={() => handleAction(s._id, 'approve')}
                  className="flex-1 md:flex-none flex items-center justify-center gap-2 px-6 py-3 bg-violet-600 hover:bg-violet-700 text-white font-bold rounded-2xl shadow-lg shadow-violet-500/30 transition-all active:scale-95"
                >
                  <FaUserCheck />
                  Approve
                </button>
              </div>
            </div>
          ))}
        </div>
      ) : (
        <div className="bg-white dark:bg-slate-900 p-16 rounded-3xl border-2 border-dashed border-slate-200 dark:border-slate-800 text-center">
          <div className="w-20 h-20 bg-green-100 dark:bg-green-900/30 rounded-full flex items-center justify-center mx-auto mb-6 text-green-600">
            <FaUserCheck className="text-3xl" />
          </div>
          <h3 className="text-2xl font-bold text-slate-900 dark:text-white mb-2">All Caught Up!</h3>
          <p className="text-slate-500 dark:text-slate-400">There are no pending staff registrations at the moment.</p>
        </div>
      )}
    </div>
  );
};

export default StaffApproval;
