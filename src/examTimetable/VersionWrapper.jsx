import { Icon } from "@iconify/react";
import { AnimatePresence, motion } from "framer-motion";
import { useMemo, useState } from "react";
import toast from "react-hot-toast";
import { useDispatch, useStore } from "react-redux";
import { Drawer } from "../components/drawer/Drawer";
import ToastSuccess from "../components/Toast/ToastSuccess";
import ToastWarning from "../components/Toast/ToastWarning";
import { defaultConstraints } from "../Slices/ExamTimetable/examTimetableSlice";
import { useApplyExamTimetableDefaults } from "../hooks/examTimetableGeneration/useExamTimetableDefaults";
import { constraintCount } from "../utils/examTimetable/buildRequest";
import { SCHEDULER_STATUS } from "../utils/semesterTimetable/schedulerStatus";
import { examTimetableConstraintMap } from "./constraints/constraintMap";
import { useJointCourseReadiness } from "./constraints/fields";
import "../styles/constraintWizard.css";
import { useKindState, useTimetableKind } from "./TimetableKindContext";
import Button from "../components/Buttons/Button";
import { DRAWER_SIZE, MODAL_SIZE } from "@/constants/ui";
import CustomModal from "../components/Modals/Modal";
import DeleteVersionDialog, { versionDeleteBlocker } from "./DeleteVersionDialog";
import NewVersionDialog from "./NewVersionDialog";
import CopySettingsDialog from "./CopySettingsDialog";
import { useVersionSettingsStatus, useVersionSettingsSync } from "./useVersionSettings";
import { CLEARABLE, isConfigured } from "../utils/examTimetable/versionSettings";
import T, { tr } from "../i18n/T";
const CATEGORY_ICONS = {
  schedule_constraint: "lucide:calendar-clock",
  course_constraint: "lucide:book-open",
  hall_constraint: "lucide:door-open",
  invigilator_constraint: "lucide:user-round-check",
  assignment_constraint: "lucide:link-2",
};

const collapse = {
  initial: { height: 0, opacity: 0 },
  animate: { height: "auto", opacity: 1 },
  exit: { height: 0, opacity: 0 },
  transition: { duration: 0.18, ease: "easeInOut" },
};

/** Left panel of the exam timetable page: versions of the selected exam and its constraints. */
function VersionWrapper() {
  const kind = useTimetableKind();
  // The constraints start from the school's Exam Timetable Settings.
  useApplyExamTimetableDefaults(kind);
  // Each version keeps its own settings: load them on selection, save edits back.
  useVersionSettingsSync();
  return (
    <aside className="ctl" aria-label={tr("{{Noun}} timetable versions and constraints", { Noun: kind.Noun })}>
      <div className="ctl-top">
        <CreateVersion />
      </div>
      <VersionList />
      <ConstraintNavigator />
    </aside>
  );
}
export default VersionWrapper;

