import { useState, useEffect } from "react";
import axios from "../../config/api/axios";
import { toast } from "react-toastify";
import Loading from "../Layouts/Loading";
import {
  FaComments,
  FaPlus,
  FaReply,
  FaCheckCircle,
  FaTrash,
  FaChevronDown,
  FaChevronUp,
  FaPaperPlane,
  FaUserGraduate,
  FaChalkboardTeacher,
} from "react-icons/fa";

const formatDate = (value) => {
  if (!value) return "";
  try {
    return new Date(value).toLocaleString(undefined, {
      dateStyle: "medium",
      timeStyle: "short",
    });
  } catch {
    return "";
  }
};

const AuthorBadge = ({ author }) => {
  const name = author?.name || "Unknown";
  const isStaff = author?.userType === "staff";
  return (
    <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-500 dark:text-slate-400">
      {isStaff ? (
        <FaChalkboardTeacher className="text-violet-500" />
      ) : (
        <FaUserGraduate className="text-violet-500" />
      )}
      {name}
      {isStaff && (
        <span className="px-1.5 py-0.5 rounded-md bg-violet-100 dark:bg-violet-900/30 text-violet-600 dark:text-violet-300 text-[10px] uppercase tracking-wide">
          Staff
        </span>
      )}
    </span>
  );
};

