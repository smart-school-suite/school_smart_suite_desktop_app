import { Icon } from "@iconify/react";
import { AnimatePresence, motion } from "framer-motion";
import { useMemo, useState } from "react";
import toast from "react-hot-toast";
import { useDispatch, useSelector, useStore } from "react-redux";
import { useSemesterJointCourses } from "../../hooks/semesterTimetable/useSemesterJointCourses";
import { useVersionSettingsStatus } from "../../hooks/semesterTimetable/useVersionConstraints";
import { useGetSemesterTimetableConstraints } from "../../hooks/semesterTimetable/useGetSemesterTimetableConstraint";
import { useGetSemesterTimetableVersions } from "../../hooks/semesterTimetable/useGetSemesterTimetableVersion";
import {
  clearAllConstraints,
  clearConstraint,
  loadConstraints,
  restoreConstraint,
  setTimetableVersion,
} from "../../Slices/SemesterTimetable/semesterTimetableSlice";
import { CONSTRAINT_STATE } from "../../utils/semesterTimetable/constraintConfig";
import DeleteVersionDialog, { versionDeleteBlocker } from "./DeleteVersionDialog";
import NewVersionDialog from "./NewVersionDialog";
import { semesterTimetableConstraintMap } from "../../utils/maps/semesterTimetable/importSemesterTimetableMap";
import { SCHEDULER_STATUS } from "../../utils/semesterTimetable/schedulerStatus";
import { Drawer } from "../drawer/Drawer";
import CustomModal from "../Modals/Modal";
import ToastSuccess from "../Toast/ToastSuccess";
import ToastWarning from "../Toast/ToastWarning";
import Button from "../Buttons/Button";
import "../../styles/constraintWizard.css";
import { DRAWER_SIZE, MODAL_SIZE } from "@/constants/ui";
import T, { tr } from "../../i18n/T";

const CATEGORY_ICONS = {
  schedule_constraint: "lucide:calendar-clock",
  teacher_constraint: "lucide:user-round",
  course_constraint: "lucide:book-open",
  hall_constraint: "lucide:door-open",
  assignment_constraint: "lucide:link-2",
};

/** The constraint Undo toast on screen, if any; a new clear replaces it. */
let lastUndoToast = null;

const collapse = {
  initial: { height: 0, opacity: 0 },
  animate: { height: "auto", opacity: 1 },
  exit: { height: 0, opacity: 0 },
  transition: { duration: 0.18, ease: "easeInOut" },
};

function ConstraintVersionWrapper() {
  const semesterTimetable = useSelector((state) => state.semesterTimetable);
  return (
    <aside className="ctl" aria-label={tr("Timetable versions and constraints")}>
      <div className="ctl-top">
        <CreateVersion semesterTimetable={semesterTimetable} />
      </div>
      <VersionList semesterTimetable={semesterTimetable} />
      <ConstraintNavigator />
    </aside>
  );
}
export default ConstraintVersionWrapper;

/* -------------------------------------------------------------------------- */
/* Versions                                                                   */
/* -------------------------------------------------------------------------- */

