import { useState, useEffect } from "react";
import axios from "../../config/api/axios";
import { toast } from "react-toastify";
import Loading from "../Layouts/Loading";
import {
  FaQuestionCircle,
  FaPlus,
  FaTrash,
  FaRobot,
  FaCheckCircle,
  FaTimesCircle,
  FaUsers,
  FaClock,
  FaChevronLeft,
  FaPaperPlane,
  FaMagic,
} from "react-icons/fa";

const emptyQuestion = () => ({
  question: "",
  options: ["", "", "", ""],
  correctIndex: 0,
  marks: 1,
});

export default function QuizzesTab({ paperId, paperName, user }) {
  const isTeacher = user?.userType === "staff";
  const isStudent = user?.userType === "student";

  const [quizzes, setQuizzes] = useState([]);
  const [loading, setLoading] = useState(true);

  const fetchQuizzes = async () => {
    try {
      const res = await axios.get(`/quizzes/paper/${paperId}`);
      setQuizzes(Array.isArray(res.data) ? res.data : []);
    } catch (err) {
      // Any error (incl. 404) => empty list, never crash.
      setQuizzes([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    setLoading(true);
    fetchQuizzes();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [paperId]);

  if (loading) return <Loading />;

  return (
    <div className="animate-fadeIn space-y-8">
      {isTeacher && (
        <QuizBuilder paperId={paperId} paperName={paperName} onCreated={fetchQuizzes} />
      )}

      <QuizList
        quizzes={quizzes}
        isTeacher={isTeacher}
        isStudent={isStudent}
        onChanged={fetchQuizzes}
      />
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Teacher: Quiz builder                                              */
/* ------------------------------------------------------------------ */

function QuizBuilder({ paperId, paperName, onCreated }) {
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [timeLimit, setTimeLimit] = useState(15);
  const [questions, setQuestions] = useState([emptyQuestion()]);
  const [publishing, setPublishing] = useState(false);

  // AI generation controls
  const [aiOpen, setAiOpen] = useState(false);
  const [numQuestions, setNumQuestions] = useState(5);
  const [difficulty, setDifficulty] = useState("medium");
  const [generating, setGenerating] = useState(false);

  const updateQuestion = (qi, patch) => {
    setQuestions((prev) =>
      prev.map((q, i) => (i === qi ? { ...q, ...patch } : q))
    );
  };

  const updateOption = (qi, oi, value) => {
    setQuestions((prev) =>
      prev.map((q, i) =>
        i === qi
          ? { ...q, options: q.options.map((o, j) => (j === oi ? value : o)) }
          : q
      )
    );
  };

  const addQuestion = () => setQuestions((prev) => [...prev, emptyQuestion()]);

  const removeQuestion = (qi) =>
    setQuestions((prev) =>
      prev.length > 1 ? prev.filter((_, i) => i !== qi) : prev
    );

  const handleGenerate = async () => {
    setGenerating(true);
    try {
      const res = await axios.post("/ai/quiz/generate", {
        paperId,
        numQuestions,
        difficulty,
      });
      const generated = Array.isArray(res.data?.questions)
        ? res.data.questions
        : [];
      if (!generated.length) {
        toast.error("AI returned no questions. Try again.");
        return;
      }
      // Normalise into builder rows (drop explanation, keep 4 options).
      const rows = generated.map((q) => {
        const opts = Array.isArray(q.options) ? q.options.slice(0, 4) : [];
        while (opts.length < 4) opts.push("");
        return {
          question: q.question || "",
          options: opts,
          correctIndex:
            typeof q.correctIndex === "number" &&
            q.correctIndex >= 0 &&
            q.correctIndex <= 3
              ? q.correctIndex
              : 0,
          marks: typeof q.marks === "number" && q.marks > 0 ? q.marks : 1,
        };
      });
      setQuestions(rows);
      setAiOpen(false);
      toast.success(`Generated ${rows.length} questions with AI!`);
    } catch (err) {
      toast.error(err.response?.data?.message || "Something went wrong");
    } finally {
      setGenerating(false);
    }
  };

  const validate = () => {
    if (!title.trim()) {
      toast.error("Please add a quiz title.");
      return false;
    }
    for (let i = 0; i < questions.length; i++) {
      const q = questions[i];
      if (!q.question.trim()) {
        toast.error(`Question ${i + 1} is empty.`);
        return false;
      }
      if (q.options.some((o) => !o.trim())) {
        toast.error(`Fill all 4 options for question ${i + 1}.`);
        return false;
      }
    }
    return true;
  };

  const handlePublish = async () => {
    if (!validate()) return;
    setPublishing(true);
    try {
      await axios.post("/quizzes", {
        paper: paperId,
        title: title.trim(),
        description: description.trim(),
        timeLimit: Number(timeLimit) || 0,
        published: true,
        questions: questions.map((q) => ({
          question: q.question.trim(),
          options: q.options.map((o) => o.trim()),
          correctIndex: q.correctIndex,
          marks: Number(q.marks) || 1,
        })),
      });
      toast.success("Quiz published!");
      // Reset builder
      setTitle("");
      setDescription("");
      setTimeLimit(15);
      setQuestions([emptyQuestion()]);
      onCreated?.();
    } catch (err) {
      toast.error(err.response?.data?.message || "Something went wrong");
    } finally {
      setPublishing(false);
    }
  };

  return (
    <div className="bg-white dark:bg-slate-900 p-6 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
        <div className="flex items-center gap-3">
          <div className="w-11 h-11 bg-violet-100 dark:bg-violet-900/30 rounded-xl flex items-center justify-center text-violet-600 dark:text-violet-400">
            <FaPlus className="text-lg" />
          </div>
          <div>
            <h3 className="text-xl font-bold text-slate-900 dark:text-white">
              Build a Quiz
            </h3>
            <p className="text-sm text-slate-500 dark:text-slate-400">
              Create questions manually or let AI draft them for {paperName}.
            </p>
          </div>
        </div>
        <button
          onClick={() => setAiOpen((v) => !v)}
          className="flex items-center gap-2 px-5 py-2.5 bg-gradient-to-br from-violet-600 to-indigo-700 hover:from-violet-700 hover:to-indigo-800 text-white font-bold rounded-xl shadow-lg shadow-violet-500/30 transition-all active:scale-95"
        >
          <FaRobot />
          Generate with AI
        </button>
      </div>

      {/* AI generation panel */}
      {aiOpen && (
        <div className="mb-6 p-5 rounded-2xl border border-violet-200 dark:border-violet-900/50 bg-violet-50 dark:bg-violet-900/10">
          <div className="flex items-center gap-2 mb-4 text-violet-700 dark:text-violet-300 font-bold">
            <FaMagic /> AI Question Generator
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div>
              <label className="block text-xs font-semibold text-slate-500 dark:text-slate-400 mb-1.5">
                Number of questions
              </label>
              <input
                type="number"
                min={1}
                max={20}
                value={numQuestions}
                onChange={(e) => setNumQuestions(Number(e.target.value))}
                className="w-full px-4 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white focus:ring-2 focus:ring-violet-500 focus:outline-none"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-500 dark:text-slate-400 mb-1.5">
                Difficulty
              </label>
              <select
                value={difficulty}
                onChange={(e) => setDifficulty(e.target.value)}
                className="w-full px-4 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white focus:ring-2 focus:ring-violet-500 focus:outline-none"
              >
                <option value="easy">Easy</option>
                <option value="medium">Medium</option>
                <option value="hard">Hard</option>
              </select>
            </div>
            <div className="flex items-end">
              <button
                onClick={handleGenerate}
                disabled={generating}
                className="w-full flex items-center justify-center gap-2 px-5 py-2.5 bg-violet-600 hover:bg-violet-700 disabled:opacity-60 text-white font-bold rounded-xl transition-all active:scale-95"
              >
                {generating ? "Generating…" : "Generate"}
              </button>
            </div>
          </div>
          <p className="mt-3 text-xs text-slate-500 dark:text-slate-400">
            Generated questions will fill the builder below — you can still edit
            them before publishing.
          </p>
        </div>
      )}

      {/* Quiz meta */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
        <div className="md:col-span-2">
          <label className="block text-xs font-semibold text-slate-500 dark:text-slate-400 mb-1.5">
            Quiz title
          </label>
          <input
            type="text"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="e.g. Chapter 3 — Process Scheduling"
            className="w-full px-4 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white focus:ring-2 focus:ring-violet-500 focus:outline-none"
          />
        </div>
        <div>
          <label className="block text-xs font-semibold text-slate-500 dark:text-slate-400 mb-1.5">
            Time limit (min)
          </label>
          <input
            type="number"
            min={0}
            value={timeLimit}
            onChange={(e) => setTimeLimit(e.target.value)}
            className="w-full px-4 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white focus:ring-2 focus:ring-violet-500 focus:outline-none"
          />
        </div>
        <div className="md:col-span-3">
          <label className="block text-xs font-semibold text-slate-500 dark:text-slate-400 mb-1.5">
            Description <span className="font-normal">(optional)</span>
          </label>
          <input
            type="text"
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="A short summary of what this quiz covers"
            className="w-full px-4 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white focus:ring-2 focus:ring-violet-500 focus:outline-none"
          />
        </div>
      </div>

      {/* Question rows */}
      <div className="space-y-5">
        {questions.map((q, qi) => (
          <div
            key={qi}
            className="p-5 rounded-2xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-800/40"
          >
            <div className="flex items-start justify-between gap-3 mb-3">
              <span className="inline-flex items-center justify-center w-8 h-8 shrink-0 rounded-lg bg-violet-600 text-white text-sm font-bold">
                {qi + 1}
              </span>
              <input
                type="text"
                value={q.question}
                onChange={(e) =>
                  updateQuestion(qi, { question: e.target.value })
                }
                placeholder="Enter the question"
                className="flex-1 px-4 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white focus:ring-2 focus:ring-violet-500 focus:outline-none"
              />
              <button
                onClick={() => removeQuestion(qi)}
                disabled={questions.length === 1}
                className="p-2.5 text-red-400 hover:text-red-600 hover:bg-red-50 dark:hover:bg-red-900/20 rounded-xl transition-all disabled:opacity-40"
                title="Remove question"
              >
                <FaTrash />
              </button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pl-0 sm:pl-11">
              {q.options.map((opt, oi) => (
                <label
                  key={oi}
                  className={`flex items-center gap-3 px-3 py-2 rounded-xl border transition-all cursor-pointer ${
                    q.correctIndex === oi
                      ? "border-violet-500 bg-violet-50 dark:bg-violet-900/20"
                      : "border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800"
                  }`}
                >
                  <input
                    type="radio"
                    name={`correct-${qi}`}
                    checked={q.correctIndex === oi}
                    onChange={() => updateQuestion(qi, { correctIndex: oi })}
                    className="accent-violet-600 w-4 h-4 shrink-0"
                  />
                  <input
                    type="text"
                    value={opt}
                    onChange={(e) => updateOption(qi, oi, e.target.value)}
                    placeholder={`Option ${oi + 1}`}
                    className="flex-1 bg-transparent text-sm text-slate-900 dark:text-white focus:outline-none"
                  />
                </label>
              ))}
            </div>

            <div className="flex items-center gap-2 mt-3 pl-0 sm:pl-11">
              <span className="text-xs font-semibold text-slate-500 dark:text-slate-400">
                Marks
              </span>
              <input
                type="number"
                min={1}
                value={q.marks}
                onChange={(e) =>
                  updateQuestion(qi, { marks: Number(e.target.value) })
                }
                className="w-20 px-3 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white text-sm focus:ring-2 focus:ring-violet-500 focus:outline-none"
              />
              <span className="text-xs text-slate-400 ml-auto">
                Tick the radio next to the correct option
              </span>
            </div>
          </div>
        ))}
      </div>

      <div className="flex flex-col sm:flex-row gap-3 mt-6">
        <button
          onClick={addQuestion}
          className="flex items-center justify-center gap-2 px-5 py-2.5 border border-violet-300 dark:border-violet-800 text-violet-600 dark:text-violet-400 hover:bg-violet-50 dark:hover:bg-violet-900/20 font-bold rounded-xl transition-all active:scale-95"
        >
          <FaPlus /> Add Question
        </button>
        <button
          onClick={handlePublish}
          disabled={publishing}
          className="flex items-center justify-center gap-2 px-8 py-2.5 bg-violet-600 hover:bg-violet-700 disabled:opacity-60 text-white font-bold rounded-xl shadow-lg shadow-violet-500/30 transition-all active:scale-95 sm:ml-auto"
        >
          <FaPaperPlane />
          {publishing ? "Publishing…" : "Publish quiz"}
        </button>
      </div>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Quiz list (both roles)                                            */
/* ------------------------------------------------------------------ */

function QuizList({ quizzes, isTeacher, isStudent, onChanged }) {
  const [activeAttempts, setActiveAttempts] = useState(null); // quiz id for teacher attempts view
  const [activeQuiz, setActiveQuiz] = useState(null); // quiz id for student attempt view

  if (!quizzes.length) {
    return (
      <div className="text-center py-16 bg-slate-50 dark:bg-slate-900/50 rounded-3xl border-2 border-dashed border-slate-200 dark:border-slate-800">
        <div className="bg-slate-100 dark:bg-slate-800 w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-4">
          <FaQuestionCircle className="text-2xl text-slate-400" />
        </div>
        <h3 className="text-lg font-bold text-slate-900 dark:text-white mb-1">
          No quizzes yet
        </h3>
        <p className="text-slate-500 dark:text-slate-400 text-sm">
          {isTeacher
            ? "Publish your first quiz using the builder above."
            : "Your instructor hasn't posted any quizzes for this paper."}
        </p>
      </div>
    );
  }

  return (
    <div>
      <h3 className="text-xl font-bold text-slate-900 dark:text-white mb-4">
        {isTeacher ? "Published Quizzes" : "Available Quizzes"}
      </h3>
      <div className="space-y-4">
        {quizzes.map((quiz) => (
          <div key={quiz._id}>
            <div className="group bg-white dark:bg-slate-900 p-5 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm hover:shadow-md transition-all flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div className="flex items-center gap-4">
                <div className="w-12 h-12 bg-violet-100 dark:bg-violet-900/30 rounded-xl flex items-center justify-center text-violet-600 dark:text-violet-400 group-hover:scale-110 transition-transform">
                  <FaQuestionCircle className="text-xl" />
                </div>
                <div>
                  <h4 className="font-bold text-slate-900 dark:text-white group-hover:text-violet-600 transition-colors">
                    {quiz.title}
                  </h4>
                  <span
                    className={`inline-block mt-1 text-xs font-semibold px-2 py-0.5 rounded-full ${
                      quiz.published
                        ? "bg-green-100 dark:bg-green-900/30 text-green-700 dark:text-green-400"
                        : "bg-slate-100 dark:bg-slate-800 text-slate-500 dark:text-slate-400"
                    }`}
                  >
                    {quiz.published ? "Published" : "Draft"}
                  </span>
                </div>
              </div>

              <div className="flex items-center gap-2">
                {isStudent && (
                  <button
                    onClick={() =>
                      setActiveQuiz((cur) =>
                        cur === quiz._id ? null : quiz._id
                      )
                    }
                    className="px-5 py-2.5 bg-violet-600 hover:bg-violet-700 text-white font-bold rounded-xl transition-all active:scale-95"
                  >
                    {activeQuiz === quiz._id ? "Close" : "Take quiz"}
                  </button>
                )}

                {isTeacher && (
                  <>
                    <button
                      onClick={() =>
                        setActiveAttempts((cur) =>
                          cur === quiz._id ? null : quiz._id
                        )
                      }
                      className="flex items-center gap-2 px-4 py-2.5 text-violet-600 dark:text-violet-400 hover:bg-violet-50 dark:hover:bg-violet-900/20 font-bold rounded-xl transition-all"
                    >
                      <FaUsers />
                      {activeAttempts === quiz._id ? "Hide" : "View attempts"}
                    </button>
                    <DeleteQuizButton quizId={quiz._id} onDeleted={onChanged} />
                  </>
                )}
              </div>
            </div>

            {/* Teacher attempts drawer */}
            {isTeacher && activeAttempts === quiz._id && (
              <AttemptsPanel quizId={quiz._id} />
            )}

            {/* Student attempt panel */}
            {isStudent && activeQuiz === quiz._id && (
              <StudentQuiz
                quizId={quiz._id}
                onClose={() => setActiveQuiz(null)}
              />
            )}
          </div>
        ))}
      </div>
    </div>
  );
}

function DeleteQuizButton({ quizId, onDeleted }) {
  const [deleting, setDeleting] = useState(false);

  const handleDelete = async () => {
    if (!window.confirm("Delete this quiz? This cannot be undone.")) return;
    setDeleting(true);
    try {
      await axios.delete(`/quizzes/${quizId}`);
      toast.success("Quiz deleted.");
      onDeleted?.();
    } catch (err) {
      toast.error(err.response?.data?.message || "Something went wrong");
    } finally {
      setDeleting(false);
    }
  };

  return (
    <button
      onClick={handleDelete}
      disabled={deleting}
      className="p-2.5 text-red-400 hover:text-red-600 hover:bg-red-50 dark:hover:bg-red-900/20 rounded-xl transition-all disabled:opacity-50"
      title="Delete quiz"
    >
      <FaTrash />
    </button>
  );
}

/* ------------------------------------------------------------------ */
/* Teacher: attempts                                                 */
/* ------------------------------------------------------------------ */

function AttemptsPanel({ quizId }) {
  const [attempts, setAttempts] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    (async () => {
      setLoading(true);
      try {
        const res = await axios.get(`/quizzes/${quizId}/attempts`);
        if (active) setAttempts(Array.isArray(res.data) ? res.data : []);
      } catch (err) {
        if (active) setAttempts([]);
      } finally {
        if (active) setLoading(false);
      }
    })();
    return () => {
      active = false;
    };
  }, [quizId]);

  return (
    <div className="mt-2 ml-0 sm:ml-16 p-5 rounded-2xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-800/40">
      {loading ? (
        <p className="text-sm text-slate-500 dark:text-slate-400 py-4 text-center">
          Loading attempts…
        </p>
      ) : attempts.length === 0 ? (
        <p className="text-sm text-slate-500 dark:text-slate-400 py-4 text-center italic">
          No students have attempted this quiz yet.
        </p>
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="text-left text-slate-500 dark:text-slate-400 border-b border-slate-200 dark:border-slate-700">
                <th className="py-2 pr-4 font-semibold">Student</th>
                <th className="py-2 pr-4 font-semibold">Score</th>
                <th className="py-2 font-semibold">Percentage</th>
              </tr>
            </thead>
            <tbody>
              {attempts.map((a, i) => {
                const pct =
                  a.total > 0
                    ? Math.round((a.score / a.total) * 100)
                    : 0;
                return (
                  <tr
                    key={i}
                    className="border-b border-slate-100 dark:border-slate-800 last:border-0"
                  >
                    <td className="py-2.5 pr-4 font-semibold text-slate-900 dark:text-white">
                      {a.student?.name || "Unknown"}
                    </td>
                    <td className="py-2.5 pr-4 text-slate-700 dark:text-slate-300">
                      {a.score} / {a.total}
                    </td>
                    <td className="py-2.5">
                      <span
                        className={`font-bold ${
                          pct >= 50
                            ? "text-green-600 dark:text-green-400"
                            : "text-red-500 dark:text-red-400"
                        }`}
                      >
                        {pct}%
                      </span>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Student: take quiz + auto-graded result                           */
/* ------------------------------------------------------------------ */

function StudentQuiz({ quizId, onClose }) {
  const [quiz, setQuiz] = useState(null);
  const [loading, setLoading] = useState(true);
  const [answers, setAnswers] = useState([]);
  const [submitting, setSubmitting] = useState(false);
  const [result, setResult] = useState(null); // { score, total, results:[...] }

  useEffect(() => {
    let active = true;
    (async () => {
      setLoading(true);
      try {
        const res = await axios.get(`/quizzes/${quizId}`);
        if (!active) return;
        const q = res.data || {};
        setQuiz(q);
        setAnswers(new Array(q.questions?.length || 0).fill(-1));
      } catch (err) {
        if (active) {
          setQuiz(null);
          toast.error(err.response?.data?.message || "Something went wrong");
        }
      } finally {
        if (active) setLoading(false);
      }

      // Check for a prior attempt — 404 simply means "not attempted".
      try {
        const prior = await axios.get(`/quizzes/${quizId}/result`);
        if (active && prior.data) setResult(prior.data);
      } catch (err) {
        // no prior attempt; ignore
      }
    })();
    return () => {
      active = false;
    };
  }, [quizId]);

  const chooseAnswer = (qi, oi) => {
    setAnswers((prev) => prev.map((a, i) => (i === qi ? oi : a)));
  };

  const handleSubmit = async () => {
    if (answers.some((a) => a === -1)) {
      toast.error("Please answer every question before submitting.");
      return;
    }
    setSubmitting(true);
    try {
      const res = await axios.post(`/quizzes/${quizId}/attempt`, { answers });
      setResult(res.data);
      toast.success("Quiz submitted!");
    } catch (err) {
      toast.error(err.response?.data?.message || "Something went wrong");
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return (
      <div className="mt-2 p-6 rounded-2xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-800/40">
        <Loading />
      </div>
    );
  }

  if (!quiz) {
    return (
      <div className="mt-2 p-6 rounded-2xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-800/40 text-center text-slate-500 dark:text-slate-400 italic">
        Couldn't load this quiz. Please try again later.
      </div>
    );
  }

  const questions = Array.isArray(quiz.questions) ? quiz.questions : [];
  // Map per-question result by index for quick lookup.
  const resultByIndex = {};
  if (result?.results) {
    result.results.forEach((r) => {
      resultByIndex[r.questionIndex] = r;
    });
  }
  const submitted = !!result;

  return (
    <div className="mt-2 p-6 rounded-2xl border border-violet-200 dark:border-violet-900/50 bg-white dark:bg-slate-900 shadow-sm">
      <div className="flex items-center justify-between mb-5">
        <h4 className="text-lg font-bold text-slate-900 dark:text-white">
          {quiz.title}
        </h4>
        <button
          onClick={onClose}
          className="flex items-center gap-1.5 text-sm text-slate-500 hover:text-violet-600 font-semibold"
        >
          <FaChevronLeft /> Close
        </button>
      </div>

      {/* Score banner once submitted */}
      {submitted && (
        <div className="mb-6 p-5 rounded-2xl bg-gradient-to-br from-violet-600 to-indigo-700 text-white flex items-center justify-between">
          <div>
            <p className="text-violet-100 text-sm font-semibold">Your score</p>
            <p className="text-3xl font-bold">
              {result.score}
              <span className="text-violet-200 text-xl"> / {result.total}</span>
            </p>
          </div>
          <div className="text-right">
            <p className="text-4xl font-bold">
              {result.total > 0
                ? Math.round((result.score / result.total) * 100)
                : 0}
              %
            </p>
          </div>
        </div>
      )}

      <div className="space-y-5">
        {questions.map((q, qi) => {
          const r = resultByIndex[qi];
          return (
            <div
              key={qi}
              className="p-4 rounded-2xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-800/40"
            >
              <div className="flex items-start gap-3 mb-3">
                <span className="inline-flex items-center justify-center w-7 h-7 shrink-0 rounded-lg bg-violet-600 text-white text-xs font-bold">
                  {qi + 1}
                </span>
                <p className="font-semibold text-slate-900 dark:text-white">
                  {q.question}
                  {typeof q.marks === "number" && (
                    <span className="ml-2 text-xs font-normal text-slate-400">
                      ({q.marks} {q.marks === 1 ? "mark" : "marks"})
                    </span>
                  )}
                </p>
              </div>

              <div className="grid grid-cols-1 gap-2 pl-0 sm:pl-10">
                {(q.options || []).map((opt, oi) => {
                  const chosen = answers[qi] === oi;
                  // After submission, colour the options.
                  let stateClass =
                    "border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800";
                  if (submitted && r) {
                    if (oi === r.correctIndex) {
                      stateClass =
                        "border-green-500 bg-green-50 dark:bg-green-900/20";
                    } else if (oi === r.chosen && !r.correct) {
                      stateClass =
                        "border-red-500 bg-red-50 dark:bg-red-900/20";
                    }
                  } else if (chosen) {
                    stateClass =
                      "border-violet-500 bg-violet-50 dark:bg-violet-900/20";
                  }

                  return (
                    <label
                      key={oi}
                      className={`flex items-center gap-3 px-3 py-2.5 rounded-xl border transition-all ${
                        submitted ? "cursor-default" : "cursor-pointer"
                      } ${stateClass}`}
                    >
                      <input
                        type="radio"
                        name={`q-${quizId}-${qi}`}
                        checked={chosen}
                        disabled={submitted}
                        onChange={() => chooseAnswer(qi, oi)}
                        className="accent-violet-600 w-4 h-4 shrink-0"
                      />
                      <span className="flex-1 text-sm text-slate-800 dark:text-slate-200">
                        {opt}
                      </span>
                      {submitted && r && oi === r.correctIndex && (
                        <FaCheckCircle className="text-green-500 shrink-0" />
                      )}
                      {submitted &&
                        r &&
                        oi === r.chosen &&
                        !r.correct && (
                          <FaTimesCircle className="text-red-500 shrink-0" />
                        )}
                    </label>
                  );
                })}
              </div>
            </div>
          );
        })}
      </div>

      {!submitted ? (
        <button
          onClick={handleSubmit}
          disabled={submitting}
          className="mt-6 w-full sm:w-auto flex items-center justify-center gap-2 px-8 py-3 bg-violet-600 hover:bg-violet-700 disabled:opacity-60 text-white font-bold rounded-xl shadow-lg shadow-violet-500/30 transition-all active:scale-95"
        >
          <FaPaperPlane />
          {submitting ? "Submitting…" : "Submit answers"}
        </button>
      ) : (
        <div className="mt-6 flex items-center gap-2 text-sm text-slate-500 dark:text-slate-400">
          <FaClock className="text-violet-500" />
          You've already completed this quiz. Your answers are locked.
        </div>
      )}
    </div>
  );
}
