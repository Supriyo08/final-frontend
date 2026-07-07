import { useContext, useEffect, useState } from "react";
import UserContext from "../../Hooks/UserContext";
import axios from "../../config/api/axios";
import { toast } from "react-toastify";
import Loading from "../Layouts/Loading";
import {
  FaUserCircle,
  FaEnvelope,
  FaIdBadge,
  FaUniversity,
  FaUserTag,
  FaUser,
  FaSave,
  FaTimes,
} from "react-icons/fa";
import { PiSpinnerGapBold } from "react-icons/pi";

const Profile = () => {
  const { user, setUser } = useContext(UserContext);
  const isStaff = user?.userType === "staff";

  const [profile, setProfile] = useState(null);
  const [loading, setLoading] = useState(true);
  const [editing, setEditing] = useState(false);
  const [saving, setSaving] = useState(false);
  const [form, setForm] = useState({ name: "", email: "", username: "" });

  const fetchProfile = async () => {
    if (!user?._id) {
      setProfile(user || null);
      setLoading(false);
      return;
    }
    try {
      const endpoint = isStaff ? `/staff/${user._id}` : `/student/${user._id}`;
      const { data } = await axios.get(endpoint);
      setProfile(data);
    } catch (err) {
      // Fall back to the context user object if the fetch fails.
      setProfile(user);
      if (err.response?.status !== 404) {
        toast.error(
          err.response?.data?.message || "Could not load your profile"
        );
      }
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    let active = true;
    const load = async () => {
      if (!user?._id) {
        if (active) {
          setProfile(user || null);
          setLoading(false);
        }
        return;
      }
      try {
        const endpoint = isStaff
          ? `/staff/${user._id}`
          : `/student/${user._id}`;
        const { data } = await axios.get(endpoint);
        if (active) setProfile(data);
      } catch (err) {
        if (active) setProfile(user);
        if (err.response?.status !== 404) {
          toast.error(
            err.response?.data?.message || "Could not load your profile"
          );
        }
      } finally {
        if (active) setLoading(false);
      }
    };
    load();
    return () => {
      active = false;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [user?._id]);

  const startEditing = () => {
    setForm({
      name: profile?.name || "",
      email: profile?.email || "",
      username: profile?.username || "",
    });
    setEditing(true);
  };

  const handleSave = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      await axios.patch(`/student/${user._id}`, {
        id: user._id,
        name: form.name,
        email: form.email,
        username: form.username,
      });
      toast.success("Profile updated successfully");
      // Keep the app-wide user object in sync with the saved changes.
      setUser?.({ ...user, ...form });
      setEditing(false);
      await fetchProfile();
    } catch (err) {
      toast.error(err.response?.data?.message || "Something went wrong");
    } finally {
      setSaving(false);
    }
  };

  if (loading) return <Loading />;

  const data = profile || user || {};
  const inputCls =
    "w-full pl-12 pr-4 py-3 bg-slate-50 dark:bg-slate-800 border border-slate-100 dark:border-slate-700 rounded-xl focus:ring-2 focus:ring-violet-500 outline-none transition-all";

  return (
    <div className="max-w-4xl mx-auto animate-fadeIn">
      <h2 className="text-3xl font-bold mb-8 text-slate-900 dark:text-white font-spectral tracking-tight">
        User Profile
      </h2>

      <div className="bg-white dark:bg-slate-900 rounded-3xl shadow-xl border border-slate-200 dark:border-slate-800 overflow-hidden transition-colors duration-300">
        <div className="h-32 bg-gradient-to-r from-violet-600 to-indigo-600"></div>

        <div className="px-8 pb-8">
          <div className="relative flex justify-between items-end -mt-16 mb-8">
            <div className="p-2 bg-white dark:bg-slate-900 rounded-3xl shadow-lg border-4 border-white dark:border-slate-900 transition-colors duration-300">
              <FaUserCircle className="text-9xl text-slate-300 dark:text-slate-700" />
            </div>

            {isStaff ? (
              <button
                disabled
                title="Contact admin to change"
                className="px-6 py-2 bg-slate-300 dark:bg-slate-700 text-slate-500 dark:text-slate-400 font-bold rounded-xl shadow-lg cursor-not-allowed opacity-70"
              >
                Edit Profile
              </button>
            ) : editing ? (
              <button
                onClick={() => setEditing(false)}
                className="flex items-center gap-2 px-6 py-2 bg-slate-200 dark:bg-slate-800 hover:bg-slate-300 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 font-bold rounded-xl transition-all active:scale-95 shadow-lg"
              >
                <FaTimes /> Cancel
              </button>
            ) : (
              <button
                onClick={startEditing}
                className="px-6 py-2 bg-violet-600 hover:bg-violet-700 text-white font-bold rounded-xl transition-all active:scale-95 shadow-lg shadow-violet-500/30"
              >
                Edit Profile
              </button>
            )}
          </div>

          {editing && !isStaff ? (
            <form onSubmit={handleSave} className="space-y-5">
              <div>
                <label className="block text-sm font-bold text-slate-700 dark:text-slate-300 mb-2">
                  Full Name
                </label>
                <div className="relative">
                  <FaUserTag className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" />
                  <input
                    type="text"
                    required
                    value={form.name}
                    onChange={(e) =>
                      setForm({ ...form, name: e.target.value })
                    }
                    className={inputCls}
                    placeholder="Full Name"
                  />
                </div>
              </div>

              <div>
                <label className="block text-sm font-bold text-slate-700 dark:text-slate-300 mb-2">
                  Email
                </label>
                <div className="relative">
                  <FaEnvelope className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" />
                  <input
                    type="email"
                    required
                    value={form.email}
                    onChange={(e) =>
                      setForm({ ...form, email: e.target.value })
                    }
                    className={inputCls}
                    placeholder="Email"
                  />
                </div>
              </div>

              <div>
                <label className="block text-sm font-bold text-slate-700 dark:text-slate-300 mb-2">
                  Username
                </label>
                <div className="relative">
                  <FaUser className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" />
                  <input
                    type="text"
                    required
                    value={form.username}
                    onChange={(e) =>
                      setForm({ ...form, username: e.target.value })
                    }
                    className={inputCls}
                    placeholder="Username"
                  />
                </div>
              </div>

              <button
                type="submit"
                disabled={saving}
                className="w-full flex items-center justify-center gap-2 py-4 bg-violet-600 hover:bg-violet-700 text-white font-black rounded-2xl shadow-lg shadow-violet-500/30 transition-all active:scale-[0.98] disabled:opacity-70"
              >
                {saving ? (
                  <PiSpinnerGapBold className="animate-spin" />
                ) : (
                  <FaSave />
                )}
                {saving ? "Saving..." : "Save Changes"}
              </button>
            </form>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
              <div className="space-y-6">
                <div>
                  <h3 className="text-sm font-semibold text-slate-400 uppercase tracking-wider mb-4">
                    Personal Information
                  </h3>
                  <div className="space-y-4">
                    <ProfileItem
                      icon={<FaUserTag />}
                      label="Full Name"
                      value={data.name}
                    />
                    <ProfileItem
                      icon={<FaUser />}
                      label="Username"
                      value={data.username}
                    />
                    <ProfileItem
                      icon={<FaEnvelope />}
                      label="Email"
                      value={data.email}
                    />
                  </div>
                </div>
              </div>

              <div className="space-y-6">
                <div>
                  <h3 className="text-sm font-semibold text-slate-400 uppercase tracking-wider mb-4">
                    Academic Details
                  </h3>
                  <div className="space-y-4">
                    <ProfileItem
                      icon={<FaUniversity />}
                      label={isStaff ? "Department" : "Course"}
                      value={isStaff ? data.department : data.course}
                    />
                    {isStaff && (
                      <ProfileItem
                        icon={<FaIdBadge />}
                        label="User Role"
                        value={data.role}
                      />
                    )}
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

const ProfileItem = ({ icon, label, value }) => (
  <div className="flex items-center gap-4 p-4 bg-slate-50 dark:bg-slate-800/50 rounded-2xl border border-slate-100 dark:border-slate-700 transition-colors">
    <div className="text-violet-600 dark:text-violet-400 text-xl">{icon}</div>
    <div>
      <p className="text-xs text-slate-500 dark:text-slate-400">{label}</p>
      <p className="font-bold text-slate-900 dark:text-white capitalize">
        {value || "N/A"}
      </p>
    </div>
  </div>
);

export default Profile;
