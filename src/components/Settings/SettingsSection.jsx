import { PenLine } from "lucide-react";
import { Children, Fragment, isValidElement } from "react";
import { useSelector } from "react-redux";
import HorizontalLine from "../DashedLine/HorizontalLine";
import T, { tr } from "../../i18n/T";

export function useSettingsTone() {
  const darkMode = useSelector((state) => state.theme.darkMode);
  return {
    darkMode,
    card: darkMode ? "dark-bg profile-card--dark" : "white-bg",
    row: darkMode ? "hover-bg-iron-900" : "hover-bg-iron-50",
    iconWrap: darkMode ? "bg-iron-900 text-iron-300" : "bg-iron-100 text-iron-600",
  };
}

export function SettingsRow({ icon: Icon, label, value, emptyText, plain, onClick, readOnly = false }) {
  const tone = useSettingsTone();
  const content = (
    <>
      <span className={`profile-row__icon d-grid place-items-center rounded-circle flex-shrink-0 ${tone.iconWrap}`}>
        <Icon size={16} strokeWidth={1.75} />
      </span>
      <span className="d-flex flex-column flex-grow-1 overflow-hidden gap-1">
        <span className="text-iron-500 font-size-xs lh-none"><T>{label}</T></span>
        <span
          className={`text-truncate lh-tight ${value ? `fw-medium ${plain ? "" : "text-capitalize"}` : readOnly ? "text-iron-400" : "text-primary-600"}`}
        >
          {value || <T>{emptyText}</T>}
        </span>
      </span>
    </>
  );

  if (readOnly) {
    return <div className="profile-row d-flex align-items-center gap-3 w-100 px-3 rounded-3">{content}</div>;
  }

  return (
    <button
      type="button"
      onClick={onClick}
      className={`profile-row d-flex align-items-center gap-3 w-100 px-3 border-0 bg-transparent text-start rounded-3 ${tone.row}`}
    >
      {content}
      <PenLine size={15} strokeWidth={1.75} className="text-iron-400 flex-shrink-0" aria-hidden="true" />
      <span className="visually-hidden">{tr("Edit {{field}}", { field: tr(label).toLowerCase() })}</span>
    </button>
  );
}

/**
 * The divider between rows of a settings card: the app's HorizontalLine in
 * Iron 200 (Iron 800 in dark mode). `inset` is the CSS margin, e.g.
 * "0 1rem 0 4rem" to start under a row's label, past its icon.
 */
export function SettingsDivider({ inset = "0.5rem 0", tone: lineTone = "default" }) {
  const { darkMode } = useSettingsTone();
  const color = lineTone === "danger" ? (darkMode ? "rgba(255, 35, 35, 0.2)" : "var(--red-100)") : darkMode ? "var(--line)" : "var(--iron-200)";
  return <HorizontalLine color={color} thickness={0.4} style={{ margin: inset }} />;
}

/**
 * A titled settings card. `divided` puts a SettingsDivider between rows,
 * starting under the row labels (past the icon) like a settings list;
 * `dividerInset` changes that margin for rows without an icon.
 */
export function SettingsSection({
  title,
  action,
  tone: sectionTone = "default",
  padded = false,
  divided = false,
  dividerInset = "0 1rem 0 4rem",
  children,
}) {
  const tone = useSettingsTone();
  const rows = divided ? Children.toArray(children).filter(isValidElement) : null;
  return (
    <section className="d-flex flex-column gap-2">
      <div className="d-flex align-items-end justify-content-between gap-2 px-1">
        <span
          className={`font-size-xs fw-semibold text-uppercase tracking-wider ${sectionTone === "danger" ? "text-red-600" : "text-iron-500"}`}
        >
          <T>{title}</T>
        </span>
        {action}
      </div>
      <div
        className={`profile-card border rounded-4 d-flex flex-column ${padded ? "p-3" : "p-1"} ${
          sectionTone === "danger" ? "settings-card--danger" : ""
        } ${tone.card}`}
      >
        {divided
          ? rows.map((row, index) => (
              <Fragment key={row.key ?? index}>
                {index > 0 && <SettingsDivider inset={dividerInset} tone={sectionTone} />}
                {row}
              </Fragment>
            ))
          : children}
      </div>
    </section>
  );
}
