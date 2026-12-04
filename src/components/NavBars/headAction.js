// Square header control (search, notifications) in the dashboard's page-head,
// 2rem like the other page-head actions.
export const HEAD_ACTION = "d-grid flex-shrink-0 rounded-3 border cursor-pointer transition-all";
export const HEAD_ACTION_SIZE = { width: "2rem", height: "2rem", placeItems: "center" };
export const headActionTone = (darkMode) =>
  darkMode ? "dark-bg text-iron-300 hover-bg-iron-900" : "bg-white text-iron-600 hover-bg-iron-100";
