import { useSelector } from "react-redux";
import { Outlet } from "react-router-dom";
import DashboardTabs from "../components/Dashboard/DashboardTabs";
import Navbar from "../components/NavBars/Navbar";

/**
 * In light mode the dashboard sits on white, edge to edge: the container
 * reaches over the app's content gutter (negative margin) and pads it back,
 * so the layout doesn't move. main-container is content-box, so the sizes
 * still add up.
 */
const WHITE_PAGE = {
  background: "#fff",
  margin: "0 calc(var(--app-gutter) * -1) calc(var(--app-gutter) * -1)",
  padding: "0 var(--app-gutter) var(--app-gutter)",
};

/** Dashboard pages: the shared page-head header, the analysis tabs, then one scroll area. */
function DashboardLayout() {
  const darkMode = useSelector((state) => state.theme.darkMode);
  return (
    <main className="main-container gap-2" style={darkMode ? undefined : WHITE_PAGE}>
      <Navbar />
      <div className="d-flex pt-1">
        <DashboardTabs />
      </div>
      {/* position-relative: hidden screen-reader text inside is clipped here instead of stretching the window. */}
      <div className="flex-grow-1 overflow-y-auto overflow-x-hidden scrollbar-xs pe-1 position-relative" style={{ minHeight: 0 }}>
        <Outlet />
      </div>
    </main>
  );
}
export default DashboardLayout;