function VersionList({ semesterTimetable }) {
  const dispatch = useDispatch();
  const [open, setOpen] = useState(true);
  const selectedVersion = useSelector(
    (state) => state.semesterTimetable.timetableVersion,
  );
  const {
    data: versions,
    isLoading,
    error: versionsError,
  } = useGetSemesterTimetableVersions(semesterTimetable?.schoolSemester?.id);

  // Selecting a default version and keeping it fresh is handled by
  // useSyncSelectedTimetableVersion on the page, so a refetch (e.g. polling
  // during generation) never overrides the version the user picked.
  const list = versions?.data ?? [];
  // The selected version's settings are live in the store; the list lags.
  const settings = useVersionSettingsStatus();
  const [deleting, setDeleting] = useState(null); // { version, configuredCount }

  return (
    <section className="ctl-group ctl-group--versions">
      <button
        type="button"
        className="ctl-group__head"
        onClick={() => setOpen((value) => !value)}
        aria-expanded={open}
      >
        <span className="ctl-group__title"><T>Versions</T></span>
        {list.length > 0 && <span className="ctl-group__count">{list.length}</span>}
        <Icon
          icon="lucide:chevron-down"
          width={14}
          height={14}
          className={`ctl-group__chev ${open ? "is-open" : ""}`}
        />
      </button>

      <AnimatePresence initial={false}>
        {open && (
          <motion.div className="ctl-scroll" {...collapse}>
            {isLoading ? (
              [...Array(4)].map((_, index) => (
                <div key={index} className="ctl-skeleton" />
              ))
            ) : versionsError ? (
              <p className="ctl-empty ctl-empty--error">
                <T>Could not load versions.</T>
              </p>
            ) : !semesterTimetable?.schoolSemester ? (
              <p className="ctl-empty"><T>Select a semester to see its versions.</T></p>
            ) : list.length === 0 ? (
              <p className="ctl-empty"><T>No versions yet. Create one above.</T></p>
            ) : (
              <ul className="ctl-list">
                {list.map((version) => {
                  const isSelected = selectedVersion?.id === version.id;
                  const isGenerating =
                    version.scheduler_status === SCHEDULER_STATUS.GENERATING;
                  const configuredCount = isSelected
                    ? settings.configured.length
                    : version.configured_constraints?.length ?? 0;
                  const changed = isSelected
                    ? settings.changedSinceGeneration
                    : version.constraints_changed;
                  const blocker = versionDeleteBlocker(version);
                  return (
                    <li key={version.id} className="ctl-row has-action">
                      <button
                        type="button"
                        className={`ctl-item ${isSelected ? "is-active" : ""}`}
                        aria-current={isSelected ? "true" : undefined}
                        onClick={() => dispatch(setTimetableVersion(version))}
                        title={
                          changed
                            ? tr("Settings changed since this timetable was generated")
                            : undefined
                        }
                      >
                        <span className="ctl-item__label">{version?.label}</span>
                        <span className="ctl-item__meta">
                          {configuredCount > 0 && (
                            <span className="ctl-item__hint">
                              {configuredCount} set
                            </span>
                          )}
                          {changed && (
                            <span className="ctl-tag ctl-tag--warn"><T>Edited</T></span>
                          )}
                          {isGenerating && (
                            <Icon
                              icon="lucide:loader-circle"
                              width={14}
                              height={14}
                              className="ctl-spin"
                              aria-label={tr("Generating")}
                            />
                          )}
                          {version.is_active ? (
                            <span
                              className="ctl-tag ctl-tag--active"
                              title={tr("The timetable students and teachers see")}
                            >
                              <T>Active</T>
                            </span>
                          ) : (
                            version.is_latest && (
                              <span className="ctl-tag ctl-tag--latest"><T>Latest</T></span>
                            )
                          )}
                        </span>
                      </button>
                      <button
                        type="button"
                        className="ctl-remove"
                        title={blocker ?? `Delete ${version.label}`}
                        aria-label={tr("Delete {{label}}", { label: version.label })}
                        onClick={() => setDeleting({ version, configuredCount })}
                      >
                        <Icon icon="lucide:trash-2" width={13} height={13} />
                      </button>
                    </li>
                  );
                })}
              </ul>
            )}
          </motion.div>
        )}
      </AnimatePresence>

      <CustomModal
        show={Boolean(deleting)}
        handleClose={() => setDeleting(null)}
        size={MODAL_SIZE.MD}
        centered
      >
        {deleting && (
          <DeleteVersionDialog
            version={deleting.version}
            configuredCount={deleting.configuredCount}
            handleClose={() => setDeleting(null)}
          />
        )}
      </CustomModal>
    </section>
  );
}

function CreateVersion({ semesterTimetable }) {
  const [open, setOpen] = useState(false);
  const schoolSemester = semesterTimetable?.schoolSemester;
  const { data: versions } = useGetSemesterTimetableVersions(schoolSemester?.id);

  function handleCreateVersion() {
    if (!schoolSemester) {
      toast.custom(
        <ToastWarning
          title={tr("Semester Required")}
          description={
            tr("You Must Select A semester before you can create timetable versions")
          }
        />,
      );
      return;
    }
    setOpen(true);
  }
  return (
    <>
      <Button variant="secondary" block onClick={handleCreateVersion}>
        <Icon icon="lucide:layers" width={16} height={16} />
        <span><T>New version</T></span>
        <Icon icon="lucide:plus" width={16} height={16} className="ctl-new__plus" />
      </Button>
      <CustomModal
        show={open}
        handleClose={() => setOpen(false)}
        size={MODAL_SIZE.MD}
        centered
      >
        {open && (
          <NewVersionDialog
            versions={versions?.data ?? []}
            handleClose={() => setOpen(false)}
          />
        )}
      </CustomModal>
    </>
  );
}

/* -------------------------------------------------------------------------- */
/* Constraints                                                                */
/* -------------------------------------------------------------------------- */

