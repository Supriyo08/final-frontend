import { useState, useEffect } from "react";
import axios from "../../config/api/axios";
import { toast } from "react-toastify";
import {
  FaBullhorn,
  FaThumbtack,
  FaTrash,
  FaPlus,
  FaUserCircle,
  FaRegClock,
} from "react-icons/fa";
import Loading from "../Layouts/Loading";

const formatDate = (value) => {
  if (!value) return "";
  const d = new Date(value);
  if (Number.isNaN(d.getTime())) return "";
  return d.toLocaleString(undefined, {
    month: "short",
    day: "numeric",
    year: "numeric",
    hour: "numeric",
    minute: "2-digit",
  });
};

// Pinned announcements first, then newest by createdAt.
const sortAnnouncements = (list) =>
  [...list].sort((a, b) => {
    if (!!a.pinned !== !!b.pinned) return a.pinned ? -1 : 1;
    return new Date(b.createdAt || 0) - new Date(a.createdAt || 0);
  });

export default function AnnouncementsTab({ paperId, paperName, user }) {
  const isTeacher = user?.userType === "staff";

  const [announcements, setAnnouncements] = useState([]);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [busyId, setBusyId] = useState(null);

  const [title, setTitle] = useState("");
  const [body, setBody] = useState("");
  const [pinned, setPinned] = useState(false);

  useEffect(() => {
    let active = true;
    (async () => {
      setLoading(true);
      try {
        const res = await axios.get(`/announcements/paper/${paperId}`);
        if (active) setAnnouncements(sortAnnouncements(res.data || []));
      } catch (err) {
        // Treat any error (incl. 404) as an empty feed — never crash.
        if (active) setAnnouncements([]);
      } finally {
        if (active) setLoading(false);
      }
    })();
    return () => {
      active = false;
    };
  }, [paperId]);

  const handleCreate = async (e) => {
    e.preventDefault();
    if (!title.trim() || !body.trim()) {
      toast.error("Please add a title and a message.");
      return;
    }
    setSubmitting(true);
    try {
      const res = await axios.post("/announcements", {
        paper: paperId,
        title: title.trim(),
        body: body.trim(),
        pinned,
      });
      setAnnouncements((prev) => sortAnnouncements([res.data, ...prev]));
      setTitle("");
      setBody("");
      setPinned(false);
      toast.success("Announcement posted!");
    } catch (err) {
      toast.error(err.response?.data?.message || "Something went wrong");
    } finally {
      setSubmitting(false);
    }
  };

  const handleTogglePin = async (item) => {
    setBusyId(item._id);
    try {
      const res = await axios.patch(`/announcements/${item._id}`, {
        pinned: !item.pinned,
      });
      const updated = res.data || { ...item, pinned: !item.pinned };
      setAnnouncements((prev) =>
        sortAnnouncements(
          prev.map((a) => (a._id === item._id ? { ...a, ...updated } : a))
        )
      );
      toast.success(updated.pinned ? "Pinned to top" : "Unpinned");
    } catch (err) {
      toast.error(err.response?.data?.message || "Something went wrong");
    } finally {
      setBusyId(null);
    }
  };

  const handleDelete = async (item) => {
    setBusyId(item._id);
    try {
      await axios.delete(`/announcements/${item._id}`);
      setAnnouncements((prev) => prev.filter((a) => a._id !== item._id));
      toast.success("Announcement deleted!");
    } catch (err) {
      toast.error(err.response?.data?.message || "Something went wrong");
    } finally {
      setBusyId(null);
    }
  };

  if (loading) return <Loading />;

  return (
    <div className="max-w-3xl mx-auto animate-fadeIn">
      <header className="flex items-center gap-4 mb-6">
        <div className="p-4 bg-violet-600 rounded-2xl text-white shadow-lg shadow-violet-500/30">
          <FaBullhorn className="text-2xl" />
        </div>
        <div>
          <h2 className="text-2xl font-bold text-slate-900 dark:text-white font-spectral">
            Announcements
          </h2>
          <p className="text-slate-500 dark:text-slate-400 font-medium">
            Updates for {paperName}
          </p>
        </div>
      </header>

      {isTeacher && (
        <form
          onSubmit={handleCreate}
          className="bg-white dark:bg-slate-900 p-6 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm mb-8"
        >
          <h3 className="font-bold text-slate-900 dark:text-white mb-4 flex items-center gap-2">
            <FaPlus className="text-violet-600" /> New Announcement
          </h3>
          <input
            type="text"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="Title"
            className="w-full mb-3 px-4 py-3 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-white placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-violet-500 transition-all"
          />
          <textarea
            value={body}
            onChange={(e) => setBody(e.target.value)}
            placeholder="Write your announcement..."
            rows={4}
            className="w-full mb-4 px-4 py-3 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-white placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-violet-500 transition-all resize-y"
          />
          <div className="flex items-center justify-between gap-4 flex-wrap">
            <label className="flex items-center gap-2 text-sm font-medium text-slate-600 dark:text-slate-300 cursor-pointer select-none">
              <input
                type="checkbox"
                checked={pinned}
                onChange={(e) => setPinned(e.target.checked)}
                className="w-4 h-4 rounded accent-violet-600"
              />
              <FaThumbtack
                className={pinned ? "text-violet-600" : "text-slate-400"}
              />
              Pin to top
            </label>
            <button
              type="submit"
              disabled={submitting}
              className="flex items-center gap-2 px-6 py-3 bg-violet-600 hover:bg-violet-700 text-white font-bold rounded-xl shadow-lg shadow-violet-500/30 transition-all active:scale-95 disabled:opacity-60 disabled:cursor-not-allowed"
            >
              <FaBullhorn />
              {submitting ? "Posting..." : "Post Announcement"}
            </button>
          </div>
        </form>
      )}

      <div className="space-y-4">
        {announcements.length > 0 ? (
          announcements.map((item) => (
            <article
              key={item._id}
              className={`group bg-white dark:bg-slate-900 p-6 rounded-2xl border shadow-sm hover:shadow-md transition-all ${
                item.pinned
                  ? "border-violet-300 dark:border-violet-700 ring-1 ring-violet-200 dark:ring-violet-900/40"
                  : "border-slate-200 dark:border-slate-800"
              }`}
            >
              <div className="flex items-start justify-between gap-4">
                <div className="min-w-0">
                  {item.pinned && (
                    <span className="inline-flex items-center gap-1.5 mb-2 px-2.5 py-1 rounded-full bg-violet-100 dark:bg-violet-900/30 text-violet-600 dark:text-violet-400 text-xs font-bold uppercase tracking-wide">
                      <FaThumbtack className="text-[0.65rem]" /> Pinned
                    </span>
                  )}
                  <h3 className="text-lg font-bold text-slate-900 dark:text-white break-words">
                    {item.title}
                  </h3>
                </div>

                {isTeacher && (
                  <div className="flex items-center gap-1 shrink-0">
                    <button
                      onClick={() => handleTogglePin(item)}
                      disabled={busyId === item._id}
                      title={item.pinned ? "Unpin" : "Pin to top"}
                      className={`p-2.5 rounded-xl transition-all disabled:opacity-50 ${
                        item.pinned
                          ? "text-violet-600 bg-violet-50 dark:bg-violet-900/20 hover:bg-violet-100"
                          : "text-slate-400 hover:text-violet-600 hover:bg-violet-50 dark:hover:bg-violet-900/20"
                      }`}
                    >
                      <FaThumbtack className="text-lg" />
                    </button>
                    <button
                      onClick={() => handleDelete(item)}
                      disabled={busyId === item._id}
                      title="Delete"
                      className="p-2.5 text-red-400 hover:text-red-600 hover:bg-red-50 dark:hover:bg-red-900/20 rounded-xl transition-all disabled:opacity-50"
                    >
                      <FaTrash className="text-lg" />
                    </button>
                  </div>
                )}
              </div>

              <p className="mt-2 text-slate-600 dark:text-slate-300 whitespace-pre-wrap break-words">
                {item.body}
              </p>

              <div className="mt-4 flex items-center gap-4 text-xs text-slate-500 dark:text-slate-400 font-medium">
                <span className="inline-flex items-center gap-1.5">
                  <FaUserCircle className="text-sm" />
                  {item.authorName || "Staff"}
                </span>
                {item.createdAt && (
                  <span className="inline-flex items-center gap-1.5">
                    <FaRegClock className="text-sm" />
                    {formatDate(item.createdAt)}
                  </span>
                )}
              </div>
            </article>
          ))
        ) : (
          <div className="text-center py-20 bg-slate-50 dark:bg-slate-900/50 rounded-2xl border-2 border-dashed border-slate-200 dark:border-slate-800">
            <div className="bg-slate-100 dark:bg-slate-800 w-20 h-20 rounded-full flex items-center justify-center mx-auto mb-6">
              <FaBullhorn className="text-3xl text-slate-400" />
            </div>
            <h3 className="text-lg font-bold text-slate-900 dark:text-white mb-1">
              No announcements yet
            </h3>
            <p className="text-slate-400 dark:text-slate-500 italic">
              {isTeacher
                ? "Post the first update for this paper above."
                : "Check back later for updates from your instructor."}
            </p>
          </div>
        )}
      </div>
    </div>
  );
}
