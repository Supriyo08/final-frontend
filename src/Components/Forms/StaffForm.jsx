import { useState } from "react";
import { FaUserTie, FaLock, FaBuilding, FaIdCard, FaPaperPlane, FaUserShield } from "react-icons/fa";
import { toast } from "react-toastify";
import { useNavigate } from "react-router-dom";

const StaffForm = () => {
  const navigate = useNavigate();
  const [formData, setFormData] = useState({
    name: "",
    username: "",
    password: "",
    department: "Computer Science",
    role: "teacher"
  });

  const handleSubmit = (e) => {
    e.preventDefault();
    toast.info("Registration request sent! Please wait for HOD approval.");
    navigate("/");
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-5 animate-fadeIn">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
        <div>
          <label className="block text-sm font-bold text-slate-700 dark:text-slate-300 mb-2">Full Name</label>
          <div className="relative">
            <FaIdCard className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" />
            <input 
              type="text" required
              value={formData.name}
              onChange={(e) => setFormData({...formData, name: e.target.value})}
              className="w-full pl-12 pr-4 py-3 bg-slate-50 dark:bg-slate-800 border border-slate-100 dark:border-slate-700 rounded-xl focus:ring-2 focus:ring-violet-500 outline-none transition-all"
              placeholder="Dr. Sarah Connor"
            />
          </div>
        </div>
        <div>
          <label className="block text-sm font-bold text-slate-700 dark:text-slate-300 mb-2">Username</label>
          <div className="relative">
            <FaUserTie className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" />
            <input 
              type="text" required
              value={formData.username}
              onChange={(e) => setFormData({...formData, username: e.target.value})}
              className="w-full pl-12 pr-4 py-3 bg-slate-50 dark:bg-slate-800 border border-slate-100 dark:border-slate-700 rounded-xl focus:ring-2 focus:ring-violet-500 outline-none transition-all"
              placeholder="sarah_c"
            />
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
        <div>
          <label className="block text-sm font-bold text-slate-700 dark:text-slate-300 mb-2">Department</label>
          <div className="relative">
            <FaBuilding className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" />
            <select 
              value={formData.department}
              onChange={(e) => setFormData({...formData, department: e.target.value})}
              className="w-full pl-12 pr-4 py-3 bg-slate-50 dark:bg-slate-800 border border-slate-100 dark:border-slate-700 rounded-xl focus:ring-2 focus:ring-violet-500 outline-none transition-all appearance-none"
            >
              <option>Computer Science</option>
              <option>Information Technology</option>
              <option>Mathematics</option>
            </select>
          </div>
        </div>
        <div>
          <label className="block text-sm font-bold text-slate-700 dark:text-slate-300 mb-2">Position</label>
          <div className="relative">
            <FaUserShield className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" />
            <select 
              value={formData.role}
              onChange={(e) => setFormData({...formData, role: e.target.value})}
              className="w-full pl-12 pr-4 py-3 bg-slate-50 dark:bg-slate-800 border border-slate-100 dark:border-slate-700 rounded-xl focus:ring-2 focus:ring-violet-500 outline-none transition-all appearance-none"
            >
              <option value="teacher">Teacher</option>
              <option value="hod">HOD</option>
            </select>
          </div>
        </div>
      </div>

      <div>
        <label className="block text-sm font-bold text-slate-700 dark:text-slate-300 mb-2">Password</label>
        <div className="relative">
          <FaLock className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" />
          <input 
            type="password" required
            value={formData.password}
            onChange={(e) => setFormData({...formData, password: e.target.value})}
            className="w-full pl-12 pr-4 py-3 bg-slate-50 dark:bg-slate-800 border border-slate-100 dark:border-slate-700 rounded-xl focus:ring-2 focus:ring-violet-500 outline-none transition-all"
            placeholder="••••••••"
          />
        </div>
      </div>

      <button 
        type="submit"
        className="w-full flex items-center justify-center gap-2 py-4 bg-violet-600 hover:bg-violet-700 text-white font-black rounded-2xl shadow-lg shadow-violet-500/30 transition-all active:scale-[0.98] mt-4"
      >
        <FaPaperPlane />
        Request Staff Access
      </button>
    </form>
  );
};

export default StaffForm;
