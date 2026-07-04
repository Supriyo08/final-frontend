import { useState, useContext, useEffect } from "react";
import { useParams, Link } from "react-router-dom";
import UserContext from "../../Hooks/UserContext";
import { FaBook, FaPlus, FaFilePdf, FaDownload, FaTrash, FaEdit, FaEye } from "react-icons/fa";
import { toast } from "react-toastify";
import Loading from "../Layouts/Loading";

const Notes = () => {
  const { paper } = useParams();
  const { user } = useContext(UserContext);
  const [notes, setNotes] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // Mocking notes for a paper
    setTimeout(() => {
      setNotes([
        { id: 1, title: "Module 1 - Introduction to OS", author: "Prof. Sarah", date: "2023-10-15" },
        { id: 2, title: "Module 2 - Process Management", author: "Prof. Sarah", date: "2023-10-22" },
        { id: 3, title: "Lab Manual - Scheduling Algorithms", author: "Admin", date: "2023-10-25" },
      ]);
      setLoading(false);
    }, 800);
  }, [paper]);

  const handleDelete = (id) => {
    setNotes(prev => prev.filter(n => n.id !== id));
    toast.success("Note deleted successfully!");
  };

  if (loading) return <Loading />;

  return (
    <div className="max-w-5xl mx-auto animate-fadeIn">
      <header className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-8">
        <div className="flex items-center gap-4">
          <div className="p-4 bg-violet-600 rounded-2xl text-white shadow-lg shadow-violet-500/30">
             <FaBook className="text-3xl" />
          </div>
          <div>
            <h2 className="text-3xl font-bold text-slate-900 dark:text-white font-spectral uppercase">{paper}</h2>
            <p className="text-slate-500 dark:text-slate-400 font-medium">Study materials and lecture notes.</p>
          </div>
        </div>
        {user.userType === "staff" && (
          <Link 
            to={`/dash/paper/${paper}/add`}
            className="flex items-center gap-2 px-8 py-3 bg-violet-600 hover:bg-violet-700 text-white font-bold rounded-xl shadow-lg shadow-violet-500/30 transition-all active:scale-95"
          >
            <FaPlus />
            Upload Note
          </Link>
        )}
      </header>

      <div className="space-y-4">
        {notes.length > 0 ? notes.map((note) => (
          <div key={note.id} className="group bg-white dark:bg-slate-900 p-6 rounded-3xl border border-slate-200 dark:border-slate-800 shadow-sm hover:shadow-md transition-all flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div className="flex items-center gap-4">
              <div className="w-12 h-12 bg-red-50 dark:bg-red-900/20 rounded-xl flex items-center justify-center text-red-500 transition-transform group-hover:scale-110">
                <FaFilePdf className="text-2xl" />
              </div>
              <div>
                <h3 className="font-bold text-slate-900 dark:text-white text-lg group-hover:text-violet-600 transition-colors">{note.title}</h3>
                <p className="text-xs text-slate-500 dark:text-slate-400 font-medium">Uploaded by {note.author} • {note.date}</p>
              </div>
            </div>
            
            <div className="flex items-center gap-2">
              <button className="p-3 text-violet-600 hover:bg-violet-50 dark:hover:bg-violet-900/20 rounded-xl transition-all" title="View">
                <FaEye className="text-xl" />
              </button>
              <button className="p-3 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 rounded-xl transition-all" title="Download">
                <FaDownload className="text-xl" />
              </button>
              {user.userType === "staff" && (
                <>
                  <Link to={`/dash/paper/${paper}/${note.id}/edit`} className="p-3 text-blue-500 hover:bg-blue-50 dark:hover:bg-blue-900/20 rounded-xl transition-all" title="Edit">
                    <FaEdit className="text-xl" />
                  </Link>
                  <button 
                    onClick={() => handleDelete(note.id)}
                    className="p-3 text-red-400 hover:text-red-600 hover:bg-red-50 dark:hover:bg-red-900/20 rounded-xl transition-all" 
                    title="Delete"
                  >
                    <FaTrash className="text-xl" />
                  </button>
                </>
              )}
            </div>
          </div>
        )) : (
           <div className="text-center py-20 bg-slate-50 dark:bg-slate-900/50 rounded-3xl border-2 border-dashed border-slate-200 dark:border-slate-800">
             <p className="text-slate-400 dark:text-slate-600 italic">No notes uploaded for this paper yet.</p>
           </div>
        )}
      </div>
    </div>
  );
};

export default Notes;
