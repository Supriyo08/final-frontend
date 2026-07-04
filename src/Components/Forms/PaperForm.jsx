import { useState, useContext } from "react";
import UserContext from "../../Hooks/UserContext";
import { FaBook, FaPlusCircle, FaBuilding, FaTag } from "react-icons/fa";
import { toast } from "react-toastify";
import { useNavigate } from "react-router-dom";

const PaperForm = () => {
  const navigate = useNavigate();
  const { user } = useContext(UserContext);
  const [paper, setPaper] = useState("");
  const [department, setDepartment] = useState(user?.department || "");

  const handleSubmit = (e) => {
    e.preventDefault();
    // Mocking the creation logic
    toast.success(`Paper "${paper}" created successfully!`);
    navigate("/dash/paper");
  };

  return (
    <div className="max-w-2xl mx-auto animate-fadeIn">
      <header className="mb-8">
        <h2 className="text-3xl font-bold text-slate-900 dark:text-white font-spectral mb-2">Add New Paper</h2>
        <p className="text-slate-500 dark:text-slate-400">Define a new subject and its department.</p>
      </header>

      <div className="bg-white dark:bg-slate-900 p-8 rounded-3xl shadow-xl border border-slate-200 dark:border-slate-800">
        <form onSubmit={handleSubmit} className="space-y-6">
          <div>
            <label className="flex items-center gap-2 text-sm font-semibold text-slate-700 dark:text-slate-300 mb-2">
              <FaTag className="text-violet-500" />
              Paper Name
            </label>
            <input
              type="text"
              required
              value={paper}
              onChange={(e) => setPaper(e.target.value)}
              className="w-full px-5 py-4 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-2xl focus:ring-2 focus:ring-violet-500 outline-none transition-all"
              placeholder="e.g., Quantum Computing"
            />
          </div>

          <div>
            <label className="flex items-center gap-2 text-sm font-semibold text-slate-700 dark:text-slate-300 mb-2">
              <FaBuilding className="text-violet-500" />
              Department
            </label>
            <select
              value={department}
              onChange={(e) => setDepartment(e.target.value)}
              className="w-full px-5 py-4 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-2xl focus:ring-2 focus:ring-violet-500 outline-none transition-all"
            >
              <option value="Computer Science">Computer Science</option>
              <option value="Information Technology">Information Technology</option>
              <option value="Electronics">Electronics</option>
              <option value="Mathematics">Mathematics</option>
            </select>
          </div>

          <button
            type="submit"
            className="w-full flex items-center justify-center gap-2 py-4 bg-violet-600 hover:bg-violet-700 text-white font-bold rounded-2xl shadow-lg shadow-violet-500/30 transition-all active:scale-[0.98]"
          >
            <FaPlusCircle className="text-xl" />
            Create Paper
          </button>
        </form>
      </div>
    </div>
  );
};

export default PaperForm;