export default function DiscussionTab({ paperId, paperName, user }) {
  const isTeacher = user?.userType === "staff";

  const [threads, setThreads] = useState([]);
  const [loading, setLoading] = useState(true);

  // New question form
  const [title, setTitle] = useState("");
  const [body, setBody] = useState("");
  const [posting, setPosting] = useState(false);

  // Expanded thread state
  const [openId, setOpenId] = useState(null);
  const [openThread, setOpenThread] = useState(null);
  const [threadLoading, setThreadLoading] = useState(false);
  const [replyBody, setReplyBody] = useState("");
  const [replying, setReplying] = useState(false);

  const fetchThreads = async () => {
    try {
      const res = await axios.get(`/discussions/paper/${paperId}`);
      setThreads(Array.isArray(res.data) ? res.data : []);
    } catch (err) {
      // Treat any error (incl. 404) as an empty board.
      setThreads([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    setLoading(true);
    setOpenId(null);
    setOpenThread(null);
    fetchThreads();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [paperId]);

  const handleCreate = async (e) => {
    e.preventDefault();
    if (!title.trim() || !body.trim()) {
      toast.error("Please add a title and a question.");
      return;
    }
    setPosting(true);
    try {
      await axios.post("/discussions", {
        paper: paperId,
        title: title.trim(),
        body: body.trim(),
      });
      toast.success("Question posted!");
      setTitle("");
      setBody("");
      await fetchThreads();
    } catch (err) {
      toast.error(err.response?.data?.message || "Something went wrong");
    } finally {
      setPosting(false);
    }
  };

  const openThreadById = async (id) => {
    if (openId === id) {
      setOpenId(null);
      setOpenThread(null);
      return;
    }
    setOpenId(id);
    setOpenThread(null);
    setReplyBody("");
    setThreadLoading(true);
    try {
      const res = await axios.get(`/discussions/${id}`);
      setOpenThread(res.data);
    } catch (err) {
      toast.error(err.response?.data?.message || "Could not load thread");
      setOpenThread(null);
    } finally {
      setThreadLoading(false);
    }
  };

  const refetchOpenThread = async (id) => {
    try {
      const res = await axios.get(`/discussions/${id}`);
      setOpenThread(res.data);
    } catch (err) {
      setOpenThread(null);
    }
  };

  const handleReply = async (id) => {
    if (!replyBody.trim()) {
      toast.error("Reply can't be empty.");
      return;
    }
    setReplying(true);
    try {
      await axios.post(`/discussions/${id}/reply`, { body: replyBody.trim() });
      toast.success("Reply added!");
      setReplyBody("");
      await refetchOpenThread(id);
      await fetchThreads();
    } catch (err) {
      toast.error(err.response?.data?.message || "Something went wrong");
    } finally {
      setReplying(false);
    }
  };

  const handleResolve = async (id) => {
    try {
      await axios.patch(`/discussions/${id}/resolve`);
      toast.success("Thread marked as resolved!");
      if (openId === id) await refetchOpenThread(id);
      await fetchThreads();
    } catch (err) {
      toast.error(err.response?.data?.message || "Something went wrong");
    }
  };

  const handleDelete = async (id) => {
    try {
      await axios.delete(`/discussions/${id}`);
      toast.success("Thread deleted.");
      if (openId === id) {
        setOpenId(null);
        setOpenThread(null);
      }
      await fetchThreads();
    } catch (err) {
      toast.error(err.response?.data?.message || "Something went wrong");
    }
  };

  // Whether current user may manage (resolve/delete) a given thread.
  const canManage = (thread) => {
    if (isTeacher) return true;
    const authorId = thread?.author?._id;
    return authorId && user?._id && authorId === user._id;
  };

  if (loading) return <Loading />;

  return (
    <div className="max-w-4xl mx-auto animate-fadeIn">
      <header className="flex items-center gap-4 mb-6">
        <div className="p-4 bg-violet-600 rounded-2xl text-white shadow-lg shadow-violet-500/30">
          <FaComments className="text-3xl" />
        </div>
        <div>
          <h2 className="text-2xl font-bold text-slate-900 dark:text-white font-spectral">
            Discussion Board
          </h2>
          <p className="text-slate-500 dark:text-slate-400 font-medium">
            Ask questions and help each other on {paperName}.
          </p>
        </div>
      </header>

      {/* New question form */}
      <form
        onSubmit={handleCreate}
        className="bg-white dark:bg-slate-900 p-6 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm mb-8"
      >
        <div className="flex items-center gap-2 mb-4 text-slate-900 dark:text-white font-bold">
          <FaPlus className="text-violet-600" />
          Ask a new question
        </div>
        <input
          type="text"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          placeholder="Question title"
          className="w-full mb-3 px-4 py-3 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-white placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-violet-500 transition-all"
        />
        <textarea
          value={body}
          onChange={(e) => setBody(e.target.value)}
          placeholder="Describe your question in detail..."
          rows={3}
          className="w-full mb-4 px-4 py-3 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-white placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-violet-500 transition-all resize-y"
        />
        <div className="flex justify-end">
          <button
            type="submit"
            disabled={posting}
            className="inline-flex items-center gap-2 px-6 py-3 bg-violet-600 hover:bg-violet-700 text-white font-bold rounded-xl shadow-lg shadow-violet-500/30 transition-all active:scale-95 disabled:opacity-60 disabled:cursor-not-allowed"
          >
            <FaPaperPlane />
            {posting ? "Posting..." : "Post Question"}
          </button>
        </div>
      </form>

      {/* Threads list */}
      <div className="space-y-4">
        {threads.length > 0 ? (
          threads.map((thread) => {
            const expanded = openId === thread._id;
            const replyCount = Array.isArray(thread.replies)
              ? thread.replies.length
              : 0;
            return (
              <div
                key={thread._id}
                className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm hover:shadow-md transition-all overflow-hidden"
              >
                {/* Thread header (click to expand) */}
                <button
                  onClick={() => openThreadById(thread._id)}
                  className="w-full text-left p-6 flex items-start justify-between gap-4"
                >
                  <div className="min-w-0">
                    <div className="flex items-center gap-2 flex-wrap mb-1">
                      <h3 className="font-bold text-lg text-slate-900 dark:text-white">
                        {thread.title}
                      </h3>
                      {thread.resolved && (
                        <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-emerald-100 dark:bg-emerald-900/30 text-emerald-600 dark:text-emerald-300 text-xs font-bold">
                          <FaCheckCircle /> Resolved
                        </span>
                      )}
                    </div>
                    <div className="flex items-center gap-3 flex-wrap">
                      <AuthorBadge author={thread.author} />
                      <span className="text-xs text-slate-400">
                        {formatDate(thread.createdAt)}
                      </span>
                      <span className="inline-flex items-center gap-1 text-xs font-semibold text-violet-600 dark:text-violet-400">
                        <FaReply /> {replyCount}{" "}
                        {replyCount === 1 ? "reply" : "replies"}
                      </span>
                    </div>
                  </div>
                  <span className="shrink-0 text-slate-400 mt-1">
                    {expanded ? <FaChevronUp /> : <FaChevronDown />}
                  </span>
                </button>

                {/* Expanded body */}
                {expanded && (
                  <div className="px-6 pb-6 border-t border-slate-100 dark:border-slate-800">
                    {threadLoading ? (
                      <Loading />
                    ) : openThread ? (
                      <div className="pt-4">
                        {/* Original post body */}
                        <p className="text-slate-700 dark:text-slate-300 whitespace-pre-wrap mb-4">
                          {openThread.body}
                        </p>

                        {/* Action buttons */}
                        <div className="flex items-center gap-2 mb-6">
                          {!openThread.resolved && canManage(openThread) && (
                            <button
                              onClick={() => handleResolve(openThread._id)}
                              className="inline-flex items-center gap-2 px-4 py-2 text-sm font-semibold text-emerald-600 dark:text-emerald-400 border border-emerald-200 dark:border-emerald-800 hover:bg-emerald-50 dark:hover:bg-emerald-900/20 rounded-xl transition-all"
                            >
                              <FaCheckCircle /> Mark Resolved
                            </button>
                          )}
                          {canManage(openThread) && (
                            <button
                              onClick={() => handleDelete(openThread._id)}
                              className="inline-flex items-center gap-2 px-4 py-2 text-sm font-semibold text-red-500 border border-red-200 dark:border-red-900 hover:bg-red-50 dark:hover:bg-red-900/20 rounded-xl transition-all"
                            >
                              <FaTrash /> Delete
                            </button>
                          )}
                        </div>

                        {/* Replies */}
                        <div className="space-y-3 mb-6">
                          {Array.isArray(openThread.replies) &&
                          openThread.replies.length > 0 ? (
                            openThread.replies.map((reply, idx) => (
                              <div
                                key={reply._id || idx}
                                className="p-4 rounded-xl bg-slate-50 dark:bg-slate-800/50 border border-slate-100 dark:border-slate-800"
                              >
                                <div className="flex items-center justify-between gap-2 mb-2">
                                  <AuthorBadge author={reply.author} />
                                  <span className="text-xs text-slate-400">
                                    {formatDate(reply.createdAt)}
                                  </span>
                                </div>
                                <p className="text-sm text-slate-700 dark:text-slate-300 whitespace-pre-wrap">
                                  {reply.body}
                                </p>
                              </div>
                            ))
                          ) : (
                            <p className="text-sm text-slate-400 dark:text-slate-600 italic">
                              No replies yet. Be the first to help!
                            </p>
                          )}
                        </div>

                        {/* Reply box */}
                        <div className="flex flex-col sm:flex-row gap-2">
                          <textarea
                            value={replyBody}
                            onChange={(e) => setReplyBody(e.target.value)}
                            placeholder="Write a reply..."
                            rows={2}
                            className="flex-1 px-4 py-3 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-violet-500 transition-all resize-y"
                          />
                          <button
                            onClick={() => handleReply(openThread._id)}
                            disabled={replying}
                            className="inline-flex items-center justify-center gap-2 px-5 py-3 bg-violet-600 hover:bg-violet-700 text-white font-bold rounded-xl shadow-lg shadow-violet-500/30 transition-all active:scale-95 disabled:opacity-60 disabled:cursor-not-allowed sm:self-start"
                          >
                            <FaReply />
                            {replying ? "Sending..." : "Reply"}
                          </button>
                        </div>
                      </div>
                    ) : (
                      <p className="pt-4 text-sm text-slate-400 dark:text-slate-600 italic">
                        Couldn't load this thread. Try again.
                      </p>
                    )}
                  </div>
                )}
              </div>
            );
          })
        ) : (
          <div className="text-center py-20 bg-slate-50 dark:bg-slate-900/50 rounded-3xl border-2 border-dashed border-slate-200 dark:border-slate-800">
            <div className="bg-slate-100 dark:bg-slate-800 w-20 h-20 rounded-full flex items-center justify-center mx-auto mb-6">
              <FaComments className="text-3xl text-slate-400" />
            </div>
            <h3 className="text-xl font-bold text-slate-900 dark:text-white mb-2">
              No discussions yet
            </h3>
            <p className="text-slate-500 dark:text-slate-400 max-w-sm mx-auto">
              Start the conversation by asking the first question above.
            </p>
          </div>
        )}
      </div>
    </div>
  );
}
