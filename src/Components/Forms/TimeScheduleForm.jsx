import { useState, useContext, useEffect } from "react";
import axios from "../../config/api/axios";
import UserContext from "../../Hooks/UserContext";
import { FaCalendarAlt, FaClock, FaSave, FaTrash, FaPlus } from "react-icons/fa";
import { toast } from "react-toastify";
import Loading from "../Layouts/Loading";

const WEEKDAYS = ["monday", "tuesday", "wednesday", "thursday", "friday"];

const emptySchedule = () =>
  WEEKDAYS.reduce((acc, day) => ({ ...acc, [day]: [] }), {});

const TimeScheduleForm = () => {
  const { user } = useContext(UserContext);

  const [schedule, setSchedule] = useState(emptySchedule);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  // Track whether a record already exists in the backend (drives PATCH vs POST).
  const [exists, setExists] = useState(false);

  useEffect(() => {
    let ignore = false;
    const fetchSchedule = async () => {
      try {
        const { data } = await axios.get(`/time_schedule/${user._id}`);
        if (ignore) return;
        const fetched = data?.schedule || {};
        // Normalize into the five weekday arrays we render.
        setSchedule(
          WEEKDAYS.reduce(
            (acc, day) => ({
              ...acc,
              [day]: Array.isArray(fetched[day]) ? fetched[day] : [],
            }),
            {}
          )
        );
        setExists(true);
      } catch (err) {
        if (ignore) return;
        // 404 (or any list-not-found) -> no record yet, start empty.
        if (err.response?.status === 404 || err.response?.status === 400) {
          setSchedule(emptySchedule());
          setExists(false);
        } else {
          toast.error(err.response?.data?.message || "Something went wrong");
        }
      } finally {
        if (!ignore) setLoading(false);
      }
    };
    fetchSchedule();
    return () => {
      ignore = true;
    };
  }, [user._id]);

  const handleAddSlot = (day) => {
    setSchedule((prev) => ({ ...prev, [day]: [...prev[day], ""] }));
  };

  const handleSlotChange = (day, index, value) => {
    setSchedule((prev) => {
      const next = [...prev[day]];
      next[index] = value;
      return { ...prev, [day]: next };
    });
  };

  const handleDeleteSlot = (day, index) => {
    setSchedule((prev) => ({
      ...prev,
      [day]: prev[day].filter((_, i) => i !== index),
    }));
  };

  const handleSave = async () => {
    setSaving(true);
    try {
      // Build the payload, dropping blank slots.
      const payloadSchedule = WEEKDAYS.reduce(
        (acc, day) => ({
          ...acc,
          [day]: schedule[day].map((s) => s.trim()).filter(Boolean),
        }),
        {}
      );
      const body = { user: user._id, schedule: payloadSchedule };

      if (exists) {
        await axios.patch(`/time_schedule/${user._id}`, body);
      } else {
        await axios.post(`/time_schedule/${user._id}`, body);
        setExists(true);
      }
      toast.success("Schedule saved successfully!");
    } catch (err) {
      toast.error(err.response?.data?.message || "Something went wrong");
    } finally {
      setSaving(false);
    }
  };

  if (loading) return <Loading />;

  return (
    <div className="max-w-6xl mx-auto animate-fadeIn">
      <header className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-8">
        <div>
          <h2 className="text-3xl font-bold text-slate-900 dark:text-white font-spectral mb-2">
            Time Schedule
          </h2>
          <p className="text-slate-500 dark:text-slate-400">
            Weekly class and lab schedule.
          </p>
        </div>
        <button
          onClick={handleSave}
          disabled={saving}
          className="flex items-center gap-2 px-8 py-3 rounded-2xl font-bold transition-all shadow-lg active:scale-95 bg-violet-600 hover:bg-violet-700 text-white shadow-violet-500/30 disabled:opacity-60 disabled:cursor-not-allowed"
        >
          <FaSave />
          {saving ? "Saving..." : "Save Schedule"}
        </button>
      </header>

      <div className="grid grid-cols-1 gap-6">
        {WEEKDAYS.map((day) => (
          <div
            key={day}
            className="bg-white dark:bg-slate-900 rounded-3xl border border-slate-200 dark:border-slate-800 shadow-sm overflow-hidden transition-colors duration-300"
          >
            <div className="bg-slate-50 dark:bg-slate-800/50 px-6 py-4 border-b border-slate-100 dark:border-slate-700 flex justify-between items-center">
              <h3 className="font-black text-slate-900 dark:text-white uppercase tracking-widest flex items-center gap-3">
                <FaCalendarAlt className="text-violet-500" />
                {day}
              </h3>
              <button
                onClick={() => handleAddSlot(day)}
                className="flex items-center gap-1 text-xs font-bold text-violet-600 hover:text-violet-700 uppercase tracking-tighter"
              >
                <FaPlus size={10} />
                Add Slot
              </button>
            </div>

            <div className="p-6">
              {schedule[day].length > 0 ? (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                  {schedule[day].map((slot, index) => (
                    <div
                      key={index}
                      className="group relative p-4 bg-slate-50 dark:bg-slate-800/50 rounded-2xl border border-slate-100 dark:border-slate-700 transition-all hover:border-violet-300"
                    >
                      <div className="flex items-center gap-3 mb-2">
                        <FaClock className="text-slate-400 group-hover:text-violet-500 transition-colors flex-shrink-0" />
                        <input
                          type="text"
                          value={slot}
                          onChange={(e) =>
                            handleSlotChange(day, index, e.target.value)
                          }
                          placeholder="e.g. 09:30 AM - Operating Systems (L-101)"
                          className="w-full bg-transparent font-bold text-slate-900 dark:text-white outline-none border-b border-transparent focus:border-violet-400 transition-colors pr-6"
                        />
                      </div>
                      <button
                        onClick={() => handleDeleteSlot(day, index)}
                        className="absolute top-2 right-2 p-1.5 text-red-400 hover:text-red-600 hover:bg-red-50 dark:hover:bg-red-900/20 rounded-lg transition-all"
                        aria-label="Delete slot"
                      >
                        <FaTrash size={14} />
                      </button>
                    </div>
                  ))}
                </div>
              ) : (
                <p className="text-slate-400 dark:text-slate-600 text-sm italic">
                  No classes scheduled for this day.
                </p>
              )}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default TimeScheduleForm;
