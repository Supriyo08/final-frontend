import { useState, useEffect } from "react";
import axios from "../../config/api/axios";
import { toast } from "react-toastify";
import {
  FaBook,
  FaPlus,
  FaTrash,
  FaRobot,
  FaChevronDown,
  FaChevronUp,
  FaListUl,
  FaLayerGroup,
} from "react-icons/fa";
import { PiSpinnerGapBold } from "react-icons/pi";
import Loading from "../Layouts/Loading";

export default function NotesTab({ paperId, paperName, user }) {
  const isTeacher = user?.userType === "staff";

  const [notes, setNotes] = useState([]);
  const [loading, setLoading] = useState(true);

  // Add-note form state
  const [title, setTitle] = useState("");
  const [body, setBody] = useState("");
  const [adding, setAdding] = useState(false);

  // Per-note AI summary state, keyed by note id
  const [summaries, setSummaries] = useState({}); // { [noteId]: { summary, keyPoints, flashcards, mock } }
  const [expanded, setExpanded] = useState({}); // { [noteId]: bool }
  const [summarizing, setSummarizing] = useState({}); // { [noteId]: bool }

  const fetchNotes = async () => {
    try {
      const res = await axios.get(`/notes/paper/${paperId}`);
      setNotes(Array.isArray(res.data) ? res.data : []);
    } catch (err) {
      // Any error (including 404 when empty) => empty list
      setNotes([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    setLoading(true);
    fetchNotes();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [paperId]);

  const handleAdd = async (e) => {
    e.preventDefault();
    if (!title.trim() || !body.trim()) {
      toast.error("Please add both a title and note body");
      return;
    }
    setAdding(true);
    try {
      await axios.post(`/notes/paper/${paperId}`, {
        paper: paperId,
        title: title.trim(),
        body: body.trim(),
      });
      toast.success("Note added");
      setTitle("");
      setBody("");
      await fetchNotes();
    } catch (err) {
      toast.error(err.response?.data?.message || "Something went wrong");
    } finally {
      setAdding(false);
    }
  };

  const handleDelete = async (noteId) => {
    try {
      await axios.delete(`/notes/${noteId}`);
      toast.success("Note deleted");
      await fetchNotes();
    } catch (err) {
      toast.error(err.response?.data?.message || "Something went wrong");
    }
  };

  const handleSummarize = async (noteId) => {
    // If already have a summary, just toggle the panel open/closed
    if (summaries[noteId]) {
      setExpanded((prev) => ({ ...prev, [noteId]: !prev[noteId] }));
      return;
    }
    setSummarizing((prev) => ({ ...prev, [noteId]: true }));
    try {
      const res = await axios.post(`/ai/summarize`, { noteId });
      const data = res.data || {};
      setSummaries((prev) => ({
        ...prev,
        [noteId]: {
          summary: data.summary || "",
          keyPoints: Array.isArray(data.keyPoints) ? data.keyPoints : [],
          flashcards: Array.isArray(data.flashcards) ? data.flashcards : [],
          mock: !!data.mock,
        },
      }));
      setExpanded((prev) => ({ ...prev, [noteId]: true }));
    } catch (err) {
      toast.error(err.response?.data?.message || "Something went wrong");
    } finally {
      setSummarizing((prev) => ({ ...prev, [noteId]: false }));
    }
  };

  const formatDate = (d) => {
    if (!d) return "";
    try {
      return new Date(d).toLocaleDateString(undefined, {
        year: "numeric",
        month: "short",
        day: "numeric",
      });
    } catch {
      return "";
    }
  };

  if (loading) return <Loading />;

  return (
    <div className="animate-fadeIn max-w-4xl mx-auto">
      <header className="flex items-center gap-3 mb-6">
        <div className="p-3 bg-violet-600 rounded-2xl text-white shadow-lg shadow-violet-500/30">
          <FaBook className="text-2xl" />
        </div>
        <div>
          <h2 className="text-2xl font-bold text-slate-900 dark:text-white font-spectral">
            Lecture Notes
          </h2>
          <p className="text-slate-500 dark:text-slate-400 text-sm">
            Notes for {paperName} · summarise any note with AI
          </p>
        </div>
      </header>

      {/* Teacher add-note form */}
      {isTeacher && (
        <form
          onSubmit={handleAdd}
          className="bg-white dark:bg-slate-900 p-6 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm mb-6"
        >
          <h3 className="font-bold text-slate-900 dark:text-white mb-4 flex items-center gap-2">
            <FaPlus className="text-violet-600" /> Add Note
          </h3>
          <input
            type="text"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="Note title"
            className="w-full mb-3 px-4 py-3 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-white placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-violet-500"
          />
          <textarea
            value={body}
            onChange={(e) => setBody(e.target.value)}
            placeholder="Write the lecture note content here..."
            rows={5}
            className="w-full mb-4 px-4 py-3 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-white placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-violet-500 resize-y"
          />
          <button
            type="submit"
            disabled={adding}
            className="flex items-center gap-2 px-6 py-3 bg-violet-600 hover:bg-violet-700 disabled:opacity-60 text-white font-bold rounded-xl shadow-lg shadow-violet-500/30 transition-all active:scale-95"
          >
            {adding ? (
              <PiSpinnerGapBold className="animate-spin text-lg" />
            ) : (
              <FaPlus />
            )}
            {adding ? "Adding..." : "Add Note"}
          </button>
        </form>
      )}

      {/* Notes list */}
      {notes.length > 0 ? (
        <div className="space-y-4">
          {notes.map((note) => {
            const ai = summaries[note._id];
            const isOpen = !!expanded[note._id];
            const isBusy = !!summarizing[note._id];
            return (
              <div
                key={note._id}
                className="group bg-white dark:bg-slate-900 p-6 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm hover:shadow-md transition-all"
              >
                <div className="flex items-start justify-between gap-4">
                  <div className="min-w-0">
                    <h3 className="font-bold text-lg text-slate-900 dark:text-white group-hover:text-violet-600 transition-colors">
                      {note.title}
                    </h3>
                    {note.createdAt && (
                      <p className="text-xs text-slate-400 dark:text-slate-500 font-medium mt-0.5">
                        {formatDate(note.createdAt)}
                      </p>
                    )}
                  </div>
                  {isTeacher && (
                    <button
                      onClick={() => handleDelete(note._id)}
                      className="shrink-0 p-2.5 text-red-400 hover:text-red-600 hover:bg-red-50 dark:hover:bg-red-900/20 rounded-xl transition-all"
                      title="Delete note"
                    >
                      <FaTrash className="text-lg" />
                    </button>
                  )}
                </div>

                <p className="text-slate-600 dark:text-slate-300 text-sm mt-3 whitespace-pre-wrap leading-relaxed">
                  {note.body}
                </p>

                <div className="mt-4">
                  <button
                    onClick={() => handleSummarize(note._id)}
                    disabled={isBusy}
                    className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-violet-50 dark:bg-violet-900/20 text-violet-700 dark:text-violet-300 font-semibold text-sm hover:bg-violet-100 dark:hover:bg-violet-900/40 disabled:opacity-60 transition-all"
                  >
                    {isBusy ? (
                      <PiSpinnerGapBold className="animate-spin text-base" />
                    ) : (
                      <FaRobot className="text-base" />
                    )}
                    {isBusy
                      ? "Summarizing..."
                      : ai
                      ? isOpen
                        ? "Hide AI summary"
                        : "Show AI summary"
                      : "Summarize with AI"}
                    {ai &&
                      !isBusy &&
                      (isOpen ? (
                        <FaChevronUp className="text-xs" />
                      ) : (
                        <FaChevronDown className="text-xs" />
                      ))}
                  </button>
                </div>

                {/* AI summary panel */}
                {ai && isOpen && (
                  <div className="mt-4 rounded-2xl border border-violet-200 dark:border-violet-900/50 bg-violet-50/60 dark:bg-violet-900/10 p-5 space-y-5">
                    <div className="flex items-center gap-2">
                      <FaRobot className="text-violet-600" />
                      <span className="font-bold text-slate-900 dark:text-white text-sm">
                        AI Summary
                      </span>
                      {ai.mock && (
                        <span className="ml-1 px-2 py-0.5 rounded-full bg-amber-100 dark:bg-amber-900/30 text-amber-700 dark:text-amber-300 text-[10px] font-bold uppercase tracking-wide">
                          AI mock
                        </span>
                      )}
                    </div>

                    {ai.summary && (
                      <p className="text-slate-700 dark:text-slate-200 text-sm leading-relaxed">
                        {ai.summary}
                      </p>
                    )}

                    {ai.keyPoints.length > 0 && (
                      <div>
                        <div className="flex items-center gap-2 mb-2 text-slate-900 dark:text-white font-semibold text-sm">
                          <FaListUl className="text-violet-600" /> Key Points
                        </div>
                        <ul className="list-disc list-inside space-y-1 text-sm text-slate-700 dark:text-slate-200">
                          {ai.keyPoints.map((kp, i) => (
                            <li key={i}>{kp}</li>
                          ))}
                        </ul>
                      </div>
                    )}

                    {ai.flashcards.length > 0 && (
                      <div>
                        <div className="flex items-center gap-2 mb-2 text-slate-900 dark:text-white font-semibold text-sm">
                          <FaLayerGroup className="text-violet-600" /> Flashcards
                        </div>
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                          {ai.flashcards.map((fc, i) => (
                            <div
                              key={i}
                              className="rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 p-4"
                            >
                              <p className="font-semibold text-slate-900 dark:text-white text-sm">
                                {fc.front}
                              </p>
                              <p className="text-slate-600 dark:text-slate-300 text-sm mt-2 pt-2 border-t border-slate-100 dark:border-slate-800">
                                {fc.back}
                              </p>
                            </div>
                          ))}
                        </div>
                      </div>
                    )}

                    {!ai.summary &&
                      ai.keyPoints.length === 0 &&
                      ai.flashcards.length === 0 && (
                        <p className="text-slate-500 dark:text-slate-400 text-sm italic">
                          No summary content was returned.
                        </p>
                      )}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      ) : (
        <div className="text-center py-16 bg-slate-50 dark:bg-slate-900/50 rounded-2xl border-2 border-dashed border-slate-200 dark:border-slate-800">
          <div className="bg-slate-100 dark:bg-slate-800 w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-4">
            <FaBook className="text-2xl text-slate-400" />
          </div>
          <h3 className="text-lg font-bold text-slate-900 dark:text-white mb-1">
            No notes yet
          </h3>
          <p className="text-slate-500 dark:text-slate-400 text-sm max-w-sm mx-auto">
            {isTeacher
              ? "Add your first lecture note using the form above."
              : "Your teacher hasn't posted any notes for this paper yet."}
          </p>
        </div>
      )}
    </div>
  );
}
