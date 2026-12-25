import { Trash2 } from "lucide-react";
import ChipRow from "../../components/Card/ChipRow";
import ConfirmDialog from "../../components/Modals/ConfirmDialog";
import { useFormError } from "../../hooks/form/useFormError";
import { Outcomes, plural } from "../Student/StudentActionDialog";
import { tr } from "../../i18n/T";

const studentName = (student) =>
  student?.name || [student?.first_name, student?.last_name].filter(Boolean).join(" ") || tr("Student");

const guardianName = (guardian) => guardian?.name || tr("This guardian");

const REMOVED = [
  { tone: "lose", get text() { return tr("Their name, phone, email and address"); } },
  { tone: "lose", get text() { return tr("Their language and contact preferences"); } },
  { tone: "info", get text() { return tr("No student is affected: none are linked to them."); } },
];

const howToUnblock = (single) =>
  single
    ? tr("Every student needs a guardian. Edit each student, choose another guardian, then delete this one.")
    : tr("Every student needs a guardian. Edit each student, choose another guardian, then delete them.");

/** A guardian who can't be deleted, and the students still linked to them. */
function BlockedGuardian({ guardian }) {
  const names = guardian.student.map(studentName);
  return (
    <li className="d-flex flex-column py-1">
      <span className="fw-medium text-iron-800 text-truncate">{guardianName(guardian)}</span>
      <span className="font-size-xs text-iron-500 text-truncate" title={names.join(", ")}>
        {plural(names.length, "student")}: {names.join(", ")}
      </span>
    </li>
  );
}

/**
 * Confirmation for deleting one or more guardians. Every student needs a
 * guardian, so only guardians without linked students can be deleted; the
 * dialog says who will be deleted, who is kept and why. The server checks
 * again, in case students were linked since the list was loaded.
 */
export default function GuardianDeleteDialog({ guardians, onDelete, isPending, handleClose }) {
  const single = guardians.length === 1;
  const { formError, errorBannerRef, handleServerError, clearFormError } = useFormError(
    single ? tr("Failed To Delete Guardian") : tr("Failed To Delete Guardians"),
  );
  const linked = (guardian) => (guardian.student ?? []).length > 0;
  const deletable = guardians.filter((guardian) => !linked(guardian));
  const blocked = guardians.filter(linked);

  const handleConfirm = () => {
    clearFormError();
    onDelete(deletable.map((guardian) => guardian.id), { onError: handleServerError });
  };

  let description;
  if (single) {
    description = deletable.length
      ? tr("This permanently deletes {{name}}. It can't be undone.", { name: guardianName(guardians[0]) })
      : tr("{{name}} can't be deleted while students are linked to them.", { name: guardianName(guardians[0]) });
  } else if (!deletable.length) {
    description = tr("None of these guardians can be deleted: each still has students linked to them.");
  } else {
    description = [
      tr("{{deletable}} of {{total}} can be deleted.", { deletable: deletable.length, total: plural(guardians.length, "guardian") }),
      blocked.length ? tr("The others still have students and are kept.") : null,
      tr("This can't be undone."),
    ].filter(Boolean).join(" ");
  }

  return (
    <ConfirmDialog
      title={single ? tr("Delete guardian") : tr("Delete guardians")}
      icon={Trash2}
      tone="danger"
      description={description}
      confirmLabel={!single && deletable.length ? tr("Delete {{items}}", { items: plural(deletable.length, "guardian") }) : tr("Delete")}
      cancelLabel={deletable.length ? tr("Cancel") : tr("Close")}
      onConfirm={handleConfirm}
      onCancel={handleClose}
      isPending={isPending}
      cancelDisabled={isPending}
      confirmDisabled={deletable.length === 0}
      error={formError}
      errorRef={errorBannerRef}
      onDismissError={clearFormError}
    >
      {single && blocked.length > 0 && (
        <div className="d-flex flex-column gap-1">
          <span className="font-size-xs fw-medium text-iron-500">
            Linked students · {blocked[0].student.length}
          </span>
          <ChipRow
            items={blocked[0].student.map((student) => ({ key: student.id, label: studentName(student) }))}
            label={tr("Linked students")}
          />
        </div>
      )}

      {!single && deletable.length > 0 && (
        <div className="d-flex flex-column gap-1">
          <span className="font-size-xs fw-medium text-iron-500">Will be deleted · {deletable.length}</span>
          <ChipRow
            items={deletable.map((guardian) => ({ key: guardian.id, label: guardianName(guardian) }))}
            label={tr("Guardians that will be deleted")}
          />
        </div>
      )}

      {!single && blocked.length > 0 && (
        <div className="d-flex flex-column gap-1">
          <span className="font-size-xs fw-medium text-iron-500">Kept, they have students · {blocked.length}</span>
          <ul className="list-unstyled m-0 border rounded-3 px-2 py-1 overflow-auto" style={{ maxHeight: 160 }}>
            {blocked.map((guardian) => (
              <BlockedGuardian key={guardian.id} guardian={guardian} />
            ))}
          </ul>
        </div>
      )}

      {deletable.length > 0 && (
        <Outcomes title={single ? tr("Removed") : tr("Removed for each deleted guardian")} items={REMOVED} />
      )}

      {blocked.length > 0 && <span className="font-size-xs text-iron-500">{howToUnblock(single)}</span>}
    </ConfirmDialog>
  );
}