function VersionList() {
  const kind = useTimetableKind();
  const dispatch = useDispatch();
  const [open, setOpen] = useState(true);
  const exam = useKindState((state) => state.exam);
  const selected = useKindState((state) => state.timetableVersion);
  const { data, isLoading, error } = kind.queries.useVersions(exam?.id);
  const list = data?.data ?? [];
  // The selected version's settings are live in the store; the list lags.
  const settings = useVersionSettingsStatus();
  const [deleting, setDeleting] = useState(null); // { version, configuredCount }
  const [dialog, setDialog] = useState(null); // "duplicate" | "copy"
  const offerUndo = useConstraintUndo();
  const selectedInList = list.find((version) => version.id === selected?.id) ?? null;
  const hasOthers = list.some((version) => version.id !== selectedInList?.id);

  return (
    <section className="ctl-group ctl-group--versions">
      <button type="button" className="ctl-group__head" onClick={() => setOpen((value) => !value)} aria-expanded={open}>
        <span className="ctl-group__title"><T>Versions</T></span>
        {list.length > 0 && <span className="ctl-group__count">{list.length}</span>}
        <Icon icon="lucide:chevron-down" width={14} height={14} className={`ctl-group__chev ${open ? "is-open" : ""}`} />
      </button>

      <AnimatePresence initial={false}>
        {open && (
          <motion.div className="ctl-scroll" {...collapse}>
            {isLoading ? (
              [...Array(4)].map((_, index) => <div key={index} className="ctl-skeleton" />)
            ) : error ? (
              <p className="ctl-empty ctl-empty--error"><T>Could not load versions.</T></p>
            ) : !exam ? (
              <p className="ctl-empty">Select {kind.id === "exam" ? "an exam" : "a resit exam"} to see its versions.</p>
            ) : list.length === 0 ? (
              <p className="ctl-empty"><T>No versions yet. Create one above, or generate.</T></p>
            ) : (
              <ul className="ctl-list">
                {list.map((version) => {
                  const isSelected = selected?.id === version.id;
                  const configuredCount = isSelected ? settings.configured.length : version.configured_constraints?.length ?? 0;
                  const changed = isSelected ? settings.changedSinceGeneration : version.settings_changed;
                  const blocker = versionDeleteBlocker(version, kind);
                  return (
                    <li key={version.id} className={`ctl-row ${isSelected ? "" : "has-action"}`}>
                      <button
                        type="button"
                        className={`ctl-item ${isSelected ? "is-active" : ""}`}
                        aria-current={isSelected ? "true" : undefined}
                        onClick={() => dispatch(kind.actions.setVersion(version))}
                        title={changed ? tr("Settings changed since this timetable was generated") : undefined}
                      >
                        <span className="ctl-item__label">{version.label}</span>
                        <span className="ctl-item__meta">
                          {configuredCount > 0 && <span className="ctl-item__hint">{configuredCount} set</span>}
                          {changed && <span className="ctl-tag ctl-tag--warn"><T>Edited</T></span>}
                          {version.scheduler_status === SCHEDULER_STATUS.GENERATING && (
                            <Icon icon="lucide:loader-circle" width={14} height={14} className="ctl-spin" aria-label={tr("Generating")} />
                          )}
                          {version.is_active ? (
                            <span className="ctl-tag ctl-tag--active" title={tr("The timetable students and invigilators see")}><T>Active</T></span>
                          ) : (
                            version.is_latest && <span className="ctl-tag ctl-tag--latest"><T>Latest</T></span>
                          )}
                        </span>
                      </button>
                      {!isSelected && (
                        <button
                          type="button"
                          className="ctl-remove"
                          title={blocker ?? tr("Delete {{label}}", { label: version.label })}
                          aria-label={tr("Delete {{label}}", { label: version.label })}
                          onClick={() => setDeleting({ version, configuredCount })}
                        >
                          <Icon icon="lucide:trash-2" width={13} height={13} />
                        </button>
                      )}
                      {isSelected && (
                        <div className="ctl-version-bar" role="toolbar" aria-label={tr("{{label}} actions", { label: selectedInList.label })}>
                          <button type="button" className="ctl-bar-btn" onClick={() => setDialog("duplicate")} title={tr("Create a new version that starts with {{label}}'s settings", { label: selectedInList.label })}>
                            <Icon icon="lucide:copy-plus" width={13} height={13} />
                            <T>Duplicate</T>
                          </button>
                          <button
                            type="button"
                            className="ctl-bar-btn"
                            disabled={!hasOthers}
                            onClick={() => setDialog("copy")}
                            title={hasOthers ? tr("Replace {{label}}'s settings with another version's", { label: selectedInList.label }) : tr("Create another version first")}
                          >
                            <Icon icon="lucide:arrow-down-to-line" width={13} height={13} />
                            <T>Copy from…</T>
                          </button>
                          <button
                            type="button"
                            className="ctl-bar-btn ctl-bar-btn--danger"
                            onClick={() => setDeleting({ version: selectedInList, configuredCount: settings.configured.length })}
                            title={versionDeleteBlocker(selectedInList, kind) ?? tr("Delete {{label}}", { label: selectedInList.label })}
                          >
                            <Icon icon="lucide:trash-2" width={13} height={13} />
                            <T>Delete</T>
                          </button>
                        </div>
                      )}
                    </li>
                  );
                })}
              </ul>
            )}
          </motion.div>
        )}
      </AnimatePresence>

      <CustomModal show={dialog === "duplicate"} handleClose={() => setDialog(null)} size={MODAL_SIZE.MD} centered>
        {dialog === "duplicate" && <NewVersionDialog versions={list} initialSource={selectedInList?.id} handleClose={() => setDialog(null)} />}
      </CustomModal>
      <CustomModal show={dialog === "copy"} handleClose={() => setDialog(null)} size={MODAL_SIZE.MD} centered>
        {dialog === "copy" && selectedInList && (
          <CopySettingsDialog
            target={selectedInList}
            versions={list}
            handleClose={() => setDialog(null)}
            onCopied={({ previous, from }) =>
              offerUndo({
                title: tr("Settings Copied"),
                description: tr("{{target}} now has {{source}}'s settings.", { target: selectedInList.label, source: from?.label ?? tr("the other version") }),
                previous,
              })
            }
          />
        )}
      </CustomModal>

      <CustomModal show={Boolean(deleting)} handleClose={() => setDeleting(null)} size={MODAL_SIZE.MD} centered>
        {deleting && <DeleteVersionDialog version={deleting.version} configuredCount={deleting.configuredCount} handleClose={() => setDeleting(null)} />}
      </CustomModal>
    </section>
  );
}

