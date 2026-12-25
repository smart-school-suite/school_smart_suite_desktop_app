import { useGetPotInvigilators } from "../../hooks/invigilator/useGetPotInvigilator";
import { useAssignInvigilators } from "../../hooks/invigilator/useAssignInvigilator";
import RectangleSkeleton from "../../components/SkeletonPageLoader/RectangularSkeleton";
import { NotFoundError } from "../../components/errors/Error";
import EmptyState from "../../components/errors/EmptyState";
import HorizontalDashedLine from "../../components/DashedLine/HorizonetalDashedLine";
import { Circle, CircleCheck, ClipboardList, SearchX } from "lucide-react";
import SearchInput from "../../components/FormComponents/InputComponents/SearchInput";
import ProfileAvatar, { getInitials } from "../../components/Profile/ProfileAvatar";
import { assetUrl } from "../../utils/assets";
import { useMemo, useState } from "react";
import { motion } from "framer-motion";
import {
  toggleInvigilator,
  resetAssignInvigilatorState,
} from "../../Slices/exam/examInvigilatorSlice";
import { useSelector, useDispatch } from "react-redux";
import FormErrorBanner from "../../components/errors/FormErrorBanner";
import { useFormError } from "../../hooks/form/useFormError";
import Button, { CloseButton } from "../../components/Buttons/Button";
import T, { tr } from "../../i18n/T";
import { translateServer } from "../../i18n/serverText";

const GROUP_LABEL = {
  get teachers() { return tr("Teachers"); },
  get school_admins() { return tr("School admins"); },
};

const sameInvigilator = (a, b) =>
  a.actorable_id === b.actorable_id && a.actorable_type === b.actorable_type;

const matches = (invigilator, query) => {
  const needle = query.trim().toLowerCase();
  if (!needle) return true;
  return [invigilator?.name, invigilator?.username, invigilator?.email].some((value) =>
    String(value ?? "").toLowerCase().includes(needle),
  );
};

/**
 * One person who can invigilate: photo (or initials), name, username and
 * email, and a check when selected. Same selectable card as the Create Exam
 * steps: a subtle primary tint and border when selected, no glow.
 */
function InvigilatorOption({ invigilator, selected, onToggle }) {
  const secondary = [invigilator?.username && `@${invigilator.username}`, invigilator?.email]
    .filter(Boolean)
    .join(" · ");
  return (
    <motion.div
      role="checkbox"
      aria-checked={selected}
      tabIndex={0}
      whileTap={{ scale: 0.99 }}
      onClick={onToggle}
      onKeyDown={(event) => {
        if (event.key === "Enter" || event.key === " ") {
          event.preventDefault();
          onToggle();
        }
      }}
      className={`d-flex flex-row align-items-center gap-2 p-2 border rounded-3 pointer-cursor transition-all duration-200 focus-ring-primary ${
        selected ? "border-primary-300 bg-primary-50" : "hover-bg-iron-50 hover-border-iron-300"
      }`}
    >
      <ProfileAvatar
        src={[assetUrl(invigilator?.profile_picture), invigilator?.profile_picture_url]}
        initials={getInitials(invigilator?.first_name, invigilator?.last_name, invigilator?.name)}
        size="2.25rem"
        alt=""
      />
      <div className="d-flex flex-column flex-grow-1 font-size-sm" style={{ minWidth: 0 }}>
        <span className={`fw-semibold text-truncate ${selected ? "color-primary" : ""}`} title={invigilator?.name}>
          {invigilator?.name ?? tr("Unnamed invigilator")}
        </span>
        {secondary && (
          <span className="font-size-xs text-iron-500 text-truncate" title={secondary}>
            {secondary}
          </span>
        )}
      </div>
      {selected ? (
        <CircleCheck size={18} className="color-primary flex-shrink-0" aria-hidden="true" />
      ) : (
        <Circle size={18} className="text-iron-300 flex-shrink-0" aria-hidden="true" />
      )}
    </motion.div>
  );
}

/**
 * Assigns teachers and school admins to supervise an exam. The resit
 * invigilator page passes its own `usePotential` and `useAssign` hooks and
 * `ownerKey` ("resit_exam_id") in drawerData.
 */
