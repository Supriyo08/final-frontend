import { useState } from "react";
import {
  FaUserTie,
  FaLock,
  FaBuilding,
  FaIdCard,
  FaEnvelope,
  FaPaperPlane,
  FaUserShield,
} from "react-icons/fa";
import { PiSpinnerGapBold } from "react-icons/pi";
import { toast } from "react-toastify";
import { useNavigate } from "react-router-dom";
import axios from "../../config/api/axios";
import { DEPARTMENTS } from "../../config/departments";

const StaffForm = () => {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    username: "",
    password: "",
    department: "Computer Science",
    desiredRole: "teacher",
  });

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      // Backend requires: name, email, department, username, password.
      // Staff register as PENDING (role empty) and an HOD approves + assigns
      // the actual role afterwards.
      const { desiredRole, ...payload } = formData;
      await axios.post("/staff", { ...payload, role: "" });
      toast.info("Registration request sent! Please wait for HOD approval.");
      navigate("/");
    } catch (err) {
      toast.error(
        err.response?.data?.message || "Registration failed. Try again."
      );
    } finally {
      setLoading(false);
    }
  };

  const inputCls =
    "w-full pl-12 pr-4 py-3 bg-slate-50 dark:bg-slate-800 border border-slate-100 dark:border-slate-700 rounded-xl focus:ring-2 focus:ring-violet-500 outline-none transition-all";

  return (
    <form onSubmit={handleSubmit} className="space-y-5 animate-fadeIn">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
        <div>
          <label className="block text-sm font-bold text-slate-700 dark:text-slate-300 mb-2">
            Full Name
          </label>
          <div className="relative">
            <FaIdCard className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              required
              value={formData.name}
              onChange={(e) => setFormData({ ...formData, name: e.target.value })}
              className={inputCls}
              placeholder="Dr. Sarah Connor"
            />
          </div>
        </div>
        <div>
          <label className="block text-sm font-bold text-slate-700 dark:text-slate-300 mb-2">
            Email
          </label>
          <div className="relative">
            <FaEnvelope className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" />
            <input
              type="email"
              required
              value={formData.email}
              onChange={(e) =>
                setFormData({ ...formData, email: e.target.value })
              }
              className={inputCls}
              placeholder="sarah@college.edu"
            />
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
        <div>
          <label className="block text-sm font-bold text-slate-700 dark:text-slate-300 mb-2">
            Username
          </label>
          <div className="relative">
            <FaUserTie className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              required
              value={formData.username}
              onChange={(e) =>
                setFormData({ ...formData, username: e.target.value })
              }
              className={inputCls}
              placeholder="sarah_c"
            />
          </div>
        </div>
        <div>
          <label className="block text-sm font-bold text-slate-700 dark:text-slate-300 mb-2">
            Department
          </label>
          <div className="relative">
            <FaBuilding className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" />
            <select
              value={formData.department}
              onChange={(e) =>
                setFormData({ ...formData, department: e.target.value })
              }
              className={`${inputCls} appearance-none`}
            >
              {DEPARTMENTS.map((d) => (
                <option key={d}>{d}</option>
              ))}
            </select>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
        <div>
          <label className="block text-sm font-bold text-slate-700 dark:text-slate-300 mb-2">
            Requested Position
          </label>
          <div className="relative">
            <FaUserShield className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" />
            <select
              value={formData.desiredRole}
              onChange={(e) =>
                setFormData({ ...formData, desiredRole: e.target.value })
              }
              className={`${inputCls} appearance-none`}
            >
              <option value="teacher">Teacher</option>
              <option value="hod">HOD</option>
            </select>
          </div>
          <p className="text-xs text-slate-400 mt-1">
            Final role is assigned by an HOD on approval.
          </p>
        </div>
        <div>
          <label className="block text-sm font-bold text-slate-700 dark:text-slate-300 mb-2">
            Password
          </label>
          <div className="relative">
            <FaLock className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" />
            <input
              type="password"
              required
              value={formData.password}
              onChange={(e) =>
                setFormData({ ...formData, password: e.target.value })
              }
              className={inputCls}
              placeholder="••••••••"
            />
          </div>
        </div>
      </div>

      <button
        type="submit"
        disabled={loading}
        className="w-full flex items-center justify-center gap-2 py-4 bg-violet-600 hover:bg-violet-700 text-white font-black rounded-2xl shadow-lg shadow-violet-500/30 transition-all active:scale-[0.98] mt-4 disabled:opacity-70"
      >
        {loading ? <PiSpinnerGapBold className="animate-spin" /> : <FaPaperPlane />}
        {loading ? "Submitting..." : "Request Staff Access"}
      </button>
    </form>
  );
};

export default StaffForm;
