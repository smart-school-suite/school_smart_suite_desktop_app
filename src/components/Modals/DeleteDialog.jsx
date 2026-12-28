import { Trash2 } from "lucide-react";
import ChipRow from "../Card/ChipRow";
import ConfirmDialog from "./ConfirmDialog";
import { useFormError } from "../../hooks/form/useFormError";
import { Outcomes } from "../../ModalContent/Student/StudentActionDialog";
import { tr } from "../../i18n/T";

/**
 * One confirmation for deleting records: what is being deleted, then in
 * plain words what goes with it, what stays and when the server refuses.
 *
 *   <DeleteDialog
 *     noun={tr("department")} nouns={tr("departments")}
 *     items={[{ id, label: "Engineering" }]}
 *     outcomes={[{ tone: "lose", text: "…" }, { tone: "keep", text: "…" }, { tone: "info", text: "…" }]}
 *     errorTitle="Failed To Delete Department"
 *     onDelete={(options) => mutate(id, options)}   // options carries onError and onSuccess (closes)
 *     isPending={isPending}
 *     handleClose={handleClose}
 *   />
 *
 * title, description and confirmLabel replace the wording, e.g. when a record
 * is taken out of a list rather than deleted.
 *
 * blocked (a sentence) turns it into an explanation with a single Close
 * button, for records that can't be deleted. A server refusal (e.g. "Still
 * In Use") shows in the error banner and the dialog stays open.
 */
export default function DeleteDialog({
  title,
  description: descriptionOverride,
  confirmLabel,
  noun,
  nouns,
  items = [],
  outcomes = [],
  blocked,
  errorTitle,
  onDelete,
  isPending = false,
  handleClose,
  children,
}) {
  const single = items.length <= 1;
  const name = items[0]?.label;
  const { formError, errorBannerRef, handleServerError, clearFormError } = useFormError(
    tr(errorTitle ?? "Failed To Delete"),
  );

  const handleConfirm = () => {
    clearFormError();
    onDelete?.({ onError: handleServerError, onSuccess: () => handleClose?.() });
  };

  let description;
  if (blocked) description = blocked;
  else if (descriptionOverride) description = descriptionOverride;
  else if (single && name) description = tr("{{name}} will be permanently deleted. This can't be undone.", { name });
  else if (single) description = tr("This {{noun}} will be permanently deleted. This can't be undone.", { noun });
  else description = tr("{{count}} {{nouns}} will be permanently deleted. This can't be undone.", { count: items.length, nouns });

  return (
    <ConfirmDialog
      title={title ?? tr("Delete {{noun}}", { noun: single ? noun : nouns })}
      icon={Trash2}
      tone="danger"
      description={description}
      confirmLabel={confirmLabel ?? (single ? tr("Delete") : tr("Delete {{count}} {{nouns}}", { count: items.length, nouns }))}
      cancelLabel={blocked ? tr("Close") : tr("Cancel")}
      hideConfirm={Boolean(blocked)}
      onConfirm={handleConfirm}
      onCancel={handleClose}
      isPending={isPending}
      cancelDisabled={isPending}
      confirmDisabled={items.length === 0}
      error={formError}
      errorRef={errorBannerRef}
      onDismissError={clearFormError}
    >
      {!single && (
        <div className="d-flex flex-column gap-1">
          <span className="font-size-xs fw-medium text-iron-500">
            {tr("Selected")} · {items.length}
          </span>
          <ChipRow
            items={items.map((item) => ({ key: item.id, label: item.label || "—" }))}
            label={tr("Selected")}
          />
        </div>
      )}
      {outcomes.length > 0 && (
        <Outcomes title={blocked ? undefined : tr("What happens")} items={outcomes} />
      )}
      {children}
    </ConfirmDialog>
  );
}

/** "Name" from whichever field a record carries it in. */
export const labelOf = (record, ...fields) => {
  for (const field of fields) {
    const value = typeof field === "function" ? field(record) : record?.[field];
    if (value) return String(value);
  }
  return "";
};

/**
 * The records a bulk delete applies to, whichever way the page passed them:
 * the toolbar button sends the array as bulkData, the dropdown sends
 * { [key]: [...] } as rowData or bulkData.
 */
export const selectedFrom = (rowData, bulkData, key) => {
  if (Array.isArray(bulkData)) return bulkData;
  return rowData?.[key] ?? bulkData?.[key] ?? (Array.isArray(rowData) ? rowData : []);
};
