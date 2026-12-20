import { motion } from "framer-motion";
import { useSelector } from "react-redux";
import { Outlet, useLocation, useNavigate } from "react-router-dom";
import Button from "../components/Buttons/Button";
import DrawerTrigger from "../components/drawer/DrawerTrigger";
import CreateExpenseCategory from "../DrawerContent/ExpenseCategory/CreateExpenseCategory";
import CreateSchoolExpense from "../DrawerContent/SchoolExpenses/CreateSchoolExpense";
import { MoneyIcon } from "../icons/Icons";
import T from "../i18n/T";
const CATEGORY_PATH = "/school-expense-category";
function SchoolExpensesLayout() {
  const darkMode = useSelector((state) => state.theme.darkMode);
  const sideBarData = [
    {
      title: "Expenses",
      icon: "mage:dashboard-4-fill",
      path: "/school-expenses",
    },
    {
      title: "Expenses Category",
      icon: "f7:speaker-2-fill",
      path: "/school-expense-category",
    },
  ];

  const navigate = useNavigate();
  const location = useLocation();
  const onCategories = location.pathname === CATEGORY_PATH;
  return (
    <>
      <main className="main-container gap-2">
        <div className="page-head">
          <div className="d-flex flex-row align-items-center justify-content-between">
            <div className="d-flex align-items-center gap-2">
              <div
                className={`${
                  darkMode ? "dark-mode-active" : "light-mode-active"
                } d-flex justify-content-center align-items-center`}
                style={{
                  width: "2rem",
                  height: "2rem",
                  borderRadius: "0.5rem",
                }}
              >
                <MoneyIcon size={16} />
              </div>
              <span className="font-size-sm fw-semibold">
                <T>Manage School Expense</T>
              </span>
            </div>
            <div className="d-flex flex-row align-items-center gap-2">
              <DrawerTrigger
                key={onCategories ? "category" : "expense"}
                title={onCategories ? "Create Expense Category" : "Create School Expense"}
                placement="right"
                drawerChildren={onCategories ? CreateExpenseCategory : CreateSchoolExpense}
              >
                <Button className="text-capitalize">
                  <span>{onCategories ? "Create Category" : "Create Expense"}</span>
                </Button>
              </DrawerTrigger>
            </div>
          </div>
          <div className="page-head__tabs d-flex flex-row align-items-center gap-4 font-size-sm">
            {sideBarData.map((tab) => {
              const isActive = location.pathname === tab.path;
              return (
                <div
                  key={tab.path}
                  className="d-flex flex-column gap-1 position-relative"
                >
                  <button
                    onClick={() => navigate(tab.path)}
                    className={`border-none transparent-bg transition-four-sec ${
                      isActive ? "color-primary fw-medium" : "text-muted"
                    }`}
                  >
                    <div className="d-flex flex-row align-items-center gap-1">
                      <span><T>{tab.title}</T></span>
                    </div>
                  </button>
                  <div
                    style={{
                      height: "0.1rem",
                      width: "100%",
                      position: "relative",
                    }}
                  >
                    {isActive ? (
                      <motion.div
                        layoutId="activeUnderline"
                        className="position-absolute start-0 end-0 bottom-0"
                        style={{
                          height: "0.1rem",
                          background: "#0ea7e9",
                        }}
                        transition={{
                          type: "spring",
                          stiffness: 380,
                          damping: 30,
                        }}
                      />
                    ) : null}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
        <div className="h-100">
          <Outlet />
        </div>
      </main>
    </>
  );
}
export default SchoolExpensesLayout;
