import { Check, ChevronRight, GraduationCap, School, ShieldCheck, Users } from "lucide-react";
import Button from "../Buttons/Button";
import { tr } from "../../i18n/T";

/**
 * Choosing who an event or announcement is for: the groups, one option per
 * group, and a summary of who in a group has been picked. The audience state
 * is the one both flows keep:
 *   { types: ["students", ...], targeting: { students, teachers, administrators } }
 */
export const AUDIENCE_GROUPS = [
  {
    key: "school_wide",
    icon: School,
    get title() { return tr("Whole school"); },
    get description() { return tr("Every student, teacher and administrator."); },
    count: (n) => (n === 1 ? tr("1 person") : tr("{{count}} people", { count: n })),
  },
  {
    key: "students",
    icon: GraduationCap,
    get title() { return tr("Students"); },
    get description() { return tr("By department, specialty, level or by name."); },
    count: (n) => (n === 1 ? tr("1 student") : tr("{{count}} students", { count: n })),
  },
  {
    key: "teachers",
    icon: Users,
    get title() { return tr("Teachers"); },
    get description() { return tr("By department, specialty, level or by name."); },
    count: (n) => (n === 1 ? tr("1 teacher") : tr("{{count}} teachers", { count: n })),
  },
  {
    key: "schoolAdmins",
    icon: ShieldCheck,
    get title() { return tr("Administrators"); },
    get description() { return tr("Pick the administrators by name."); },
    count: (n) => (n === 1 ? tr("1 administrator") : tr("{{count}} administrators", { count: n })),
  },
];

const plural = (n, one, many) => (n === 1 ? tr(one) : tr(many, { count: n }));

/** What has been picked for a group: "2 departments · 1 level", or null. */
export function targetSummary(key, targeting) {
  const group = key === "schoolAdmins" ? targeting?.administrators : targeting?.[key];
  if (!group) return null;
  const criteria = group.criteria ?? {};
  const parts = [
    criteria.departmentIds?.length && plural(criteria.departmentIds.length, "1 department", "{{count}} departments"),
    criteria.specialtyIds?.length && plural(criteria.specialtyIds.length, "1 specialty", "{{count}} specialties"),
    criteria.levelIds?.length && plural(criteria.levelIds.length, "1 level", "{{count}} levels"),
    group.individualIds?.length && plural(group.individualIds.length, "1 person by name", "{{count}} people by name"),
  ].filter(Boolean);
  return parts.length ? parts.join(" · ") : null;
}

/**
 * One group of people: tick it, then say who in it is included. A ticked
 * group that is not set up yet says so (`pendingText`), since it cannot be
 * published that way.
 */
export function AudienceOption({ option, count, selected, summary, pendingText, onToggle, onConfigure }) {
  const Icon = option.icon;
  const configurable = option.key !== "school_wide";
  return (
    <div
      role="checkbox"
      aria-checked={selected}
      tabIndex={0}
      onClick={onToggle}
      onKeyDown={(e) => {
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          onToggle();
        }
      }}
      // Bootstrap's .border is !important, so a picked option sets its own border.
      className={`rounded-3 d-flex flex-column ${selected ? "bg-primary-50" : "border"}`}
      style={{
        cursor: "pointer",
        border: selected ? "1px solid var(--primary-color-500)" : undefined,
        transition: "background-color 140ms ease, border-color 140ms ease",
      }}
    >
      <div className="d-flex flex-row align-items-center gap-2 p-2">
        <span
          className={`d-grid rounded-2 border flex-shrink-0 ${selected ? "bg-primary-500 border-primary-500 text-white" : ""}`}
          style={{ width: "1rem", height: "1rem", placeItems: "center" }}
          aria-hidden="true"
        >
          {selected && <Check size={11} strokeWidth={3} />}
        </span>
        <span
          className="d-grid rounded-3 bg-primary-100 text-primary-600 flex-shrink-0"
          style={{ width: "2rem", height: "2rem", placeItems: "center" }}
          aria-hidden="true"
        >
          <Icon size={15} strokeWidth={1.75} />
        </span>
        <div className="d-flex flex-column overflow-hidden flex-grow-1">
          <span className="fw-semibold">{option.title}</span>
          <span className="font-size-xs text-iron-500 text-truncate">{option.description}</span>
        </div>
        <span className="font-size-xs text-iron-500 flex-shrink-0">{option.count(count)}</span>
      </div>
      {selected && configurable && (
        <div
          className="d-flex flex-row align-items-center justify-content-between gap-2 px-2 py-1"
          style={{ borderTop: "1px solid var(--primary-color-200)" }}
        >
          {summary ? (
            <span className="font-size-xs text-iron-600 text-truncate">{summary}</span>
          ) : (
            <span className="font-size-xs text-warning-emphasis">{pendingText}</span>
          )}
          <Button
            variant="link"
            className="flex-shrink-0"
            onClick={(e) => {
              e.stopPropagation();
              onConfigure();
            }}
          >
            {summary ? tr("Change") : tr("Set up")}
            <ChevronRight size={13} strokeWidth={1.75} />
          </Button>
        </div>
      )}
    </div>
  );
}

/**
 * What still has to be chosen before the audience is complete: "none" when no
 * group is ticked, else the first ticked group with nobody picked in it, or
 * null when everything is set.
 */
export function unsetAudienceGroup(audience) {
  if (!audience?.types?.length) return "none";
  if (audience.types.includes("school_wide")) return null;

  const { students, teachers, administrators } = audience.targeting ?? {};
  const noCriteria = (group) =>
    !group ||
    ((group.individualIds ?? []).length === 0 &&
      Object.values(group.criteria ?? {}).every((ids) => (ids ?? []).length === 0));

  if (audience.types.includes("students") && noCriteria(students)) return "students";
  if (audience.types.includes("teachers") && noCriteria(teachers)) return "teachers";
  if (audience.types.includes("schoolAdmins") && (administrators?.individualIds ?? []).length === 0)
    return "schoolAdmins";
  return null;
}
