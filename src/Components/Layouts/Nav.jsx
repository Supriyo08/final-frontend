import { NavLink } from "react-router-dom";
import { useContext } from "react";
import UserContext from "../../Hooks/UserContext";
import {
  FaHome,
  FaBook,
  FaClipboardCheck,
  FaChartLine,
  FaCalendarAlt,
  FaUserShield,
  FaPlusCircle,
  FaUserPlus,
  FaRobot,
  FaFileAlt
} from "react-icons/fa";

const Nav = () => {
  const { user } = useContext(UserContext);
  const role = (user?.role || "").toLowerCase();

  const navLinks = [
    { to: "/dash", icon: <FaHome />, label: "Dashboard" },
    { to: "/dash/paper", icon: <FaBook />, label: "Papers/Subjects" },
    { to: "/dash/assistant", icon: <FaRobot />, label: "AI Assistant" },
    { to: "/dash/attendance", icon: <FaClipboardCheck />, label: "Attendance" },
    { to: "/dash/internal", icon: <FaChartLine />, label: "Internal Marks" },
    { to: "/dash/time_schedule", icon: <FaCalendarAlt />, label: "Schedule" },
  ];

  if (role === "hod") {
    navLinks.push(
      { to: "/dash/approve_staff", icon: <FaUserShield />, label: "Staff Approvals" },
      { to: "/dash/add_paper", icon: <FaPlusCircle />, label: "Add Paper" }
    );
  }

  if (user?.userType === "student") {
    navLinks.push(
      { to: "/dash/performance", icon: <FaFileAlt />, label: "My Performance" },
      { to: "/dash/join_paper", icon: <FaUserPlus />, label: "Join Paper" }
    );
  }

  return (
    <nav className="p-4 space-y-1">
      {navLinks.map((link) => (
        <NavLink
          key={link.to}
          to={link.to}
          end={link.to === "/dash"}
          className={({ isActive }) =>
            `flex items-center gap-3 px-4 py-3 rounded-lg transition-all duration-200 ${
              isActive
                ? "bg-violet-600 text-white shadow-lg shadow-violet-500/30"
                : "text-slate-600 dark:text-slate-400 hover:bg-violet-50 dark:hover:bg-violet-900/20 hover:text-violet-600 dark:hover:text-violet-400"
            }`
          }
        >
          <span className="text-xl">{link.icon}</span>
          <span className="font-medium">{link.label}</span>
        </NavLink>
      ))}
    </nav>
  );
};

export default Nav;
