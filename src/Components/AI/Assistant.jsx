import { useState, useEffect, useContext, useRef } from "react";
import axios from "../../config/api/axios";
import UserContext from "../../Hooks/UserContext";
import { toast } from "react-toastify";
import { FaRobot, FaPaperPlane, FaUser, FaLightbulb } from "react-icons/fa";
import { PiSpinnerGapBold } from "react-icons/pi";

const SUGGESTIONS = [
  "Explain binary search",
  "Give me study tips",
  "Quiz me on OS",
  "Summarize the OSI model",
];

const Assistant = () => {
  const { user } = useContext(UserContext);
  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState("");
  const [sending, setSending] = useState(false);
  const [mock, setMock] = useState(false);
  const [statusLoaded, setStatusLoaded] = useState(false);
  const scrollRef = useRef(null);

  useEffect(() => {
    const fetchStatus = async () => {
      try {
        const response = await axios.get("/ai/status");
        setMock(!!response.data?.mock);
      } catch (err) {
        // Treat status failure gracefully — assistant still usable
        console.error("AI status failed", err);
      } finally {
        setStatusLoaded(true);
      }
    };
    fetchStatus();
  }, []);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages, sending]);

  const sendMessage = async (text) => {
    const question = (text ?? input).trim();
    if (!question || sending) return;

    const history = messages.map((m) => ({ role: m.role, content: m.content }));
    const nextMessages = [...messages, { role: "user", content: question }];
    setMessages(nextMessages);
    setInput("");
    setSending(true);

    try {
      const response = await axios.post("/ai/tutor", { question, history });
      const answer =
        response.data?.answer || "I couldn't come up with an answer. Try rephrasing your question.";
      if (typeof response.data?.mock === "boolean") setMock(response.data.mock);
      setMessages((prev) => [...prev, { role: "assistant", content: answer }]);
    } catch (err) {
      toast.error(err.response?.data?.message || "Something went wrong");
      setMessages((prev) => [
        ...prev,
        {
          role: "assistant",
          content: "Sorry, I ran into a problem answering that. Please try again.",
        },
      ]);
    } finally {
      setSending(false);
    }
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    sendMessage();
  };

  const handleKeyDown = (e) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      sendMessage();
    }
  };

  return (
    <div className="flex flex-col h-[calc(100vh-8rem)] max-w-4xl mx-auto animate-fadeIn">
      {/* Header */}
      <header className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
        <div className="flex items-center gap-4">
          <div className="p-4 bg-violet-600 rounded-2xl text-white shadow-lg shadow-violet-500/30">
            <FaRobot className="text-3xl" />
          </div>
          <div>
            <h2 className="text-3xl font-bold text-slate-900 dark:text-white font-spectral">
              AI Study Assistant
            </h2>
            <p className="text-slate-500 dark:text-slate-400 font-medium">
              Ask anything — concepts, study plans, quick quizzes.
            </p>
          </div>
        </div>
        {statusLoaded && mock && (
          <span className="inline-flex items-center gap-2 self-start sm:self-center px-4 py-2 bg-amber-100 dark:bg-amber-900/30 text-amber-700 dark:text-amber-400 text-xs font-bold rounded-full">
            <FaLightbulb />
            AI mock mode
          </span>
        )}
      </header>

      {/* Chat panel */}
      <div className="flex-1 flex flex-col min-h-0 bg-white dark:bg-slate-900 rounded-3xl border border-slate-200 dark:border-slate-800 shadow-sm overflow-hidden">
        {/* Messages */}
        <div ref={scrollRef} className="flex-1 overflow-y-auto p-4 sm:p-6 space-y-6">
          {messages.length === 0 ? (
            <div className="h-full flex flex-col items-center justify-center text-center py-10">
              <div className="w-20 h-20 bg-violet-100 dark:bg-violet-900/30 rounded-full flex items-center justify-center text-violet-600 dark:text-violet-400 mb-6">
                <FaRobot className="text-4xl" />
              </div>
              <h3 className="text-xl font-bold text-slate-900 dark:text-white mb-2">
                {user?.name ? `Hi ${user.name}, how can I help?` : "How can I help you study?"}
              </h3>
              <p className="text-slate-500 dark:text-slate-400 max-w-sm mx-auto mb-8">
                Start a conversation or pick one of the prompts below.
              </p>
              <div className="flex flex-wrap items-center justify-center gap-3">
                {SUGGESTIONS.map((s) => (
                  <button
                    key={s}
                    onClick={() => sendMessage(s)}
                    disabled={sending}
                    className="px-4 py-2 bg-violet-50 dark:bg-violet-900/20 text-violet-700 dark:text-violet-300 text-sm font-semibold rounded-full border border-violet-100 dark:border-violet-800 hover:bg-violet-100 dark:hover:bg-violet-900/40 hover:border-violet-300 dark:hover:border-violet-700 transition-all disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    {s}
                  </button>
                ))}
              </div>
            </div>
          ) : (
            messages.map((m, i) => (
              <div
                key={i}
                className={`flex items-start gap-3 ${
                  m.role === "user" ? "flex-row-reverse" : "flex-row"
                }`}
              >
                <div
                  className={`w-10 h-10 shrink-0 rounded-xl flex items-center justify-center text-white shadow-sm ${
                    m.role === "user" ? "bg-slate-700 dark:bg-slate-600" : "bg-violet-600"
                  }`}
                >
                  {m.role === "user" ? <FaUser /> : <FaRobot />}
                </div>
                <div
                  className={`max-w-[80%] px-4 py-3 rounded-2xl whitespace-pre-wrap break-words leading-relaxed ${
                    m.role === "user"
                      ? "bg-violet-600 text-white rounded-tr-sm"
                      : "bg-slate-100 dark:bg-slate-800 text-slate-800 dark:text-slate-100 rounded-tl-sm"
                  }`}
                >
                  {m.content}
                </div>
              </div>
            ))
          )}

          {sending && (
            <div className="flex items-start gap-3">
              <div className="w-10 h-10 shrink-0 rounded-xl flex items-center justify-center text-white bg-violet-600 shadow-sm">
                <FaRobot />
              </div>
              <div className="px-4 py-3 rounded-2xl rounded-tl-sm bg-slate-100 dark:bg-slate-800 flex items-center gap-2 text-slate-500 dark:text-slate-400">
                <PiSpinnerGapBold className="text-xl text-violet-600 animate-spin" />
                <span className="text-sm font-medium animate-pulse">Thinking...</span>
              </div>
            </div>
          )}
        </div>

        {/* Suggestion chips row (persistent when chat has started) */}
        {messages.length > 0 && (
          <div className="px-4 sm:px-6 pt-3 flex flex-wrap gap-2 border-t border-slate-100 dark:border-slate-800">
            {SUGGESTIONS.map((s) => (
              <button
                key={s}
                onClick={() => sendMessage(s)}
                disabled={sending}
                className="px-3 py-1.5 bg-violet-50 dark:bg-violet-900/20 text-violet-700 dark:text-violet-300 text-xs font-semibold rounded-full border border-violet-100 dark:border-violet-800 hover:bg-violet-100 dark:hover:bg-violet-900/40 transition-all disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {s}
              </button>
            ))}
          </div>
        )}

        {/* Input */}
        <form
          onSubmit={handleSubmit}
          className="p-4 sm:p-6 flex items-end gap-3 border-t border-slate-100 dark:border-slate-800"
        >
          <textarea
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={handleKeyDown}
            rows={1}
            placeholder="Ask your study question..."
            className="flex-1 resize-none max-h-40 px-4 py-3 bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-white placeholder-slate-400 dark:placeholder-slate-500 rounded-xl border border-slate-200 dark:border-slate-700 focus:outline-none focus:ring-2 focus:ring-violet-500 focus:border-transparent transition-all"
          />
          <button
            type="submit"
            disabled={sending || !input.trim()}
            className="flex items-center justify-center gap-2 px-6 py-3 bg-violet-600 hover:bg-violet-700 text-white font-bold rounded-xl shadow-lg shadow-violet-500/30 transition-all active:scale-95 disabled:opacity-50 disabled:cursor-not-allowed disabled:active:scale-100"
          >
            {sending ? (
              <PiSpinnerGapBold className="text-xl animate-spin" />
            ) : (
              <FaPaperPlane className="text-lg" />
            )}
            <span className="hidden sm:inline">Send</span>
          </button>
        </form>
      </div>
    </div>
  );
};

export default Assistant;