const JOINT_COURSES_KEY = "required_joint_course_periods";

/** Read-only joint courses: how many, and whether any still need a time. */
function JointCoursesTag({ summary }) {
  if (!summary.course_count) {
    return <span className="ctl-tag ctl-tag--readonly" title={tr("No joint courses this semester")}><T>None</T></span>;
  }
  if (summary.not_configured_count) {
    return (
      <span
        className="ctl-tag ctl-tag--warn"
        title={tr("Set their times on the joint course timetable before generating")}
      >
        {summary.not_configured_count} need a time
      </span>
    );
  }
  return (
    <span className="ctl-tag ctl-tag--readonly" title={tr("Placed in the timetable as they are")}>
      {summary.course_count} fixed
    </span>
  );
}

// Hard constraints a school may leave out entirely (no break periods).
const OPTIONAL_CONSTRAINTS = new Set(["break_period"]);

const typeTag = (type) => {
  const value = String(type ?? "").toLowerCase();
  if (value.includes("hard")) return "hard";
  if (value.includes("soft")) return "soft";
  return null;
};

const matches = (constraint, category, query) => {
  if (!query) return true;
  const haystack = [constraint.name, constraint.description, category]
    .filter(Boolean)
    .join(" ")
    .toLowerCase();
  return query
    .split(/\s+/)
    .filter(Boolean)
    .every((term) => haystack.includes(term));
};

