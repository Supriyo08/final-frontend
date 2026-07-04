import { useState, useContext, useEffect } from "react";
import axios from "../../config/api/axios";
import UserContext from "../../Hooks/UserContext";
import { FaPlusCircle, FaBook, FaSearch, FaCheckCircle } from "react-icons/fa";
import { toast } from "react-toastify";
import Loading from "../Layouts/Loading";

const JoinPaper = () => {
  const { user } = useContext(UserContext);
  const [papers, setPapers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");

  useEffect(() => {
    const fetchAllPapers = async () => {
      try {
        const response = await axios.get("/paper");
        setPapers(response.data);
      } catch (err) {
        console.error("Using mock papers for demo");
        setPapers([
          { _id: "1", paper: "Operating Systems", department: "Computer Science" },
          { _id: "2", paper: "Database Management", department: "Computer Science" },
          { _id: "3", paper: "Data Structures", department: "Information Technology" },
          { _id: "4", paper: "Web Development", department: "Computer Science" },
          { _id: "5", paper: "Artificial Intelligence", department: "Data Science" },
          { _id: "6", paper: "Machine Learning", department: "Data Science" },
        ]);
      } finally {
        setLoading(false);
      }
    };
    fetchAllPapers();
  }, []);

  const handleJoin = async (paperId) => {
    try {
      // Mocking the join logic
      toast.success("Successfully requested to join paper!");
    } catch (err) {
      toast.error("Failed to join paper.");
    }
  };

  const filteredPapers = papers.filter(p => 
    p.paper.toLowerCase().includes(search.toLowerCase()) ||
    p.department.toLowerCase().includes(search.toLowerCase())
  );

  if (loading) return <Loading />;

  return (
    <div className="max-w-5xl mx-auto animate-fadeIn">
      <header className="mb-8">
        <h2 className="text-3xl font-bold text-slate-900 dark:text-white font-spectral mb-2">Available Papers</h2>
        <p className="text-slate-500 dark:text-slate-400">Search and join subjects for the current semester.</p>
      </header>

      <div className="relative mb-8">
        <FaSearch className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" />
        <input
          type="text"
          placeholder="Search by subject name or department..."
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
            <div className="flex items-center gap-4">
              <div className="p-3 bg-violet-100 dark:bg-violet-900/30 rounded-xl text-violet-600 dark:text-violet-400">
                <FaBook className="text-xl" />
              </div>
              <div>
                <h3 className="font-bold text-slate-900 dark:text-white text-lg">{paper.paper}</h3>
                <p className="text-xs text-slate-500 dark:text-slate-400 uppercase tracking-widest">{paper.department}</p>
              </div>
            </div>
            <button
              onClick={() => handleJoin(paper._id)}
              className="flex items-center gap-2 px-5 py-2 bg-violet-600 hover:bg-violet-700 text-white font-bold rounded-xl transition-all shadow-md hover:shadow-violet-500/20 active:scale-95"
            >
              <FaPlusCircle />
              Join
            </button>
          </div>
        ))}
      </div>

      {filteredPapers.length === 0 && (
        <div className="text-center py-20">
          <p className="text-slate-500 dark:text-slate-400">No papers found matching your search.</p>
        </div>
      )}
    </div>
  );
};

export default JoinPaper;