function AssignInvigilator({ handleClose, drawerData }) {
  const {
    selectedExam,
    usePotential = useGetPotInvigilators,
    useAssign = useAssignInvigilators,
    ownerKey = "exam_id",
  } = drawerData;
  const { mutate: assignInvigilator, isPending } = useAssign(selectedExam?.id);
  const { formError, errorBannerRef, handleServerError, clearFormError } =
    useFormError(tr("Failed To Assign Invigilator"));
  const dispatch = useDispatch();
  const selected = useSelector((state) => state.examInvigilator.assignInvigilator.selectedInvigilator);
  const { data: potInvigs, isLoading, error } = usePotential(selectedExam?.id);
  const [search, setSearch] = useState("");

  const groups = useMemo(() => {
    const source = potInvigs?.data && typeof potInvigs.data === "object" ? potInvigs.data : {};
    return Object.keys(source)
      .map((key) => {
        const all = Array.isArray(source[key]) ? source[key] : [];
        return {
          key,
          label: GROUP_LABEL[key] ?? key.replaceAll("_", " "),
          total: all.length,
          items: all.filter((item) => matches(item, search)),
        };
      })
      .filter((group) => group.total > 0);
  }, [potInvigs, search]);
  const total = groups.reduce((sum, group) => sum + group.total, 0);
  const visible = groups.reduce((sum, group) => sum + group.items.length, 0);

  const close = () => {
    handleClose();
    dispatch(resetAssignInvigilatorState());
  };

  const handleAssignInvigilator = () => {
    const payload = {
      [ownerKey]: selectedExam?.id,
      invigilators: selected.map((invig) => ({
        actorable_id: invig.actorable_id,
        actorable_type: invig.actorable_type,
      })),
    };
    clearFormError();
    assignInvigilator(payload, { onError: handleServerError });
  };

  const examMeta = [selectedExam?.exam_name, selectedExam?.level_name, selectedExam?.semester_name]
    .filter(Boolean)
    .join(" · ");

  const renderList = () => {
    if (isLoading) {
      return (
        <div className="d-flex flex-column gap-2">
          <RectangleSkeleton width="20%" height="1rem" borderRadius={6} />
          {[...Array(6)].map((_, index) => (
            <RectangleSkeleton key={index} width="100%" height="3.5rem" borderRadius={8} />
          ))}
        </div>
      );
    }
    if (error) {
      return (
        <NotFoundError
          title={translateServer(error?.response?.data?.errors?.title) || tr("Error")}
          description={translateServer(error?.response?.data?.errors?.description) || tr("Something went wrong")}
        />
      );
    }
    if (total === 0) {
      return (
        <EmptyState
          mascot="sad"
          height="50dvh"
          mascotHeight="6rem"
          title={tr("Everyone is already assigned")}
          description={tr("Every teacher and school admin already supervises this exam.")}
        />
      );
    }
    if (visible === 0) {
      return (
        <EmptyState
          mascot="notFound"
          height="50dvh"
          mascotHeight="6rem"
          title={tr("No matching people")}
          description={tr("Try a name, username or email.")}
          actions={
            <Button variant="secondary" icon={SearchX} onClick={() => setSearch("")}>
              <T>Clear search</T>
            </Button>
          }
        />
      );
    }
    return (
      <div className="d-flex flex-column gap-3">
        {groups
          .filter((group) => group.items.length > 0)
          .map((group) => (
            <section key={group.key} className="d-flex flex-column gap-2">
              <div className="d-flex flex-row align-items-baseline gap-2">
                <span className="fw-semibold font-size-sm text-capitalize">{group.label}</span>
                <span className="font-size-xs text-iron-500">
                  {search.trim() ? `${group.items.length} / ${group.total}` : group.total}
                </span>
              </div>
              <div className="d-flex flex-column gap-2">
                {group.items.map((invig) => (
                  <InvigilatorOption
                    key={`${invig?.actorable_type}-${invig?.actorable_id}`}
                    invigilator={invig}
                    selected={selected.some((item) => sameInvigilator(item, invig))}
                    onToggle={() => dispatch(toggleInvigilator({ invigilator: invig }))}
                  />
                ))}
              </div>
            </section>
          ))}
      </div>
    );
  };

  return (
    <>
      <div className="d-flex flex-column gap-2">
        <div className="d-flex flex-row align-items-center justify-content-between border-bottom p-2 font-size-sm">
          <span className="fw-medium"><T>Assign Invigilator</T></span>
          <CloseButton aria-label={tr("Close drawer")} onClick={close} />
        </div>
        <div className="d-flex flex-column gap-2 px-2">
          <div className="d-flex flex-row align-items-center gap-2" style={{ minWidth: 0 }}>
            <div
              className="d-flex align-items-center justify-content-center rounded-3 primary-background-50 color-primary flex-shrink-0"
              style={{ height: "2.25rem", width: "2.25rem" }}
              aria-hidden="true"
            >
              <ClipboardList size={16} />
            </div>
            <div className="d-flex flex-column" style={{ minWidth: 0 }}>
              <span className="fw-semibold font-size-sm text-truncate text-capitalize">
                {selectedExam?.specialty_name ?? selectedExam?.exam_name ?? tr("Exam")}
              </span>
              {examMeta && (
                <span className="font-size-xs text-iron-500 text-truncate text-capitalize">{examMeta}</span>
              )}
            </div>
          </div>
          <SearchInput
            placeholder={tr("Search by name, username or email")}
            hotkey="Ctrl+T"
            value={search}
            onChange={(value) => setSearch(value ?? "")}
            disabled={isLoading || Boolean(error) || total === 0}
          />
        </div>
      </div>
      {/* Room under the last card so it can scroll clear of the footer. */}
      <div className="drawer-content px-2 pt-2 mt-2" style={{ paddingBottom: "6rem" }}>
        {renderList()}
      </div>
      <div className="drawer-footer font-size-sm">
        <FormErrorBanner
          ref={errorBannerRef}
          error={formError}
          onDismiss={clearFormError}
          className="mb-2"
        />
        <div className="d-flex flex-column w-100">
          <HorizontalDashedLine dashed={false} color="var(--bs-border-color)" thickness={0.5} />
          <div className="d-flex flex-row align-items-center justify-content-between gap-2 p-2">
            <Button variant="ghost" onClick={close} disabled={isPending}>
              <T>Cancel</T>
            </Button>
            <Button onClick={handleAssignInvigilator} loading={isPending} disabled={selected.length === 0}>
              {selected.length === 1
                ? tr("Assign 1 invigilator")
                : selected.length > 1
                  ? tr("Assign {{n}} invigilators", { n: selected.length })
                  : tr("Assign invigilators")}
            </Button>
          </div>
        </div>
      </div>
    </>
  );
}
export default AssignInvigilator;
