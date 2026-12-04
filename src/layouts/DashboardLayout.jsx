import { Outlet } from "react-router-dom";
import Navbar from "../components/NavBars/Navbar";

/** Dashboard pages: the shared page-head header and one scroll area below it. */
function DashboardLayout() {
  return (
    <main className="main-container gap-2">
      <Navbar />
      <div className="flex-grow-1 overflow-y-auto overflow-x-hidden scrollbar-xs" style={{ minHeight: 0 }}>
        <Outlet />
      </div>
    </main>
  );
}
export default DashboardLayout;
