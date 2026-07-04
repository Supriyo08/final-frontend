import { useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { FaCloudUploadAlt, FaFileAlt, FaPaperPlane } from "react-icons/fa";
import { toast } from "react-toastify";

const NotesForm = () => {
  const { paper, note: noteId } = useParams();
  const navigate = useNavigate();
  const isEdit = !!noteId;

  const [title, setTitle] = useState(isEdit ? "Module 1 - Introduction to OS" : "");
  
  const handleSubmit = (e) => {
    e.preventDefault();
    toast.success(isEdit ? "Note updated successfully!" : "Note uploaded successfully!");
    navigate(`/dash/paper/${paper}`);
  };

  return (
    <div className="max-w-2xl mx-auto animate-fadeIn">
      <header className="mb-8 text-center">
        <div className="inline-block p-4 bg-violet-100 dark:bg-violet-900/30 rounded-full text-violet-600 mb-4">
          <FaCloudUploadAlt className="text-4xl" />
        </div>
        <h2 className="text-3xl font-bold text-slate-900 dark:text-white font-spectral mb-2">
          {isEdit ? "Edit Note" : "Upload New Note"}
        </h2>
        <p className="text-slate-500 dark:text-slate-400 uppercase tracking-widest font-black text-sm">{paper}</p>
      </header>

      <div className="bg-white dark:bg-slate-900 p-8 rounded-3xl shadow-xl border border-slate-200 dark:border-slate-800">
        <form onSubmit={handleSubmit} className="space-y-6">
          <div>
            <label className="block text-sm font-bold text-slate-700 dark:text-slate-300 mb-2">Note Title</label>
            <div className="relative">
              <FaFileAlt className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" />
              <input 
                type="text"
                required
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                className="w-full pl-12 pr-4 py-4 bg-slate-50 dark:bg-slate-800 border border-slate-100 dark:border-slate-700 rounded-2xl outline-none focus:ring-2 focus:ring-violet-500 transition-all font-medium"
                placeholder="e.g., Module 1 - System Architecture"
              />
            </div>
          </div>

          <div>
            <label className="block text-sm font-bold text-slate-700 dark:text-slate-300 mb-2">File Upload (PDF)</label>
            <div className="border-2 border-dashed border-slate-200 dark:border-slate-800 rounded-3xl p-10 text-center hover:border-violet-300 transition-all cursor-pointer bg-slate-50/50 dark:bg-slate-800/30 group">
              <FaCloudUploadAlt className="text-5xl text-slate-300 dark:text-slate-700 mx-auto mb-4 group-hover:text-violet-400 transition-colors" />
              <p className="text-slate-500 dark:text-slate-400 font-medium">Click to select or drag and drop a PDF file</p>
              <p className="text-xs text-slate-400 mt-2">Maximum file size: 10MB</p>
            </div>
          </div>

          <button 
            type="submit"
            className="w-full flex items-center justify-center gap-3 py-4 bg-violet-600 hover:bg-violet-700 text-white font-black rounded-2xl shadow-lg shadow-violet-500/30 transition-all active:scale-[0.98]"
          >
            <FaPaperPlane />
            {isEdit ? "Update Material" : "Publish Note"}
          </button>
        </form>
      </div>
    </div>
  );
};

export default NotesForm;
