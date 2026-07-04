import { useContext } from "react";
import UserContext from "../../Hooks/UserContext";
import { FaUserCircle, FaEnvelope, FaIdBadge, FaUniversity, FaUserTag } from "react-icons/fa";

const Profile = () => {
  const { user } = useContext(UserContext);

  return (
    <div className="max-w-4xl mx-auto animate-fadeIn">
      <h2 className="text-3xl font-bold mb-8 text-slate-900 dark:text-white font-spectral tracking-tight">User Profile</h2>
      
      <div className="bg-white dark:bg-slate-900 rounded-3xl shadow-xl border border-slate-200 dark:border-slate-800 overflow-hidden transition-colors duration-300">
        <div className="h-32 bg-gradient-to-r from-violet-600 to-indigo-600"></div>
        
        <div className="px-8 pb-8">
          <div className="relative flex justify-between items-end -mt-16 mb-8">
            <div className="p-2 bg-white dark:bg-slate-900 rounded-3xl shadow-lg border-4 border-white dark:border-slate-900 transition-colors duration-300">
              <FaUserCircle className="text-9xl text-slate-300 dark:text-slate-700" />
            </div>
            <button className="px-6 py-2 bg-violet-600 hover:bg-violet-700 text-white font-bold rounded-xl transition-all active:scale-95 shadow-lg shadow-violet-500/30">
              Edit Profile
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            <div className="space-y-6">
              <div>
                <h3 className="text-sm font-semibold text-slate-400 uppercase tracking-wider mb-4">Personal Information</h3>
                <div className="space-y-4">
                  <ProfileItem icon={<FaUserTag />} label="Full Name" value={user?.name || "N/A"} />
                  <ProfileItem icon={<FaEnvelope />} label="Username" value={user?.username || "N/A"} />
                </div>
              </div>
            </div>

            <div className="space-y-6">
              <div>
                <h3 className="text-sm font-semibold text-slate-400 uppercase tracking-wider mb-4">Academic Details</h3>
                <div className="space-y-4">
                  <ProfileItem icon={<FaUniversity />} label="Department" value={user?.department || "N/A"} />
                  <ProfileItem icon={<FaIdBadge />} label="User Role" value={user?.role || user?.userType || "N/A"} />
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

const ProfileItem = ({ icon, label, value }) => (
  <div className="flex items-center gap-4 p-4 bg-slate-50 dark:bg-slate-800/50 rounded-2xl border border-slate-100 dark:border-slate-700 transition-colors">
    <div className="text-violet-600 dark:text-violet-400 text-xl">
      {icon}
    </div>
    <div>
      <p className="text-xs text-slate-500 dark:text-slate-400">{label}</p>
      <p className="font-bold text-slate-900 dark:text-white capitalize">{value}</p>
    </div>
  </div>
);

export default Profile;
