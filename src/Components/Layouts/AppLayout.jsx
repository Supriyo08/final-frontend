import { Outlet } from "react-router-dom";

const AppLayout = () => {
  return (
    <div className="App min-h-screen bg-slate-50 dark:bg-slate-950 transition-colors duration-300">
      <Outlet />
    </div>
  );
};

export default AppLayout;
