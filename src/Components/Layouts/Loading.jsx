import { PiSpinnerGapBold } from "react-icons/pi";

const Loading = () => {
  return (
    <div className="flex flex-col items-center justify-center min-h-[400px] w-full">
      <PiSpinnerGapBold className="text-5xl text-violet-600 animate-spin mb-4" />
      <p className="text-slate-500 dark:text-slate-400 font-medium animate-pulse">
        Loading content...
      </p>
    </div>
  );
};

export default Loading;
