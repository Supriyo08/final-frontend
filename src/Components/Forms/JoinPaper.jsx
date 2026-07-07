import { useState, useContext, useEffect } from "react";
import axios from "../../config/api/axios";
import UserContext from "../../Hooks/UserContext";
import {
  FaPlusCircle,
  FaBook,
  FaSearch,
  FaCheckCircle,
  FaChalkboardTeacher,
} from "react-icons/fa";
import { toast } from "react-toastify";
import Loading from "../Layouts/Loading";

const JoinPaper = () => {
  const { user } = useContext(UserContext);
  const [papers, setPapers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [joiningId, setJoiningId] = useState("");

  const fetchAllPapers = async () => {
    try {
      const response = await axios.get(`/paper/manage/${user._id}`);
      setPapers(Array.isArray(response.data) ? response.data : []);
    } catch (err) {
      // Treat empty/not-found list responses as an empty state, never crash.
      if (err.response?.status === 404 || err.response?.status === 400) {
        setPapers([]);
      } else {
        toast.error(err.response?.data?.message || "Something went wrong");
        setPapers([]);
      }
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (user?._id) fetchAllPapers();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [user?._id]);

  const handleJoin = async (paper) => {
    if (paper.joined || joiningId) return;
    setJoiningId(paper._id);
    try {
      const existing = Array.isArray(paper.students) ? paper.students : [];
      await axios.patch(`/paper/${paper._id}`, {
        id: paper._id,
        students: [...existing, user._id],
      });
      toast.success(`Joined ${paper.paper} successfully!`);
      await fetchAllPapers();
    } catch (err) {
      toast.error(err.response?.data?.message || "Something went wrong");
    } finally {
      setJoiningId("");
    }
  };

  const filteredPapers = papers.filter((p) => {
    const q = search.toLowerCase();
    return (
      p.paper?.toLowerCase().includes(q) ||
      p.teacher?.name?.toLowerCase().includes(q)
    );
  });

  if (loading) return <Loading />;

  return (
    <div className="max-w-5xl mx-auto animate-fadeIn">
      <header className="mb-8">
        <h2 className="text-3xl font-bold text-slate-900 dark:text-white font-spectral mb-2">
          Available Papers
        </h2>
        <p className="text-slate-500 dark:text-slate-400">
          Search and join subjects for the current semester.
        </p>
      </header>

      <div className="relative mb-8">
        <FaSearch className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" />
        <input
          type="text"
          placeholder="Search by subject name or teacher..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="w-full pl-12 pr-4 py-4 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl shadow-sm focus:ring-2 focus:ring-violet-500 transition-all outline-none"
        />
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {filteredPapers.map((paper) => (
          <div
            key={paper._id}
            className="flex items-center justify-between p-6 bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm hover:border-violet-300 transition-all group"
          >
            <div className="flex items-center gap-4 min-w-0">
              <div className="p-3 bg-violet-100 dark:bg-violet-900/30 rounded-xl text-violet-600 dark:text-violet-400 shrink-0">
                <FaBook className="text-xl" />
              </div>
              <div className="min-w-0">
                <h3 className="font-bold text-slate-900 dark:text-white text-lg truncate">
                  {paper.paper}
                </h3>
                <p className="flex items-center gap-1.5 text-sm text-slate-500 dark:text-slate-400 truncate">
                  <FaChalkboardTeacher className="shrink-0" />
                  {paper.teacher?.name || "Unassigned"}
                </p>
                <p className="text-xs text-slate-400 dark:text-slate-500 uppercase tracking-widest mt-1">
                  Sem {paper.semester} &middot; {paper.year}
                </p>
              </div>
            </div>
            {paper.joined ? (
              <button
                disabled
                className="flex items-center gap-2 px-5 py-2 bg-emerald-100 dark:bg-emerald-900/30 text-emerald-600 dark:text-emerald-400 font-bold rounded-xl cursor-default shrink-0"
              >
                <FaCheckCircle />
                Joined
              </button>
            ) : (
              <button
                onClick={() => handleJoin(paper)}
                disabled={joiningId === paper._id}
                className="flex items-center gap-2 px-5 py-2 bg-violet-600 hover:bg-violet-700 disabled:opacity-60 disabled:cursor-not-allowed text-white font-bold rounded-xl transition-all shadow-md hover:shadow-violet-500/20 active:scale-95 shrink-0"
              >
                <FaPlusCircle />
                {joiningId === paper._id ? "Joining..." : "Join"}
              </button>
            )}
          </div>
        ))}
      </div>

      {filteredPapers.length === 0 && (
        <div className="text-center py-20">
          <FaBook className="mx-auto text-4xl text-slate-300 dark:text-slate-700 mb-4" />
          <p className="text-slate-500 dark:text-slate-400">
            {search
              ? "No papers found matching your search."
              : "No papers are available to join right now."}
          </p>
        </div>
      )}
    </div>
  );
};

export default JoinPaper;