function ConstraintNavigator() {
  const dispatch = useDispatch();
  const { data: constraints, isLoading, error } =
    useGetSemesterTimetableConstraints();
  const schoolSemester = useSelector(
    (state) => state.semesterTimetable.schoolSemester,
  );
  const [query, setQuery] = useState("");
  const [openIds, setOpenIds] = useState(() => new Set());
  const [activeKey, setActiveKey] = useState(null);

  const [showModal, setShowModal] = useState(false);
  const [showDrawer, setShowDrawer] = useState(false);
  const [modalConfig, setModalConfig] = useState({
    component: null,
    constraint: null,
    size: MODAL_SIZE.MD,
    closeOnOutsideClick: true,
    closeOnEscape: true,
  });
  const [drawerConfig, setDrawerConfig] = useState({
    component: null,
    constraint: null,
    placement: "right",
    title: "",
    closeOnOutsideClick: true,
    showHeader: true,
  });

  const categories = constraints?.data ?? [];
  const normalisedQuery = query.trim().toLowerCase();

  const filtered = useMemo(
    () =>
      categories
        .map((category) => ({
          ...category,
          constraints: category.constraints.filter((constraint) =>
            matches(constraint, category.category, normalisedQuery),
          ),
        }))
        .filter((category) => category.constraints.length > 0),
    [categories, normalisedQuery],
  );
  const totalConstraints = categories.reduce(
    (sum, category) => sum + category.constraints.length,
    0,
  );

  const toggleCategory = (id) =>
    setOpenIds((current) => {
      const next = new Set(current);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });

  const handleCloseModal = () => {
    setShowModal(false);
    setActiveKey(null);
    setModalConfig((prev) => ({ ...prev, component: null }));
  };

  const handleCloseDrawer = () => {
    setShowDrawer(false);
    setActiveKey(null);
    setDrawerConfig((prev) => ({ ...prev, component: null }));
  };

  const openConstraint = (constraint, category) => {
    const entry = semesterTimetableConstraintMap[constraint.key];
    if (!entry || entry.ready === false) return;
    const details = { ...constraint, category: category.category };
    setActiveKey(constraint.key);

    if (entry.editor === "modal") {
      setModalConfig({
        component: entry.component,
        constraint: details,
        size: MODAL_SIZE.MD,
        closeOnOutsideClick: true,
        closeOnEscape: true,
      });
      setShowModal(true);
      return;
    }

    setDrawerConfig({
      component: entry.component,
      constraint: details,
      title: constraint.name,
      placement: "right",
      closeOnOutsideClick: false,
      showHeader: false,
    });
    setShowDrawer(true);
  };

  const disabled = !schoolSemester;
  const settings = useVersionSettingsStatus();
  const store = useStore();

  // Clearing acts at once and offers Undo, so a click is never lost to a
  // confirm step. Undo only applies to the version it was cleared in.
  const offerUndo = ({ title, description, undo }) => {
    const versionId = store.getState().semesterTimetable.timetableVersion?.id ?? null;
    // Only the latest clear can be undone: drop the previous toast first.
    if (lastUndoToast) toast.remove(lastUndoToast);
    const id = (lastUndoToast = `constraint-undo-${Date.now()}`);
    const close = () => {
      toast.dismiss(id);
      setTimeout(() => toast.remove(id), 200);
    };
    toast.custom(
      (t) => (
        <ToastSuccess
          title={title}
          description={description}
          active={t.visible}
          closeToast={close}
          action={{
            label: tr("Undo"),
            seconds: 8,
            onClick: () => {
              close();
              if ((store.getState().semesterTimetable.timetableVersion?.id ?? null) === versionId) undo();
            },
          }}
        />
      ),
      { id, duration: Infinity },
    );
  };

  const removeConstraint = (constraint) => {
    const entry = CONSTRAINT_STATE[constraint.key];
    const previous = store.getState().semesterTimetable[entry.group]?.[entry.field];
    dispatch(clearConstraint(constraint.key));
    offerUndo({
      title: tr("Constraint Removed"),
      description: tr("{{name}} is no longer configured.", { name: constraint.name }),
      undo: () => dispatch(restoreConstraint({ key: constraint.key, value: previous })),
    });
  };

  const clearAll = () => {
    const { hard_constraints, soft_constraints } = store.getState().semesterTimetable;
    dispatch(clearAllConstraints());
    offerUndo({
      title: tr("Constraints Cleared"),
      description: `All constraint settings were removed${settings.version ? ` from ${settings.version.label}` : ""}.`,
      undo: () => dispatch(loadConstraints({ hard_constraints, soft_constraints })),
    });
  };
  const configured = new Set(settings.configured);
  const { data: jointCourses } = useSemesterJointCourses(schoolSemester?.id);
  const jointSummary = jointCourses?.data?.summary;

  return (
    <section className="ctl-group ctl-group--constraints">
      <div className="ctl-group__head" role="presentation">
        <span className="ctl-group__title"><T>Constraints</T></span>
        {totalConstraints > 0 && (
          <span className="ctl-group__count">
            {configured.size > 0
              ? `${configured.size} of ${totalConstraints} set`
              : totalConstraints}
          </span>
        )}
        {configured.size > 0 && !disabled && (
          <button
            type="button"
            className="ctl-head-action"
            title={tr("Remove every constraint setting (you can undo)")}
            onClick={clearAll}
          >
            <T>Clear all</T>
          </button>
        )}
      </div>

      {!disabled && <VersionSettingsNotice settings={settings} />}

      {totalConstraints > 0 && (
        <div className="ctl-search">
          <Icon
            icon="lucide:search"
            width={14}
            height={14}
            className="ctl-search__icon"
          />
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
            <button
              type="button"
              className="ctl-search__clear"
              onClick={() => setQuery("")}
              aria-label={tr("Clear search")}
            >
              <Icon icon="lucide:x" width={14} height={14} />
            </button>
          )}
        </div>
      )}

      {disabled && !isLoading && !error && (
        <div className="ctl-notice">
          <Icon icon="lucide:info" width={14} height={14} />
          <span><T>Select a semester to configure its constraints.</T></span>
        </div>
      )}

      <div className="ctl-scroll">
        {isLoading ? (
          [...Array(5)].map((_, index) => (
            <div key={index} className="ctl-skeleton" />
          ))
        ) : error ? (
          <p className="ctl-empty ctl-empty--error">
            <T>Could not load constraints.</T>
          </p>
        ) : filtered.length === 0 ? (
          <p className="ctl-empty">
            {normalisedQuery
              ? tr("No constraints match “{{query}}”.", { query: query.trim() })
              : tr("No constraints available.")}
          </p>
        ) : (
          filtered.map((category) => {
            const isOpen = Boolean(normalisedQuery) || openIds.has(category.id);
            return (
              <div className="ctl-cat" key={category.id}>
                <button
                  type="button"
                  className="ctl-cat__head"
                  disabled={disabled}
                  onClick={() => toggleCategory(category.id)}
                  aria-expanded={isOpen}
                >
                  <span className="ctl-cat__icon">
                    <Icon
                      icon={
                        CATEGORY_ICONS[category.key] ??
                        "lucide:sliders-horizontal"
                      }
                      width={14}
                      height={14}
                    />
                  </span>
                  <span className="ctl-cat__name">{category.category}</span>
                  <span className="ctl-cat__count">
                    {category.constraints.length}
                  </span>
                  <Icon
                    icon="lucide:chevron-down"
                    width={14}
                    height={14}
                    className={`ctl-group__chev ${isOpen && !disabled ? "is-open" : ""}`}
                  />
                </button>

                <AnimatePresence initial={false}>
                  {isOpen && !disabled && (
                    <motion.div className="ctl-cat__body" {...collapse}>
                      <ul className="ctl-cat__list">
                        {category.constraints.map((constraint) => {
                          const entry =
                            semesterTimetableConstraintMap[constraint.key];
                          const ready = entry && entry.ready !== false;
                          const tag = typeTag(constraint.type);
                          const isSet = configured.has(constraint.key);
                          return (
                            <li
                              key={constraint.id}
                              className={`ctl-row ${isSet ? "is-set" : ""} ${
                                isSet && ready && CONSTRAINT_STATE[constraint.key] ? "has-action" : ""
                              }`}
                            >
                              <button
                                type="button"
                                className={`ctl-item ${activeKey === constraint.key ? "is-active" : ""}`}
                                disabled={!ready}
                                onClick={() => openConstraint(constraint, category)}
                                title={
                                  ready
                                    ? constraint.description || constraint.name
                                    : tr("This constraint can't be configured yet")
                                }
                              >
                                <span
                                  className={`ctl-dot ${isSet ? "is-set" : ""}`}
                                  aria-hidden="true"
                                />
                                <span className="ctl-item__label">
                                  {constraint.name}
                                  {isSet && (
                                    <span className="visually-hidden"> (configured)</span>
                                  )}
                                </span>
                                <span className="ctl-item__meta">
                                  {!ready ? (
                                    <span className="ctl-tag ctl-tag--soon"><T>Soon</T></span>
                                  ) : (
                                    <>
                                      {constraint.key === JOINT_COURSES_KEY && jointSummary && (
                                        <JointCoursesTag summary={jointSummary} />
                                      )}
                                      {OPTIONAL_CONSTRAINTS.has(constraint.key) && (
                                        <span className="ctl-tag ctl-tag--optional"><T>Optional</T></span>
                                      )}
                                      {tag && (
                                        <span className={`ctl-tag ctl-tag--${tag}`}>
                                          {tag}
                                        </span>
                                      )}
                                    </>
                                  )}
                                </span>
                              </button>
                              {isSet && ready && CONSTRAINT_STATE[constraint.key] && (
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

      <Drawer
        isOpen={showDrawer}
        onClose={handleCloseDrawer}
        placement={drawerConfig.placement}
        size={DRAWER_SIZE.LG}
        title={drawerConfig.title}
        closeOnOutsideClick={drawerConfig.closeOnOutsideClick}
        showHeader={drawerConfig.showHeader}
      >
        {drawerConfig.component && (
          <drawerConfig.component
            handleClose={handleCloseDrawer}
            constraint={drawerConfig.constraint}
            drawerData={{
              ...schoolSemester,
            }}
          />
        )}
      </Drawer>

      <CustomModal
        show={showModal}
        handleClose={handleCloseModal}
        size={modalConfig.size}
        closeOnOutsideClick={modalConfig.closeOnOutsideClick}
        closeOnEscape={modalConfig.closeOnEscape}
        centered
      >
        {modalConfig.component && (
          <modalConfig.component
            rowData={{
              ...schoolSemester,
            }}
            constraint={modalConfig.constraint}
            handleClose={handleCloseModal}
          />
        )}
      </CustomModal>
    </section>
  );
}

/* -------------------------------------------------------------------------- */
/* Settings status                                                            */
/* -------------------------------------------------------------------------- */

/** Which version the settings belong to, and whether they still match its result. */
function VersionSettingsNotice({ settings }) {
  const dispatch = useDispatch();
  const { version, generated, changedSinceGeneration } = settings;
  if (!version) return null;

  if (changedSinceGeneration) {
    return (
      <div className="ctl-notice ctl-notice--warn" role="status">
        <Icon icon="lucide:history" width={14} height={14} />
        <span className="d-flex flex-column gap-1">
          <span>
            These settings changed since {version.label} was generated. The
            timetable shown used the earlier settings.
          </span>
          <button
            type="button"
            className="ctl-link"
            onClick={() => dispatch(loadConstraints(generated))}
          >
            <T>Restore the settings it was generated with</T>
          </button>
        </span>
      </div>
    );
  }

  return (
    <div className="ctl-notice">
      <Icon icon="lucide:layers" width={14} height={14} />
      <span>
        <T>Settings of</T> <strong className="fw-semibold">{version.label}</strong>
        {generated
          ? " · the timetable shown was generated with them."
          : " · saved with this version as you edit."}
      </span>
    </div>
  );
}