function CreateVersion() {
  const kind = useTimetableKind();
  const exam = useKindState((state) => state.exam);
  const { data } = kind.queries.useVersions(exam?.id);
  const [open, setOpen] = useState(false);

  const create = () => {
    if (!exam) {
      toast.custom(<ToastWarning title={kind.id === "exam" ? tr("Exam Required") : tr("Resit Exam Required")} description={tr("Select {{value}} before creating timetable versions.", { value: kind.id === "exam" ? tr("an exam") : tr("a resit exam") })} />);
      return;
    }
    setOpen(true);
  };

  return (
    <>
      <Button variant="secondary" block onClick={create}>
        <Icon icon="lucide:layers" width={16} height={16} />
        <span><T>New version</T></span>
        <Icon icon="lucide:plus" width={16} height={16} className="ctl-new__plus" />
      </Button>
      <CustomModal show={open} handleClose={() => setOpen(false)} size={MODAL_SIZE.MD} centered>
        {open && <NewVersionDialog versions={data?.data ?? []} handleClose={() => setOpen(false)} />}
      </CustomModal>
    </>
  );
}

const typeTag = (type) => {
  const value = String(type ?? "").toLowerCase();
  if (value.includes("hard")) return "hard";
  if (value.includes("soft")) return "soft";
  return null;
};

const matches = (constraint, category, query) =>
  !query ||
  query
    .split(/\s+/)
    .filter(Boolean)
    .every((term) => [constraint.name, constraint.description, category].filter(Boolean).join(" ").toLowerCase().includes(term));

// Only the latest change can be undone: a new one replaces the previous toast.
let lastUndoToast = null;

/**
 * Constraint changes from the sidebar (clear, clear all, copy from another
 * version) act at once and offer Undo, so a click is never lost to a confirm
 * step. Undo only applies to the exam it was made for.
 */
function useConstraintUndo() {
  const kind = useTimetableKind();
  const dispatch = useDispatch();
  const store = useStore();
  const current = () => store.getState()[kind.stateKey];
  return ({ title, description, previous }) => {
    const examId = current()?.exam?.id ?? null;
    const versionId = current()?.timetableVersion?.id ?? null;
    if (lastUndoToast) toast.remove(lastUndoToast);
    const id = (lastUndoToast = `exam-constraint-undo-${Date.now()}`);
    const dismiss = () => {
      toast.dismiss(id);
      setTimeout(() => toast.remove(id), 200);
    };
    toast.custom(
      (t) => (
        <ToastSuccess
          title={title}
          description={description}
          active={t.visible}
          closeToast={dismiss}
          action={{
            label: tr("Undo"),
            seconds: 8,
            onClick: () => {
              dismiss();
              if ((current()?.exam?.id ?? null) !== examId || (current()?.timetableVersion?.id ?? null) !== versionId) return;
              Object.entries(previous).forEach(([key, value]) => dispatch(kind.actions.setConstraint({ key, value })));
            },
          }}
        />
      ),
      { id, duration: Infinity },
    );
  };
}

