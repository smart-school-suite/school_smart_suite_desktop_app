import { Outlet } from "react-router-dom";
import DashboardTabs from "../components/Dashboard/DashboardTabs";
import Navbar from "../components/NavBars/Navbar";

/** Dashboard pages: the shared page-head header, the analysis tabs, then one scroll area. */
function DashboardLayout() {
  return (
    <main className="main-container gap-2">
      <Navbar />
      <div className="d-flex px-2 pt-1">
        <DashboardTabs />
      </div>
      <div className="flex-grow-1 overflow-y-auto overflow-x-hidden scrollbar-xs" style={{ minHeight: 0 }}>
        <Outlet />
      </div>
    </main>
  );
}
export default DashboardLayout;
