import { Trash2 } from "lucide-react";
import ChipRow from "../../components/Card/ChipRow";
import ConfirmDialog from "../../components/Modals/ConfirmDialog";
import { useFormError } from "../../hooks/form/useFormError";
import { useCheckStudentDeletion } from "../../hooks/student/useCheckStudentDeletion";
import { Outcomes, plural, SelectedStudents, studentName } from "./StudentActionDialog";
import T, { tr } from "../../i18n/T";

const blockerText = (blockers) =>
  blockers.map(({ label, count }) => plural(count, label)).join(", ");

const ALTERNATIVE =
  "To keep their records, deactivate the account (they stay on the list but can't sign in) or mark them as a drop-out (they leave the list).";

function Checking() {
  return (
    <div className="d-flex flex-row align-items-center gap-2 border rounded-3 p-2 text-iron-500">
      <span className="spinner-border spinner-border-sm flex-shrink-0" style={{ width: 14, height: 14, borderWidth: 2 }} />
      <span><T>Checking for payments, results and other records…</T></span>
    </div>
  );
}

/** A student who can't be deleted, and the records that keep them. */
function BlockedStudent({ student }) {
  return (
    <li className="d-flex flex-column py-1">
      <span className="fw-medium text-iron-800 text-truncate">{student.name}</span>
      <span className="font-size-xs text-iron-500">Has {blockerText(student.blockers)}</span>
    </li>
  );
}

/**
 * Confirmation for deleting one or more students. Only students without
 * history (payments, results, an activated account…) can be deleted, so the
 * server is asked first; the dialog says who will be deleted, who is kept and
 * why, and what is removed together with a student.
 */
export default function StudentDeleteDialog({ students, onDelete, isPending, handleClose }) {
  const ids = students.map((student) => student.id);
  const { data: check, isLoading, isError } = useCheckStudentDeletion(ids);
  const { formError, errorBannerRef, handleServerError, clearFormError } = useFormError(
    students.length === 1 ? tr("Failed To Delete Student") : tr("Failed To Delete Students"),
  );

  const single = students.length === 1;
  const results = check?.students ?? [];
  const deletable = results.filter((student) => student.deletable);
  const blocked = results.filter((student) => !student.deletable);
  const removes = ["Their account and profile", ...(check?.removes ?? [])];

  // If the check fails, let the server decide: it refuses students with history.
  const idsToDelete = check ? deletable.map((student) => student.id) : isError ? ids : [];

  const handleConfirm = () => {
    clearFormError();
    onDelete(idsToDelete, { onError: handleServerError });
  };

  let description;
  if (isLoading) {
    description = single ? tr("Checking whether this student can be deleted.") : tr("Checking which students can be deleted.");
  } else if (isError) {
    description = "We couldn't check their records. Students with payments, results or other history can't be deleted; you'll be told if that's the case.";
  } else if (single) {
    description = deletable.length
      ? `This permanently deletes ${studentName(results[0])} and can't be undone. They have no payments, results or other history yet.`
      : `${studentName(results[0])} can't be deleted because the school already holds records for them.`;
  } else {
    if (!deletable.length) {
      description = "None of these students can be deleted because the school already holds records for them.";
    } else {
      description = `${deletable.length} of ${plural(results.length, "student")} can be deleted. ${
        blocked.length ? tr("The others already have records and are kept.") : tr("None of them have history yet.")
      } This can't be undone.`;
    }
  }

  return (
    <ConfirmDialog
      title={single ? tr("Delete student") : tr("Delete students")}
      icon={Trash2}
      tone="danger"
      description={description}
      confirmLabel={!single && idsToDelete.length ? `Delete ${plural(idsToDelete.length, "student")}` : "Delete"}
      cancelLabel={check && !deletable.length ? tr("Close") : tr("Cancel")}
      onConfirm={handleConfirm}
      onCancel={handleClose}
      isPending={isPending}
      cancelDisabled={isPending}
      confirmDisabled={idsToDelete.length === 0}
      error={formError}
      errorRef={errorBannerRef}
      onDismissError={clearFormError}
    >
      {isLoading && <Checking />}

      {isError && <SelectedStudents students={students} />}

      {check && single && blocked.length > 0 && (
        <Outcomes
          title={tr("Records that keep this student")}
          items={blocked[0].blockers.map(({ label, count }) => ({ tone: "keep", text: plural(count, label) }))}
        />
      )}

      {check && !single && deletable.length > 0 && (
        <div className="d-flex flex-column gap-1">
          <span className="font-size-xs fw-medium text-iron-500">Will be deleted · {deletable.length}</span>
          <ChipRow
            items={deletable.map((student) => ({ key: student.id, label: student.name }))}
            label={tr("Students that will be deleted")}
          />
        </div>
      )}

      {check && !single && blocked.length > 0 && (
        <div className="d-flex flex-column gap-1">
          <span className="font-size-xs fw-medium text-iron-500">Kept, they have records · {blocked.length}</span>
          <ul className="list-unstyled m-0 border rounded-3 px-2 py-1 overflow-auto" style={{ maxHeight: 160 }}>
            {blocked.map((student) => (
              <BlockedStudent key={student.id} student={student} />
            ))}
          </ul>
        </div>
      )}

      {(isError || deletable.length > 0) && (
        <Outcomes
          title={single ? tr("Removed with the student") : tr("Removed with each deleted student")}
          items={removes.map((text) => ({ tone: "lose", text }))}
        />
      )}

      {blocked.length > 0 && <span className="font-size-xs text-iron-500">{ALTERNATIVE}</span>}
    </ConfirmDialog>
  );
}