function ConstraintNavigator() {
  const kind = useTimetableKind();
  const { data, isLoading, error } = kind.queries.useConstraints();
  const exam = useKindState((state) => state.exam);
  const values = useKindState((state) => state.constraints);
  const defaults = useKindState((state) => state.defaults);
  const [query, setQuery] = useState("");
  const [openIds, setOpenIds] = useState(() => new Set(["schedule_constraint"]));
  const [active, setActive] = useState(null);
  const jointReadiness = useJointCourseReadiness();

  const categories = data?.data ?? [];
  const normalised = query.trim().toLowerCase();
  const filtered = useMemo(
    () =>
      categories
        .map((category) => ({ ...category, constraints: category.constraints.filter((item) => matches(item, category.category, normalised)) }))
        .filter((category) => category.constraints.length > 0),
    [categories, normalised],
  );
  const total = categories.reduce((sum, category) => sum + category.constraints.length, 0);
  const disabled = !exam;

  const toggle = (id) =>
    setOpenIds((current) => {
      const next = new Set(current);
      next.has(id) ? next.delete(id) : next.add(id);
      return next;
    });

  const close = () => setActive(null);
  const Editor = active ? examTimetableConstraintMap[active.key]?.component : null;

  const dispatch = useDispatch();
  const store = useStore();
  const configured = new Set(CLEARABLE.filter((key) => isConfigured(values, key, defaults)));
  const current = () => store.getState()[kind.stateKey];

  const offerUndo = useConstraintUndo();

  const reset = (key) => dispatch(kind.actions.setConstraint({ key, value: defaultConstraints(defaults ?? undefined)[key] }));

  const removeConstraint = (constraint) => {
    const previous = { [constraint.key]: current()?.constraints?.[constraint.key] };
    reset(constraint.key);
    offerUndo({
      title: tr("Constraint Removed"),
      description: ["operational_period", "session_duration"].includes(constraint.key)
        ? tr("{{name}} is back to its default.", { name: constraint.name })
        : tr("{{name}} is no longer configured.", { name: constraint.name }),
      previous,
    });
  };

  const clearAll = () => {
    const saved = current()?.constraints ?? {};
    const previous = Object.fromEntries([...configured].map((key) => [key, saved[key]]));
    configured.forEach(reset);
    offerUndo({
      title: tr("Constraints Cleared"),
      description: tr("All constraint settings of this {{noun}} were removed.", { noun: kind.noun }),
      previous,
    });
  };

  return (
    <section className="ctl-group ctl-group--constraints">
      <div className="ctl-group__head" role="presentation">
        <span className="ctl-group__title"><T>Constraints</T></span>
        {total > 0 && (
          <span className="ctl-group__count">
            {!disabled ? tr("{{count}} of {{total}} set", { count: configured.size, total }) : total}
          </span>
        )}
        {!disabled && total > 0 && (
          <button
            type="button"
            className="ctl-head-action"
            disabled={configured.size === 0}
            title={configured.size ? tr("Remove every constraint setting (you can undo)") : tr("No constraint is set yet")}
            onClick={clearAll}
          >
            <T>Clear all</T>
          </button>
        )}
      </div>

      {total > 0 && (
        <div className="ctl-search">
          <Icon icon="lucide:search" width={14} height={14} className="ctl-search__icon" />
          <input
            type="search"
            className="ctl-search__input"
            placeholder={tr("Find a constraint")}
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            onKeyDown={(event) => event.key === "Escape" && setQuery("")}
            aria-label={tr("Find a constraint")}
          />
          {query && (
            <button type="button" className="ctl-search__clear" onClick={() => setQuery("")} aria-label={tr("Clear search")}>
              <Icon icon="lucide:x" width={14} height={14} />
            </button>
          )}
        </div>
      )}

      {disabled && !isLoading && !error && (
        <div className="ctl-notice">
          <Icon icon="lucide:info" width={14} height={14} />
          <span>Select {kind.id === "exam" ? "an exam" : "a resit exam"} to configure its constraints.</span>
        </div>
      )}

      <div className="ctl-scroll">
        {isLoading ? (
          [...Array(5)].map((_, index) => <div key={index} className="ctl-skeleton" />)
        ) : error ? (
          <p className="ctl-empty ctl-empty--error"><T>Could not load constraints.</T></p>
        ) : filtered.length === 0 ? (
          <p className="ctl-empty">{normalised ? tr("No constraints match “{{value}}”.", { value: query.trim() }) : tr("No constraints available.")}</p>
        ) : (
          filtered.map((category) => {
            const isOpen = Boolean(normalised) || openIds.has(category.id);
            return (
              <div className="ctl-cat" key={category.id}>
                <button type="button" className="ctl-cat__head" disabled={disabled} onClick={() => toggle(category.id)} aria-expanded={isOpen}>
                  <span className="ctl-cat__icon">
                    <Icon icon={CATEGORY_ICONS[category.key] ?? "lucide:sliders-horizontal"} width={14} height={14} />
                  </span>
                  <span className="ctl-cat__name">{category.category}</span>
                  <span className="ctl-cat__count">{category.constraints.length}</span>
                  <Icon icon="lucide:chevron-down" width={14} height={14} className={`ctl-group__chev ${isOpen && !disabled ? "is-open" : ""}`} />
                </button>

                <AnimatePresence initial={false}>
                  {isOpen && !disabled && (
                    <motion.div className="ctl-cat__body" {...collapse}>
                      <ul className="ctl-cat__list">
                        {category.constraints.map((constraint) => {
                          const ready = Boolean(examTimetableConstraintMap[constraint.key]);
                          const readOnly = Boolean(constraint.read_only || examTimetableConstraintMap[constraint.key]?.readOnly);
                          const tag = typeTag(constraint.type);
                          const count = readOnly ? 0 : constraintCount(values, constraint.key);
                          const waiting = readOnly && kind.joint.needsTime ? jointReadiness.unscheduled.length : 0;
                          const isSet = ready && !readOnly && configured.has(constraint.key);
                          return (
                            <li key={constraint.id} className={`ctl-row ${isSet ? "is-set has-action" : ""}`}>
                              <button
                                type="button"
                                className={`ctl-item ${active?.key === constraint.key ? "is-active" : ""}`}
                                disabled={!ready}
                                onClick={() => setActive({ ...constraint, category: category.category })}
                                title={
                                  !ready
                                    ? tr("This constraint can't be configured yet")
                                    : readOnly
                                      ? `Read only. ${waiting ? `${waiting} joint course(s) have no exam time yet, so generation is blocked.` : `${jointReadiness.scheduled.length} ${kind.joint.rowLabel.toLowerCase()} with a fixed time.`}`
                                      : constraint.description || constraint.name
                                }
                              >
                                <span className={`ctl-dot ${isSet ? "is-set" : ""}`} aria-hidden="true" />
                                <span className="ctl-item__label">
                                  {constraint.name}
                                  {isSet && <span className="visually-hidden"> ({tr("configured")})</span>}
                                </span>
                                <span className="ctl-item__meta">
                                  {waiting > 0 && <span className="ctl-tag ctl-tag--warn">{waiting} to set</span>}
                                  {count > 0 && <span className="ctl-tag ctl-tag--latest">{count}</span>}
                                  {!ready ? (
                                    <span className="ctl-tag ctl-tag--soon"><T>Soon</T></span>
                                  ) : readOnly ? (
                                    <span className="ctl-tag ctl-tag--readonly" aria-label={tr("Read only")}>
                                      <Icon icon="lucide:lock" width={10} height={10} />
                                    </span>
                                  ) : (
                                    tag && <span className={`ctl-tag ctl-tag--${tag}`}>{tag}</span>
                                  )}
                                </span>
                              </button>
                              {isSet && (
                                <button
                                  type="button"
                                  className="ctl-remove"
                                  title={tr("Remove {{name}} settings (you can undo)", { name: constraint.name })}
                                  aria-label={tr("Remove {{name}} settings", { name: constraint.name })}
                                  onClick={(event) => {
                                    event.stopPropagation();
                                    removeConstraint(constraint);
                                  }}
                                >
                                  <Icon icon="lucide:x" width={13} height={13} />
                                </button>
                              )}
                            </li>
                          );
                        })}
                      </ul>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            );
          })
        )}
      </div>

      <Drawer isOpen={Boolean(Editor)} onClose={close} placement="right" size={DRAWER_SIZE.LG} title={active?.name} closeOnOutsideClick={false} showHeader={false}>
        {Editor && <Editor handleClose={close} constraint={active} />}
      </Drawer>
    </section>
  );
}
