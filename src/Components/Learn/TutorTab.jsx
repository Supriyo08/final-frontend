import { useState, useEffect, useRef } from "react";
import axios from "../../config/api/axios";
import { toast } from "react-toastify";
import Loading from "../Layouts/Loading";
import {
  FaRobot,
  FaPaperPlane,
  FaUser,
  FaExclamationTriangle,
} from "react-icons/fa";

export default function TutorTab({ paperId, paperName, user }) {
  const [loading, setLoading] = useState(true);
  const [aiStatus, setAiStatus] = useState({ mock: false, model: "" });
  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState("");
  const [sending, setSending] = useState(false);

  const scrollRef = useRef(null);
  const endRef = useRef(null);

  // Load AI status + seed a friendly greeting.
  useEffect(() => {
    let active = true;
    (async () => {
      setLoading(true);
      try {
        const res = await axios.get("/ai/status");
        if (active) setAiStatus(res.data || { mock: false, model: "" });
      } catch (err) {
        // Treat any failure as "unknown / not mock" — never crash.
        if (active) setAiStatus({ mock: false, model: "" });
      } finally {
        if (active) {
          setMessages([
            {
              role: "assistant",
              content: `Hi! I'm your AI tutor for ${paperName}. Ask me anything about this paper's notes and course material, and I'll do my best to help.`,
            },
          ]);
          setLoading(false);
        }
      }
    })();
    return () => {
      active = false;
    };
  }, [paperId, paperName]);

  // Auto-scroll to newest message.
  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: "smooth", block: "end" });
  }, [messages, sending]);

  const handleSend = async (e) => {
    e?.preventDefault();
    const question = input.trim();
    if (!question || sending) return;

    // History is everything so far (excluding the seeded greeting is fine to
    // keep — it's harmless context). Map to {role, content} before we append.
    const history = messages.map((m) => ({ role: m.role, content: m.content }));

    const userMsg = { role: "user", content: question };
    setMessages((prev) => [...prev, userMsg]);
    setInput("");
    setSending(true);

    try {
      const res = await axios.post("/ai/tutor", {
        paperId,
        question,
        history,
      });
      const { answer, grounded } = res.data || {};
      setMessages((prev) => [
        ...prev,
        {
          role: "assistant",
          content: answer || "Sorry, I couldn't come up with an answer.",
          grounded: grounded !== false,
        },
      ]);
    } catch (err) {
      toast.error(err.response?.data?.message || "Something went wrong");
      setMessages((prev) => [
        ...prev,
        {
          role: "assistant",
          content:
            "Sorry, I ran into a problem answering that. Please try again.",
          grounded: true,
          error: true,
        },
      ]);
    } finally {
      setSending(false);
    }
  };

  if (loading) return <Loading />;

  return (
    <div className="max-w-4xl mx-auto animate-fadeIn">
      {/* Header */}
      <header className="flex items-center justify-between gap-4 mb-6">
        <div className="flex items-center gap-4">
          <div className="p-4 bg-violet-600 rounded-2xl text-white shadow-lg shadow-violet-500/30">
            <FaRobot className="text-3xl" />
          </div>
          <div>
            <h2 className="text-2xl font-bold text-slate-900 dark:text-white font-spectral">
              AI Tutor
            </h2>
            <p className="text-slate-500 dark:text-slate-400 font-medium">
              Grounded in {paperName}'s notes and material.
            </p>
          </div>
        </div>
        {aiStatus.mock && (
          <span
            title={aiStatus.model ? `Model: ${aiStatus.model}` : "Mock mode"}
            className="inline-flex items-center gap-2 px-3 py-1.5 bg-amber-100 dark:bg-amber-900/30 text-amber-700 dark:text-amber-400 text-xs font-bold rounded-full border border-amber-200 dark:border-amber-800 whitespace-nowrap"
          >
            <FaExclamationTriangle />
            AI mock mode
          </span>
        )}
      </header>

      {/* Chat panel */}
      <div className="bg-white dark:bg-slate-900 rounded-3xl border border-slate-200 dark:border-slate-800 shadow-sm flex flex-col overflow-hidden">
        {/* Message list */}
        <div
          ref={scrollRef}
          className="flex-1 overflow-y-auto p-4 sm:p-6 space-y-4 h-[55vh] min-h-[360px]"
        >
          {messages.map((msg, i) => {
            const isUser = msg.role === "user";
            return (
              <div
                key={i}
                className={`flex items-end gap-3 ${
                  isUser ? "justify-end" : "justify-start"
                }`}
              >
                {!isUser && (
                  <div className="flex-shrink-0 w-9 h-9 rounded-xl bg-violet-100 dark:bg-violet-900/30 text-violet-600 dark:text-violet-400 flex items-center justify-center">
                    <FaRobot />
                  </div>
                )}
                <div
                  className={`max-w-[80%] px-4 py-3 rounded-2xl text-sm leading-relaxed whitespace-pre-wrap break-words ${
                    isUser
                      ? "bg-violet-600 text-white rounded-br-md shadow-md shadow-violet-500/20"
                      : msg.error
                      ? "bg-red-50 dark:bg-red-900/20 text-red-600 dark:text-red-400 rounded-bl-md border border-red-100 dark:border-red-900/40"
                      : "bg-slate-100 dark:bg-slate-800 text-slate-800 dark:text-slate-100 rounded-bl-md"
                  }`}
                >
                  {msg.content}
                  {!isUser && msg.grounded === false && (
                    <span className="mt-2 flex items-center gap-1.5 text-xs font-semibold text-amber-600 dark:text-amber-400">
                      <FaExclamationTriangle className="text-[10px]" />
                      Not grounded in course notes — general knowledge.
                    </span>
                  )}
                </div>
                {isUser && (
                  <div className="flex-shrink-0 w-9 h-9 rounded-xl bg-slate-200 dark:bg-slate-700 text-slate-600 dark:text-slate-300 flex items-center justify-center">
                    <FaUser />
                  </div>
                )}
              </div>
            );
          })}

          {/* Typing indicator */}
          {sending && (
            <div className="flex items-end gap-3 justify-start">
              <div className="flex-shrink-0 w-9 h-9 rounded-xl bg-violet-100 dark:bg-violet-900/30 text-violet-600 dark:text-violet-400 flex items-center justify-center">
                <FaRobot />
              </div>
              <div className="px-4 py-3 rounded-2xl rounded-bl-md bg-slate-100 dark:bg-slate-800">
                <div className="flex items-center gap-1">
                  <span className="w-2 h-2 rounded-full bg-violet-400 animate-bounce [animation-delay:-0.3s]" />
                  <span className="w-2 h-2 rounded-full bg-violet-400 animate-bounce [animation-delay:-0.15s]" />
                  <span className="w-2 h-2 rounded-full bg-violet-400 animate-bounce" />
                </div>
              </div>
            </div>
          )}

          <div ref={endRef} />
        </div>

        {/* Input */}
        <form
          onSubmit={handleSend}
          className="flex items-center gap-3 p-4 border-t border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900/50"
        >
          <input
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder={`Ask about ${paperName}...`}
            disabled={sending}
            className="flex-1 px-4 py-3 rounded-xl bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-white placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-violet-500 disabled:opacity-60 transition-all"
          />
          <button
            type="submit"
            disabled={sending || !input.trim()}
            className="flex items-center gap-2 px-5 py-3 bg-violet-600 hover:bg-violet-700 text-white font-bold rounded-xl shadow-lg shadow-violet-500/30 transition-all active:scale-95 disabled:opacity-50 disabled:cursor-not-allowed disabled:active:scale-100"
          >
            <FaPaperPlane />
            <span className="hidden sm:inline">Send</span>
          </button>
        </form>
      </div>
    </div>
  );
}
