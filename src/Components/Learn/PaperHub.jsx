import { useState, useEffect, useContext } from "react";
import { useParams, Link } from "react-router-dom";
import axios from "../../config/api/axios";
import UserContext from "../../Hooks/UserContext";
import Loading from "../Layouts/Loading";
import {
  FaArrowLeft,
  FaBook,
  FaTasks,
  FaQuestionCircle,
  FaLayerGroup,
  FaBullhorn,
  FaComments,
  FaRobot,
  FaInfoCircle,
  FaVideo,
  FaGraduationCap,
  FaCameraRetro,
  FaChartPie,
  FaMagic,
} from "react-icons/fa";

import NotesTab from "./NotesTab";
import AssignmentsTab from "./AssignmentsTab";
import QuizzesTab from "./QuizzesTab";
import ContentTab from "./ContentTab";
import AnnouncementsTab from "./AnnouncementsTab";
import DiscussionTab from "./DiscussionTab";
import TutorTab from "./TutorTab";
import LiveTab from "./LiveTab";
import GradesTab from "./GradesTab";
import SmartAttendanceTab from "./SmartAttendanceTab";
import AnalyticsTab from "./AnalyticsTab";
import AIToolsTab from "./AIToolsTab";

const ALL_TABS = [
  { key: "overview", label: "Overview", icon: <FaInfoCircle /> },
  { key: "content", label: "Content", icon: <FaLayerGroup /> },
  { key: "notes", label: "Notes", icon: <FaBook /> },
  { key: "live", label: "Live Classes", icon: <FaVideo /> },
  { key: "assignments", label: "Assignments", icon: <FaTasks /> },
  { key: "quizzes", label: "Quizzes", icon: <FaQuestionCircle /> },
  { key: "grades", label: "Grades", icon: <FaGraduationCap /> },
  { key: "attendance", label: "Smart Attendance", icon: <FaCameraRetro /> },
  { key: "announcements", label: "Announcements", icon: <FaBullhorn /> },
  { key: "discussion", label: "Discussion", icon: <FaComments /> },
  { key: "analytics", label: "Analytics", icon: <FaChartPie />, staffOnly: true },
  { key: "tutor", label: "AI Tutor", icon: <FaRobot /> },
  { key: "aitools", label: "AI Tools", icon: <FaMagic /> },
];

const PaperHub = () => {
  const { paperId } = useParams();
  const { user } = useContext(UserContext);
  const [paper, setPaper] = useState(null);
  const [loading, setLoading] = useState(true);
  const [tab, setTab] = useState("overview");

  useEffect(() => {
    let active = true;
    (async () => {
      setLoading(true);
      try {
        const res = await axios.get(`/paper/${paperId}`);
        if (active) setPaper(res.data);
      } catch (err) {
        if (active) setPaper(null);
      } finally {
        if (active) setLoading(false);
      }
    })();
    return () => {
      active = false;
    };
  }, [paperId]);

  if (loading) return <Loading />;

  const paperName = paper?.paper || "Paper";
  const tabProps = { paperId, paperName, user };

  const TABS = ALL_TABS.filter((t) => !t.staffOnly || user?.userType === "staff");

  const renderTab = () => {
    switch (tab) {
      case "notes":
        return <NotesTab {...tabProps} />;
      case "live":
        return <LiveTab {...tabProps} />;
      case "assignments":
        return <AssignmentsTab {...tabProps} />;
      case "quizzes":
        return <QuizzesTab {...tabProps} />;
      case "grades":
        return <GradesTab {...tabProps} />;
      case "attendance":
        return <SmartAttendanceTab {...tabProps} />;
      case "content":
        return <ContentTab {...tabProps} />;
      case "announcements":
        return <AnnouncementsTab {...tabProps} />;
      case "discussion":
        return <DiscussionTab {...tabProps} />;
      case "analytics":
        return <AnalyticsTab {...tabProps} />;
      case "tutor":
        return <TutorTab {...tabProps} />;
      case "aitools":
        return <AIToolsTab {...tabProps} />;
      default:
        return <Overview paper={paper} />;
    }
  };

  return (
    <div className="animate-fadeIn">
      <Link
        to="/dash/paper"
        className="inline-flex items-center gap-2 text-violet-600 hover:text-violet-700 font-semibold mb-4"
      >
        <FaArrowLeft /> Back to Papers
      </Link>

      <header className="flex items-center gap-4 mb-6">
        <div className="p-4 bg-violet-600 rounded-2xl text-white shadow-lg shadow-violet-500/30">
          <FaBook className="text-3xl" />
        </div>
        <div>
          <h1 className="text-3xl font-bold text-slate-900 dark:text-white font-spectral uppercase">
            {paperName}
          </h1>
          <p className="text-slate-500 dark:text-slate-400">
            {paper?.department} · Sem {paper?.semester} · {paper?.year}
            {paper?.teacher?.name ? ` · ${paper.teacher.name}` : ""}
          </p>
        </div>
      </header>

      {/* Tab bar */}
      <div className="flex gap-1 overflow-x-auto border-b border-slate-200 dark:border-slate-800 mb-6">
        {TABS.map((t) => (
          <button
            key={t.key}
            onClick={() => setTab(t.key)}
            className={`flex items-center gap-2 px-4 py-3 text-sm font-semibold whitespace-nowrap border-b-2 transition-all ${
              tab === t.key
                ? "border-violet-600 text-violet-600"
                : "border-transparent text-slate-500 hover:text-violet-500"
            }`}
          >
            {t.icon}
            {t.label}
          </button>
        ))}
      </div>

      <div className="min-h-[300px]">{renderTab()}</div>
    </div>
  );
};

const Overview = ({ paper }) => (
  <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
    <div className="md:col-span-2 bg-white dark:bg-slate-900 p-6 rounded-2xl border border-slate-200 dark:border-slate-800">
      <h2 className="text-xl font-bold text-slate-900 dark:text-white mb-4">
        About this paper
      </h2>
      <dl className="space-y-3 text-sm">
        <Row label="Department" value={paper?.department} />
        <Row label="Semester" value={paper?.semester} />
        <Row label="Year" value={paper?.year} />
        <Row label="Instructor" value={paper?.teacher?.name || "—"} />
        <Row
          label="Enrolled students"
          value={String(paper?.students?.length ?? 0)}
        />
      </dl>
    </div>
    <div className="bg-gradient-to-br from-violet-600 to-indigo-700 p-6 rounded-2xl text-white shadow-lg">
      <FaRobot className="text-3xl mb-3" />
      <h3 className="font-bold text-lg mb-1">Learn smarter</h3>
      <p className="text-violet-100 text-sm">
        Use the AI Tutor tab to ask questions grounded in this paper's notes,
        or generate quizzes and summaries from your material.
      </p>
    </div>
  </div>
);

const Row = ({ label, value }) => (
  <div className="flex justify-between border-b border-slate-100 dark:border-slate-800 pb-2">
    <dt className="text-slate-500 dark:text-slate-400">{label}</dt>
    <dd className="font-semibold text-slate-900 dark:text-white">{value}</dd>
  </div>
);

export default PaperHub;
