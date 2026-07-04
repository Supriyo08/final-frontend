import { useContext, useState, useEffect } from "react";
import { useNavigate, Navigate } from "react-router-dom";
import UserContext from "../../Hooks/UserContext";
import axios from "../../config/api/axios";
import { FaGraduationCap, FaChalkboardTeacher, FaUserGraduate } from "react-icons/fa";
import { PiSpinnerGapBold } from "react-icons/pi";
import { toast } from "react-toastify";

const Login = () => {
  const navigate = useNavigate();
  const { user, setUser } = useContext(UserContext);
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [userType, setUserType] = useState(""); // 'staff' or 'student'
  const [isLoading, setIsLoading] = useState(false);
  const [message, setMessage] = useState("");

  const slowLoadingIndicator = () => {
    setTimeout(() => {
      setMessage(
        "Initial request may take a moment while the server wakes up..."
      );
    }, 3000);
  };

  const handleLogin = async (e) => {
    e.preventDefault();
    if (!userType) {
      toast.error("Please select a user type");
      return;
    }

    setIsLoading(true);
    setMessage("");

    // --- Hardcoded Mock Login Logic ---
    let mockUser = null;
    if (userType === "staff") {
      if (username === "Delphine" && password === "Delphine123") {
        mockUser = {
          _id: "mock_staff_1",
          name: "Delphine",
          username: "Delphine",
          role: "teacher",
          department: "Computer Science",
        };
      } else if (username === "Moriah" && password === "Moriah123") {
        mockUser = {
          _id: "mock_staff_2",
          name: "Moriah",
          username: "Moriah",
          role: "hod",
          department: "Information Technology",
        };
      }
    } else if (userType === "student") {
      if (username === "Bret" && password === "Bret") {
        mockUser = {
          _id: "mock_student_1",
          name: "Bret",
          username: "Bret",
          department: "Computer Science",
        };
      }
    }

    if (mockUser) {
      setTimeout(() => {
        setUser({ ...mockUser, userType });
        toast.success(`Welcome back, ${mockUser.name}!`);
        setIsLoading(false);
      }, 800);
      return;
    }
    // ----------------------------------

    slowLoadingIndicator();
    try {
      const response = await axios.post(`/auth/login/${userType}`, {
        username,
        password,
      });
      setUser({ ...response.data, userType });
      toast.success("Login successful!");
    } catch (err) {
      console.error(err);
      const errorMessage =
        err.response?.data?.message ||
        err.response?.data ||
        "Login failed. Use the provided demo credentials.";
      toast.error(errorMessage);
    } finally {
      setIsLoading(false);
      setMessage("");
    }
  };

  useEffect(() => {
    // Reset message on unmount or userType change
    return () => setMessage("");
  }, [userType]);

  if (user) {
    return <Navigate to="/dash" replace />;
  }

  return (
    <main className="min-h-screen flex items-center justify-center bg-slate-50 dark:bg-slate-950 p-4 transition-colors duration-300">
      <div className="w-full max-w-md bg-white dark:bg-slate-900 rounded-2xl shadow-xl overflow-hidden border border-slate-200 dark:border-slate-800 animate-fadeIn">
        
        {/* Header / Branding */}
        <div className="bg-violet-600 p-8 text-center text-white relative">
          <div className="absolute top-0 left-0 w-full h-full overflow-hidden opacity-10 pointer-events-none">
             <div className="absolute -top-10 -left-10 w-40 h-40 bg-white rounded-full"></div>
             <div className="absolute -bottom-10 -right-10 w-32 h-32 bg-white rounded-full"></div>
          </div>
          <FaGraduationCap className="text-5xl mx-auto mb-4 drop-shadow-lg" />
          <h1 className="text-3xl font-spectral font-bold tracking-wider">NexusLearn</h1>
          <p className="text-violet-100 mt-1 opacity-90">College Data Management System</p>
        </div>

        {/* Login Form */}
        <div className="p-8">
          {message && (
            <div className="mb-6 p-3 bg-violet-50 dark:bg-violet-900/20 border border-violet-200 dark:border-violet-800 rounded-lg text-sm text-violet-700 dark:text-violet-300 animate-slide">
              {message}
            </div>
          )}

          <form onSubmit={handleLogin}>
            {/* User Type Selection */}
            <div className="flex gap-4 mb-8">
              <button
                type="button"
                onClick={() => setUserType("staff")}
                className={`flex-1 flex flex-col items-center p-4 rounded-xl border-2 transition-all duration-200 ${
                  userType === "staff"
                    ? "border-violet-500 bg-violet-50 dark:bg-violet-900/30 text-violet-700 dark:text-violet-300"
                    : "border-slate-100 dark:border-slate-800 bg-slate-50 dark:bg-slate-800/50 text-slate-500 hover:border-violet-300"
                }`}
              >
                <FaChalkboardTeacher className="text-2xl mb-2" />
                <span className="text-sm font-semibold">Staff</span>
              </button>
              <button
                type="button"
                onClick={() => setUserType("student")}
                className={`flex-1 flex flex-col items-center p-4 rounded-xl border-2 transition-all duration-200 ${
                  userType === "student"
                    ? "border-violet-500 bg-violet-50 dark:bg-violet-900/30 text-violet-700 dark:text-violet-300"
                    : "border-slate-100 dark:border-slate-800 bg-slate-50 dark:bg-slate-800/50 text-slate-500 hover:border-violet-300"
                }`}
              >
                <FaUserGraduate className="text-2xl mb-2" />
                <span className="text-sm font-semibold">Student</span>
              </button>
            </div>

            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">Username</label>
                <input
                  type="text"
                  required
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  className="w-full px-4 py-3 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 focus:outline-none focus:ring-2 focus:ring-violet-500 transition-all"
                  placeholder="Enter your username"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">Password</label>
                <input
                  type="password"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="w-full px-4 py-3 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 focus:outline-none focus:ring-2 focus:ring-violet-500 transition-all"
                  placeholder="Enter your password"
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={isLoading}
              className="w-full mt-8 bg-violet-600 hover:bg-violet-700 text-white font-bold py-3 px-4 rounded-lg shadow-lg hover:shadow-violet-500/30 transition-all active:scale-[0.98] disabled:opacity-70 disabled:cursor-not-allowed flex items-center justify-center gap-2"
            >
              {isLoading && <PiSpinnerGapBold className="animate-spin text-xl" />}
              {isLoading ? "Authenticating..." : "Sign In"}
            </button>
          </form>

          <div className="mt-8 text-center">
            <p className="text-slate-600 dark:text-slate-400 text-sm">
              Don't have an account?{" "}
              <button
                onClick={() => navigate("/register/reg_student")}
                className="text-violet-600 dark:text-violet-400 font-semibold hover:underline"
              >
                Register as Student
              </button>
            </p>
          </div>
        </div>
      </div>
    </main>
  );
};

export default Login;
