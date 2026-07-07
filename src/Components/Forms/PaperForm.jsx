import { useState, useEffect, useContext } from "react";
import axios from "../../config/api/axios";
import UserContext from "../../Hooks/UserContext";
import {
  FaPlusCircle,
  FaBuilding,
  FaTag,
  FaLayerGroup,
  FaCalendarAlt,
  FaChalkboardTeacher,
} from "react-icons/fa";
import { toast } from "react-toastify";
import { useNavigate } from "react-router-dom";
import Loading from "../Layouts/Loading";

const PaperForm = () => {
  const navigate = useNavigate();
  const { user } = useContext(UserContext);

  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [teachers, setTeachers] = useState([]);

  const [paper, setPaper] = useState("");
  const [department, setDepartment] = useState(user?.department || "");
  const [semester, setSemester] = useState("");
  const [year, setYear] = useState("");
  const [teacher, setTeacher] = useState("");

  // Fetch the department's teacher list on mount to populate the select.
  useEffect(() => {
    let ignore = false;
    const fetchTeachers = async () => {
      try {
        const { data } = await axios.get(`/staff/list/${user?.department}`);
        if (!ignore) setTeachers(Array.isArray(data) ? data : []);
      } catch {
        // A missing/empty list (404/400) is not an error — just no teachers.
        if (!ignore) setTeachers([]);
      } finally {
        if (!ignore) setLoading(false);
      }
    };
    fetchTeachers();
    return () => {
      ignore = true;
    };
  }, [user?.department]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (submitting) return;

    if (!teacher) {
      toast.error("Please select a teacher for this paper.");
      return;
    }

    setSubmitting(true);
    try {
      await axios.post("/paper", {
        department,
        semester,
        year,
        paper,
        teacher,
        students: [],
      });
      toast.success(`Paper "${paper}" created successfully!`);
      navigate("/dash/paper");
    } catch (err) {
      toast.error(err.response?.data?.message || "Something went wrong");
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) return <Loading />;

  return (
    <div className="max-w-2xl mx-auto animate-fadeIn">
      <header className="mb-8">
        <h2 className="text-3xl font-bold text-slate-900 dark:text-white font-spectral mb-2">Add New Paper</h2>
        <p className="text-slate-500 dark:text-slate-400">Define a new subject and assign it to a teacher.</p>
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
            <input
              type="text"
              required
              value={department}
              onChange={(e) => setDepartment(e.target.value)}
              className="w-full px-5 py-4 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-2xl focus:ring-2 focus:ring-violet-500 outline-none transition-all"
              placeholder="e.g., Computer Science"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
            <div>
              <label className="flex items-center gap-2 text-sm font-semibold text-slate-700 dark:text-slate-300 mb-2">
                <FaLayerGroup className="text-violet-500" />
                Semester
              </label>
              <input
                type="number"
                required
                min="1"
                value={semester}
                onChange={(e) => setSemester(e.target.value)}
                className="w-full px-5 py-4 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-2xl focus:ring-2 focus:ring-violet-500 outline-none transition-all"
                placeholder="e.g., 5"
              />
            </div>

            <div>
              <label className="flex items-center gap-2 text-sm font-semibold text-slate-700 dark:text-slate-300 mb-2">
                <FaCalendarAlt className="text-violet-500" />
                Year
              </label>
              <input
                type="number"
                required
                value={year}
                onChange={(e) => setYear(e.target.value)}
                className="w-full px-5 py-4 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-2xl focus:ring-2 focus:ring-violet-500 outline-none transition-all"
                placeholder="e.g., 2026"
              />
            </div>
          </div>

          <div>
            <label className="flex items-center gap-2 text-sm font-semibold text-slate-700 dark:text-slate-300 mb-2">
              <FaChalkboardTeacher className="text-violet-500" />
              Teacher
            </label>
            <select
              required
              value={teacher}
              onChange={(e) => setTeacher(e.target.value)}
              className="w-full px-5 py-4 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-2xl focus:ring-2 focus:ring-violet-500 outline-none transition-all"
            >
              <option value="" disabled>
                {teachers.length ? "Select a teacher" : "No teachers found in this department"}
              </option>
              {teachers.map((t) => (
                <option key={t._id} value={t._id}>
                  {t.name}
                </option>
              ))}
            </select>
          </div>

          <button
            type="submit"
            disabled={submitting}
            className="w-full flex items-center justify-center gap-2 py-4 bg-violet-600 hover:bg-violet-700 text-white font-bold rounded-2xl shadow-lg shadow-violet-500/30 transition-all active:scale-[0.98] disabled:opacity-60 disabled:cursor-not-allowed"
          >
            <FaPlusCircle className="text-xl" />
            {submitting ? "Creating..." : "Create Paper"}
          </button>
        </form>
      </div>
    </div>
  );
};

export default PaperForm;
