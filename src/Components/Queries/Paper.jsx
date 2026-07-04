import { useState, useEffect, useContext } from "react";
import axios from "../../config/api/axios";
import UserContext from "../../Hooks/UserContext";
import { FaBook, FaArrowRight, FaPlus } from "react-icons/fa";
import { Link } from "react-router-dom";
import Loading from "../Layouts/Loading";

const Paper = () => {
  const { user, setPaperList, paperList } = useContext(UserContext);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchPapers = async () => {
      try {
        const response = await axios.get(`/paper/${user.userType}/${user._id}`);
        setPaperList(response.data);
      } catch (err) {
        console.error("API failed, using mock data", err);
        // Fallback mock data for demonstration
        setPaperList([
          { _id: "1", paper: "Operating Systems" },
          { _id: "2", paper: "Database Management" },
          { _id: "3", paper: "Data Structures" },
          { _id: "4", paper: "Web Development" },
        ]);
      } finally {
        setLoading(false);
      }
    };
    fetchPapers();
  }, [user, setPaperList]);

  if (loading) return <Loading />;

  return (
    <div className="animate-fadeIn">
      <div className="flex items-center justify-between mb-8">
        <div>
          <h2 className="text-3xl font-bold text-slate-900 dark:text-white font-spectral">My Papers</h2>
          <p className="text-slate-500 dark:text-slate-400">Manage your subjects and course materials</p>
        </div>
        {user.userType === "staff" && (
           <Link to="/dash/add_paper" className="flex items-center gap-2 px-6 py-3 bg-violet-600 hover:bg-violet-700 text-white font-bold rounded-xl transition-all shadow-lg shadow-violet-500/30">
             <FaPlus />
             <span>Add New Paper</span>
           </Link>
        )}
      </div>

      {paperList.length > 0 ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {paperList.map((paper) => (
            <Link
              key={paper._id}
              to={`/dash/paper/${paper.paper}`}
              className="group bg-white dark:bg-slate-900 p-6 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm hover:shadow-xl hover:border-violet-300 dark:hover:border-violet-700 transition-all duration-300"
            >
              <div className="w-12 h-12 bg-violet-100 dark:bg-violet-900/30 rounded-xl flex items-center justify-center text-violet-600 dark:text-violet-400 mb-6 group-hover:scale-110 transition-transform">
                <FaBook className="text-2xl" />
              </div>
              <h3 className="text-xl font-bold text-slate-900 dark:text-white mb-2 group-hover:text-violet-600 transition-colors uppercase tracking-tight">
                {paper.paper}
              </h3>
              <p className="text-slate-500 dark:text-slate-400 text-sm mb-6 line-clamp-2">
                Course material, notes, and student lists for this subject.
              </p>
              <div className="flex items-center text-violet-600 font-bold text-sm">
                View Details
                <FaArrowRight className="ml-2 group-hover:translate-x-2 transition-transform" />
              </div>
            </Link>
          ))}
        </div>
      ) : (
        <div className="bg-white dark:bg-slate-900 p-12 rounded-3xl border-2 border-dashed border-slate-200 dark:border-slate-800 text-center">
          <div className="bg-slate-100 dark:bg-slate-800 w-20 h-20 rounded-full flex items-center justify-center mx-auto mb-6">
            <FaBook className="text-3xl text-slate-400" />
          </div>
          <h3 className="text-xl font-bold text-slate-900 dark:text-white mb-2">No Papers Found</h3>
          <p className="text-slate-500 dark:text-slate-400 max-w-sm mx-auto mb-8">
            You haven't joined or added any papers yet. Get started by joining a paper from the sidebar.
          </p>
          {user.userType === "student" && (
            <Link to="/dash/join_paper" className="inline-flex items-center gap-2 px-6 py-3 bg-violet-600 hover:bg-violet-700 text-white font-bold rounded-xl transition-all">
              Join Your First Paper
            </Link>
          )}
        </div>
      )}
    </div>
  );
};

export default Paper;
