import { useState, useContext, useEffect } from "react";
import UserContext from "../../Hooks/UserContext";
import { FaCalendarAlt, FaClock, FaEdit, FaSave, FaTrash } from "react-icons/fa";
import { toast } from "react-toastify";

const TimeScheduleForm = () => {
  const { user } = useContext(UserContext);
  const isStaff = user.userType === "staff";
  
  const [schedule, setSchedule] = useState([
    { id: 1, day: "Monday", slots: [
      { id: 101, time: "09:30 AM", subject: "Operating Systems", room: "L-101" },
      { id: 102, time: "11:30 AM", subject: "Web Dev Lab", room: "CS-Lab 2" },
    ]},
    { id: 2, day: "Tuesday", slots: [
      { id: 201, time: "10:30 AM", subject: "Database Management", room: "L-204" },
    ]},
    { id: 3, day: "Wednesday", slots: []},
    { id: 4, day: "Thursday", slots: []},
    { id: 5, day: "Friday", slots: []},
  ]);

  const [editMode, setEditMode] = useState(false);

  const handleSave = () => {
    setEditMode(false);
    toast.success("Schedule updated successfully!");
  };

  return (
    <div className="max-w-6xl mx-auto animate-fadeIn">
      <header className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-8">
        <div>
          <h2 className="text-3xl font-bold text-slate-900 dark:text-white font-spectral mb-2">Time Schedule</h2>
          <p className="text-slate-500 dark:text-slate-400">Weekly class and lab schedule.</p>
        </div>
        {isStaff && (
          <button 
            onClick={() => editMode ? handleSave() : setEditMode(true)}
            className={`flex items-center gap-2 px-8 py-3 rounded-2xl font-bold transition-all shadow-lg active:scale-95 ${
              editMode 
                ? "bg-green-600 hover:bg-green-700 text-white shadow-green-500/30" 
                : "bg-violet-600 hover:bg-violet-700 text-white shadow-violet-500/30"
            }`}
          >
            {editMode ? <FaSave /> : <FaEdit />}
            {editMode ? "Save Changes" : "Edit Schedule"}
          </button>
        )}
      </header>

      <div className="grid grid-cols-1 gap-6">
        {schedule.map((day) => (
          <div key={day.id} className="bg-white dark:bg-slate-900 rounded-3xl border border-slate-200 dark:border-slate-800 shadow-sm overflow-hidden transition-colors duration-300">
            <div className="bg-slate-50 dark:bg-slate-800/50 px-6 py-4 border-b border-slate-100 dark:border-slate-700 flex justify-between items-center">
              <h3 className="font-black text-slate-900 dark:text-white uppercase tracking-widest flex items-center gap-3">
                <FaCalendarAlt className="text-violet-500" />
                {day.day}
              </h3>
              {editMode && (
                 <button className="text-xs font-bold text-violet-600 hover:text-violet-700 uppercase tracking-tighter">Add Slot +</button>
              )}
            </div>
            
            <div className="p-6">
              {day.slots.length > 0 ? (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                  {day.slots.map((slot) => (
                    <div key={slot.id} className="group relative p-4 bg-slate-50 dark:bg-slate-800/50 rounded-2xl border border-slate-100 dark:border-slate-700 transition-all hover:border-violet-300">
                      <div className="flex items-center gap-3 mb-2">
                        <FaClock className="text-slate-400 group-hover:text-violet-500 transition-colors" />
                        <span className="font-bold text-slate-900 dark:text-white">{slot.time}</span>
                      </div>
                      <h4 className="font-bold text-violet-600 dark:text-violet-400 mb-1">{slot.subject}</h4>
                      <p className="text-xs text-slate-500 dark:text-slate-400 font-medium tracking-wide">ROOM: {slot.room}</p>
                      
                      {editMode && (
                        <button className="absolute top-2 right-2 p-1.5 text-red-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition-all">
                          <FaTrash size={14} />
                        </button>
                      )}
                    </div>
                  ))}
                </div>
              ) : (
                <p className="text-slate-400 dark:text-slate-600 text-sm italic">No classes scheduled for this day.</p>
              )}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default TimeScheduleForm;
