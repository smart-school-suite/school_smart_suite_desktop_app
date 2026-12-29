import { GraduationCap } from "lucide-react";
import { Switch } from "../../components/FormComponents/InputComponents";
import T, { tr } from "../../i18n/T";

/**
 * Whether a specialty is a graduation class: at the end of the year its
 * students graduate (promotion hands them to graduation) instead of moving
 * up to the next level.
 */
function GraduationClassToggle({ checked, onChange, note }) {
  return (
    <label
      className={`d-flex flex-row align-items-center justify-content-between gap-3 border rounded-3 p-2 pointer-cursor mb-0 ${
        checked ? "border-primary-500 primary-background-50" : ""
      }`}
    >
      <span className="d-flex flex-row align-items-start gap-2">
        <span
          className={`d-grid flex-shrink-0 rounded-3 ${checked ? "bg-primary-500 text-white" : "bg-primary-100 text-primary-600"}`}
          style={{ width: "2rem", height: "2rem", placeItems: "center" }}
          aria-hidden="true"
        >
          <GraduationCap size={16} strokeWidth={1.75} />
        </span>
        <span className="d-flex flex-column gap-1">
          <span className="fw-medium"><T>Graduation class</T></span>
          <span className="text-iron-500 font-size-xs">
            {checked
              ? tr("Students who pass graduate at the end of the year. They are not promoted to another level.")
              : tr("Students who pass are promoted to the next level at the end of the year.")}
          </span>
          {note && <span className="text-iron-500 font-size-xs">{note}</span>}
        </span>
      </span>
      <Switch checked={Boolean(checked)} onChange={onChange} role="switch" aria-label={tr("Graduation class")} />
    </label>
  );
}

export default GraduationClassToggle;
