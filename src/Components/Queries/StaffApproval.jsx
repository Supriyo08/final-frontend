import { useState, useEffect, useContext } from "react";
import axios from "../../config/api/axios";
import UserContext from "../../Hooks/UserContext";
import { FaUserCheck, FaUserTimes, FaUserShield, FaClock } from "react-icons/fa";
import { toast } from "react-toastify";
import Loading from "../Layouts/Loading";

const StaffApproval = () => {
  const { user } = useContext(UserContext);
  const department = user?.department;
  const [staff, setStaff] = useState([]);
  const [loading, setLoading] = useState(true);
  const [roles, setRoles] = useState({});
  const [busyId, setBusyId] = useState(null);

  const fetchPendingStaff = async () => {
    if (!department) {
      setStaff([]);
      setLoading(false);
      return;
    }
    try {
      const response = await axios.get(`/staff/approve/${department}`);
      setStaff(Array.isArray(response.data) ? response.data : []);
    } catch (err) {
      // Treat missing/empty list responses as an empty state, not a crash.
      if (err.response?.status === 404 || err.response?.status === 400) {
        setStaff([]);
      } else {
        toast.error(err.response?.data?.message || "Something went wrong");
        setStaff([]);
      }
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    let active = true;
    const load = async () => {
      if (!department) {
        setStaff([]);
        setLoading(false);
        return;
      }
      try {
        const response = await axios.get(`/staff/approve/${department}`);
        if (active) setStaff(Array.isArray(response.data) ? response.data : []);
      } catch (err) {
        if (!active) return;
        if (err.response?.status !== 404 && err.response?.status !== 400) {
          toast.error(err.response?.data?.message || "Something went wrong");
        }
        setStaff([]);
      } finally {
        if (active) setLoading(false);
      }
    };
    load();
    return () => {
      active = false;
    };
  }, [department]);

  const handleRoleChange = (id, value) => {
    setRoles((prev) => ({ ...prev, [id]: value }));
  };

  const handleApprove = async (id) => {
    const role = roles[id] || "teacher";
    setBusyId(id);
    try {
      await axios.patch(`/staff/${id}`, { id, role });
      toast.success("Staff member approved successfully!");
      await fetchPendingStaff();
    } catch (err) {
      toast.error(err.response?.data?.message || "Something went wrong");
    } finally {
      setBusyId(null);
    }
  };

  const handleReject = async (id) => {
    setBusyId(id);
    try {
      await axios.delete(`/staff/${id}`);
      toast.success("Staff registration rejected.");
      await fetchPendingStaff();
    } catch (err) {
      toast.error(err.response?.data?.message || "Something went wrong");
    } finally {
      setBusyId(null);
    }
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
                  <div className="flex flex-wrap items-center gap-4 text-sm text-slate-500 dark:text-slate-400 mt-1">
                    <span className="flex items-center gap-1 font-medium"><FaClock className="text-violet-500" /> @{s.username}</span>
                    {s.email && <span className="text-slate-500 dark:text-slate-400">{s.email}</span>}
                    <span className="px-2 py-0.5 bg-slate-100 dark:bg-slate-800 rounded text-xs font-bold uppercase tracking-wider">{s.department}</span>
                  </div>
                </div>
              </div>

              <div className="flex flex-col sm:flex-row gap-3">
                <select
                  value={roles[s._id] || "teacher"}
                  onChange={(e) => handleRoleChange(s._id, e.target.value)}
                  disabled={busyId === s._id}
                  className="px-4 py-3 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-white font-semibold rounded-2xl focus:outline-none focus:ring-2 focus:ring-violet-500 disabled:opacity-60"
                >
                  <option value="teacher">Teacher</option>
                  <option value="HOD">HOD</option>
                </select>

                <button
                  onClick={() => handleReject(s._id)}
                  disabled={busyId === s._id}
                  className="flex-1 md:flex-none flex items-center justify-center gap-2 px-6 py-3 bg-red-50 text-red-600 hover:bg-red-600 hover:text-white font-bold rounded-2xl transition-all disabled:opacity-60 disabled:pointer-events-none"
                >
                  <FaUserTimes />
                  Reject
                </button>
                <button
                  onClick={() => handleApprove(s._id)}
                  disabled={busyId === s._id}
                  className="flex-1 md:flex-none flex items-center justify-center gap-2 px-6 py-3 bg-violet-600 hover:bg-violet-700 text-white font-bold rounded-2xl shadow-lg shadow-violet-500/30 transition-all active:scale-95 disabled:opacity-60 disabled:pointer-events-none disabled:active:scale-100"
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
          <h3 className="text-2xl font-bold text-slate-900 dark:text-white mb-2">No pending registrations</h3>
          <p className="text-slate-500 dark:text-slate-400">There are no pending staff registrations at the moment.</p>
        </div>
      )}
    </div>
  );
};

export default StaffApproval;
