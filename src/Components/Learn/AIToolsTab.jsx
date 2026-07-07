import { useState, useEffect } from "react";
import axios from "../../config/api/axios";
import { toast } from "react-toastify";
import Loading from "../Layouts/Loading";
import {
  FaRobot,
  FaCalendarAlt,
  FaClock,
  FaLightbulb,
  FaBook,
  FaListUl,
  FaKey,
  FaShieldAlt,
  FaExclamationTriangle,
  FaCheckCircle,
  FaMagic,
} from "react-icons/fa";

export default function AIToolsTab({ paperId, paperName, user }) {
  const isTeacher = user?.userType === "staff";

  const [status, setStatus] = useState(null); // { mock }
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    (async () => {
      setLoading(true);
      try {
        const res = await axios.get("/ai/status");
        if (active) setStatus(res.data || {});
      } catch {
        // Treat any failure as unknown status; tools still render.
        if (active) setStatus({});
      } finally {
        if (active) setLoading(false);
      }
    })();
    return () => {
      active = false;
    };
  }, [paperId]);

  if (loading) return <Loading />;

  const isMock = !!status?.mock;

  return (
    <div className="animate-fadeIn space-y-6">
      {/* Header */}
      <div className="flex items-center gap-3">
        <div className="w-11 h-11 bg-violet-100 dark:bg-violet-900/30 rounded-xl flex items-center justify-center text-violet-600 dark:text-violet-400">
          <FaRobot className="text-xl" />
        </div>
        <div className="flex-1">
          <div className="flex items-center gap-2 flex-wrap">
            <h2 className="text-2xl font-bold text-slate-900 dark:text-white font-spectral">
              AI Study Tools
            </h2>
            {isMock && (
              <span className="inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wide bg-amber-100 dark:bg-amber-900/30 text-amber-700 dark:text-amber-400 px-2.5 py-1 rounded-full">
                <FaMagic className="text-[10px]" /> AI mock mode
              </span>
            )}
          </div>
          <p className="text-slate-500 dark:text-slate-400 text-sm">
            {paperName} · Generate study plans, lecture notes
            {isTeacher ? ", and check originality" : ""}.
          </p>
        </div>
      </div>

      <StudyPlanPanel paperId={paperId} />
      <LectureNotesPanel />
      {isTeacher && <OriginalityPanel />}
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Panel shell                                                         */
/* ------------------------------------------------------------------ */

function PanelCard({ icon, title, subtitle, children }) {
  return (
    <div className="bg-white dark:bg-slate-900 p-6 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm space-y-5">
      <div className="flex items-center gap-3">
        <div className="w-10 h-10 bg-violet-100 dark:bg-violet-900/30 rounded-xl flex items-center justify-center text-violet-600 dark:text-violet-400 shrink-0">
          {icon}
        </div>
        <div>
          <h3 className="text-lg font-bold text-slate-900 dark:text-white">
            {title}
          </h3>
          {subtitle && (
            <p className="text-sm text-slate-500 dark:text-slate-400">
              {subtitle}
            </p>
          )}
        </div>
      </div>
      {children}
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* 1) Study Plan Generator                                             */
/* ------------------------------------------------------------------ */

function StudyPlanPanel({ paperId }) {
  const [days, setDays] = useState(7);
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState(null); // { plan:[], tips:[], mock }

  const generate = async () => {
    const numDays = Number(days);
    if (!numDays || numDays < 1) {
      toast.error("Enter a valid number of days");
      return;
    }
    setLoading(true);
    try {
      const res = await axios.post("/ai/study-plan", {
        paperId,
        days: numDays,
      });
      setResult(res.data || {});
      toast.success(
        res.data?.mock ? "Study plan ready (mock)" : "Study plan ready"
      );
    } catch (err) {
      toast.error(err.response?.data?.message || "Something went wrong");
    } finally {
      setLoading(false);
    }
  };

  const plan = Array.isArray(result?.plan) ? result.plan : [];
  const tips = Array.isArray(result?.tips) ? result.tips : [];

  return (
    <PanelCard
      icon={<FaCalendarAlt className="text-lg" />}
      title="Study Plan Generator"
      subtitle="Build a day-by-day study schedule for this paper."
    >
      <div className="flex flex-col sm:flex-row sm:items-end gap-3">
        <div className="sm:w-40">
          <label className="block text-xs font-semibold text-slate-500 dark:text-slate-400 mb-1.5">
            Number of days
          </label>
          <input
            type="number"
            min={1}
            max={90}
            value={days}
            onChange={(e) => setDays(e.target.value)}
            className="w-full px-4 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-violet-500 transition-all"
          />
        </div>
        <button
          onClick={generate}
          disabled={loading}
          className="flex items-center justify-center gap-2 px-6 py-2.5 bg-violet-600 hover:bg-violet-700 disabled:opacity-60 text-white font-bold rounded-xl shadow-lg shadow-violet-500/30 transition-all active:scale-95"
        >
          <FaMagic />
          {loading ? "Generating…" : "Generate"}
        </button>
      </div>

      {loading ? (
        <Loading />
      ) : result ? (
        plan.length > 0 || tips.length > 0 ? (
          <div className="space-y-4">
            {plan.length > 0 && (
              <div className="space-y-3">
                {plan.map((d, i) => (
                  <div
                    key={i}
                    className="p-4 rounded-2xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-800/40"
                  >
                    <div className="flex items-center justify-between gap-3 mb-2">
                      <div className="flex items-center gap-2.5">
                        <span className="inline-flex items-center justify-center w-9 h-9 shrink-0 rounded-lg bg-violet-600 text-white text-sm font-bold">
                          {d.day ?? i + 1}
                        </span>
                        <p className="font-bold text-slate-900 dark:text-white">
                          {d.focus || `Day ${d.day ?? i + 1}`}
                        </p>
                      </div>
                      {(d.estimatedHours || d.estimatedHours === 0) && (
                        <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-500 dark:text-slate-400 whitespace-nowrap">
                          <FaClock className="text-violet-500" />
                          {d.estimatedHours}{" "}
                          {Number(d.estimatedHours) === 1 ? "hr" : "hrs"}
                        </span>
                      )}
                    </div>
                    {Array.isArray(d.tasks) && d.tasks.length > 0 && (
                      <ul className="space-y-1.5 pl-0 sm:pl-11">
                        {d.tasks.map((t, ti) => (
                          <li
                            key={ti}
                            className="text-sm text-slate-600 dark:text-slate-300 pl-4 relative before:content-['•'] before:absolute before:left-1 before:text-violet-500"
                          >
                            {t}
                          </li>
                        ))}
                      </ul>
                    )}
                  </div>
                ))}
              </div>
            )}

            {tips.length > 0 && (
              <div className="bg-violet-50 dark:bg-violet-900/20 border border-violet-100 dark:border-violet-800/40 rounded-2xl p-4">
                <p className="flex items-center gap-2 text-sm font-bold text-violet-700 dark:text-violet-300 mb-2">
                  <FaLightbulb /> Study Tips
                </p>
                <ul className="space-y-1.5">
                  {tips.map((tip, i) => (
                    <li
                      key={i}
                      className="text-sm text-slate-600 dark:text-slate-300 pl-4 relative before:content-['•'] before:absolute before:left-1 before:text-violet-500"
                    >
                      {tip}
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </div>
        ) : (
          <p className="text-sm text-slate-400 dark:text-slate-600 italic text-center py-6">
            No plan was returned. Try again.
          </p>
        )
      ) : null}
    </PanelCard>
  );
}

/* ------------------------------------------------------------------ */
/* 2) Lecture Notes Generator                                          */
/* ------------------------------------------------------------------ */

function LectureNotesPanel() {
  const [topic, setTopic] = useState("");
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState(null); // { title, sections, summary, keyTerms, mock }

  const generate = async () => {
    if (!topic.trim()) {
      toast.error("Enter a topic first");
      return;
    }
    setLoading(true);
    try {
      const res = await axios.post("/ai/lecture-notes", {
        topic: topic.trim(),
      });
      setResult(res.data || {});
      toast.success(
        res.data?.mock ? "Lecture notes ready (mock)" : "Lecture notes ready"
      );
    } catch (err) {
      toast.error(err.response?.data?.message || "Something went wrong");
    } finally {
      setLoading(false);
    }
  };

  const sections = Array.isArray(result?.sections) ? result.sections : [];
  const keyTerms = Array.isArray(result?.keyTerms) ? result.keyTerms : [];

  return (
    <PanelCard
      icon={<FaBook className="text-lg" />}
      title="Lecture Notes Generator"
      subtitle="Turn any topic into structured, revision-ready notes."
    >
      <div className="space-y-3">
        <input
          type="text"
          value={topic}
          onChange={(e) => setTopic(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === "Enter") generate();
          }}
          placeholder="e.g. Process Scheduling in Operating Systems"
          className="w-full px-4 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-violet-500 transition-all"
        />
        <button
          onClick={generate}
          disabled={loading}
          className="flex items-center justify-center gap-2 px-6 py-2.5 bg-violet-600 hover:bg-violet-700 disabled:opacity-60 text-white font-bold rounded-xl shadow-lg shadow-violet-500/30 transition-all active:scale-95"
        >
          <FaMagic />
          {loading ? "Generating…" : "Generate"}
        </button>
      </div>

      {loading ? (
        <Loading />
      ) : result ? (
        <div className="space-y-5">
          {result.title && (
            <h4 className="text-xl font-bold text-slate-900 dark:text-white font-spectral">
              {result.title}
            </h4>
          )}

          {sections.length > 0 && (
            <div className="space-y-4">
              {sections.map((sec, i) => (
                <div key={i}>
                  <p className="flex items-center gap-2 font-bold text-slate-900 dark:text-white mb-2">
                    <FaListUl className="text-violet-500 text-sm" />
                    {sec.heading || `Section ${i + 1}`}
                  </p>
                  {Array.isArray(sec.points) && sec.points.length > 0 && (
                    <ul className="space-y-1.5 pl-1">
                      {sec.points.map((p, pi) => (
                        <li
                          key={pi}
                          className="text-sm text-slate-600 dark:text-slate-300 pl-4 relative before:content-['•'] before:absolute before:left-1 before:text-violet-500"
                        >
                          {p}
                        </li>
                      ))}
                    </ul>
                  )}
                </div>
              ))}
            </div>
          )}

          {keyTerms.length > 0 && (
            <div>
              <p className="flex items-center gap-2 font-bold text-slate-900 dark:text-white mb-2">
                <FaKey className="text-violet-500 text-sm" /> Key Terms
              </p>
              <dl className="space-y-2">
                {keyTerms.map((kt, i) => (
                  <div
                    key={i}
                    className="p-3 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-800/40"
                  >
                    <dt className="font-bold text-sm text-violet-700 dark:text-violet-300">
                      {kt.term}
                    </dt>
                    <dd className="text-sm text-slate-600 dark:text-slate-300 mt-0.5">
                      {kt.definition}
                    </dd>
                  </div>
                ))}
              </dl>
            </div>
          )}

          {result.summary && (
            <div className="bg-violet-50 dark:bg-violet-900/20 border border-violet-100 dark:border-violet-800/40 rounded-2xl p-4">
              <p className="flex items-center gap-2 text-sm font-bold text-violet-700 dark:text-violet-300 mb-1.5">
                <FaLightbulb /> Summary
              </p>
              <p className="text-sm text-slate-600 dark:text-slate-300 whitespace-pre-wrap">
                {result.summary}
              </p>
            </div>
          )}

          {!result.title &&
            sections.length === 0 &&
            keyTerms.length === 0 &&
            !result.summary && (
              <p className="text-sm text-slate-400 dark:text-slate-600 italic text-center py-6">
                No notes were returned. Try a different topic.
              </p>
            )}
        </div>
      ) : null}
    </PanelCard>
  );
}

/* ------------------------------------------------------------------ */
/* 3) Originality Check (teacher only)                                 */
/* ------------------------------------------------------------------ */

const CONCERN_STYLES = {
  low: {
    badge:
      "bg-emerald-100 dark:bg-emerald-900/30 text-emerald-700 dark:text-emerald-300",
    bar: "bg-emerald-500",
    icon: <FaCheckCircle />,
  },
  medium: {
    badge:
      "bg-amber-100 dark:bg-amber-900/30 text-amber-700 dark:text-amber-300",
    bar: "bg-amber-500",
    icon: <FaExclamationTriangle />,
  },
  high: {
    badge: "bg-red-100 dark:bg-red-900/30 text-red-700 dark:text-red-300",
    bar: "bg-red-500",
    icon: <FaExclamationTriangle />,
  },
};

function OriginalityPanel() {
  const [text, setText] = useState("");
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState(null); // { aiWrittenLikelihood, concernLevel, signals, assessment, disclaimer, mock }

  const check = async () => {
    if (!text.trim()) {
      toast.error("Paste some text to check");
      return;
    }
    setLoading(true);
    try {
      const res = await axios.post("/ai/plagiarism", { text: text.trim() });
      setResult(res.data || {});
      toast.success(
        res.data?.mock ? "Check complete (mock)" : "Check complete"
      );
    } catch (err) {
      toast.error(err.response?.data?.message || "Something went wrong");
    } finally {
      setLoading(false);
    }
  };

  const concern = String(result?.concernLevel || "").toLowerCase();
  const style = CONCERN_STYLES[concern] || CONCERN_STYLES.low;
  const signals = Array.isArray(result?.signals) ? result.signals : [];

  // Normalise likelihood to a 0–100 percentage for the bar.
  const rawLikelihood = result?.aiWrittenLikelihood;
  const likelihoodNum =
    typeof rawLikelihood === "number" ? rawLikelihood : Number(rawLikelihood);
  const hasLikelihood = Number.isFinite(likelihoodNum);
  const pct = hasLikelihood
    ? Math.max(0, Math.min(100, likelihoodNum <= 1 ? likelihoodNum * 100 : likelihoodNum))
    : 0;

  return (
    <PanelCard
      icon={<FaShieldAlt className="text-lg" />}
      title="Originality Check"
      subtitle="Estimate how likely a passage was written by AI. For guidance only."
    >
      <div className="space-y-3">
        <textarea
          rows={5}
          value={text}
          onChange={(e) => setText(e.target.value)}
          placeholder="Paste the student's text here…"
          className="w-full px-4 py-3 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-violet-500 transition-all resize-y"
        />
        <button
          onClick={check}
          disabled={loading}
          className="flex items-center justify-center gap-2 px-6 py-2.5 bg-violet-600 hover:bg-violet-700 disabled:opacity-60 text-white font-bold rounded-xl shadow-lg shadow-violet-500/30 transition-all active:scale-95"
        >
          <FaShieldAlt />
          {loading ? "Checking…" : "Check originality"}
        </button>
      </div>

      {loading ? (
        <Loading />
      ) : result ? (
        <div className="space-y-4">
          {/* Likelihood bar + concern badge */}
          <div className="p-4 rounded-2xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-800/40 space-y-3">
            <div className="flex items-center justify-between gap-3">
              <p className="text-sm font-semibold text-slate-600 dark:text-slate-300">
                AI-written likelihood
              </p>
              {result.concernLevel && (
                <span
                  className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold ${style.badge}`}
                >
                  {style.icon}
                  {String(result.concernLevel).toUpperCase()} CONCERN
                </span>
              )}
            </div>

            {hasLikelihood && (
              <>
                <div className="flex items-center gap-3">
                  <div className="flex-1 h-3 rounded-full bg-slate-200 dark:bg-slate-700 overflow-hidden">
                    <div
                      className={`h-full rounded-full transition-all ${style.bar}`}
                      style={{ width: `${pct}%` }}
                    />
                  </div>
                  <span className="text-sm font-bold text-slate-900 dark:text-white w-12 text-right">
                    {Math.round(pct)}%
                  </span>
                </div>
              </>
            )}

            {result.assessment && (
              <p className="text-sm text-slate-600 dark:text-slate-300">
                {result.assessment}
              </p>
            )}
          </div>

          {signals.length > 0 && (
            <div>
              <p className="text-sm font-bold text-slate-900 dark:text-white mb-2">
                Signals detected
              </p>
              <ul className="space-y-1.5">
                {signals.map((s, i) => (
                  <li
                    key={i}
                    className="text-sm text-slate-600 dark:text-slate-300 pl-4 relative before:content-['•'] before:absolute before:left-1 before:text-violet-500"
                  >
                    {s}
                  </li>
                ))}
              </ul>
            </div>
          )}

          {result.disclaimer && (
            <div className="flex items-start gap-2 bg-amber-50 dark:bg-amber-900/20 border border-amber-100 dark:border-amber-800/40 rounded-2xl p-4">
              <FaExclamationTriangle className="text-amber-500 shrink-0 mt-0.5" />
              <p className="text-xs text-amber-800 dark:text-amber-300 leading-relaxed">
                {result.disclaimer}
              </p>
            </div>
          )}
        </div>
      ) : null}
    </PanelCard>
  );
}
