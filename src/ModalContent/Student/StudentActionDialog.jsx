import { Check, Info, Minus } from "lucide-react";
import ChipRow from "../../components/Card/ChipRow";
import ConfirmDialog from "../../components/Modals/ConfirmDialog";
import { useFormError } from "../../hooks/form/useFormError";
import { tr } from "../../i18n/T";
import { translateServer } from "../../i18n/serverText";

/**
 * The students a student action applies to, whichever way its modal was
 * opened: a row's menu passes the student as rowData, the bulk dropdown passes
 * rowData.selectedStudents, and the toast's icon buttons pass bulkData.
 */
export const studentsFrom = (rowData, bulkData) => {
  const selected =
    rowData?.selectedStudents ??
    (Array.isArray(bulkData) ? bulkData : bulkData?.selectedStudents);
  if (selected) return selected;
  return rowData?.id ? [rowData] : [];
};

export const studentName = (student) =>
  student?.name ||
  [student?.first_name, student?.last_name].filter(Boolean).join(" ") ||
  tr("This student");

export const plural = (count, word, words = `${word}s`) =>
  `${count} ${translateServer(count === 1 ? word : words)}`;

const OUTCOME_ICONS = {
  lose: { Icon: Minus, className: "text-red-600" },
  keep: { Icon: Check, className: "text-fern-600" },
  info: { Icon: Info, className: "text-iron-400" },
};

/**
 * What an action does, one line each: what the student loses, what is kept
 * and anything else worth knowing.
 *
 *   <Outcomes title={tr("What happens")} items={[{ tone: "lose", text: "…" }]} />
 */
export function Outcomes({ title, items }) {
  return (
    <div className="d-flex flex-column gap-1">
      {title && <span className="font-size-xs fw-medium text-iron-500">{title}</span>}
      <ul className="list-unstyled m-0 border rounded-3 p-2 d-flex flex-column gap-2">
        {items.map(({ tone = "info", text }) => {
          const { Icon, className } = OUTCOME_ICONS[tone];
          return (
            <li key={text} className="d-flex flex-row align-items-start gap-2 font-size-sm">
              <Icon size={14} strokeWidth={2} className={`flex-shrink-0 mt-1 ${className}`} />
              <span className="text-iron-700">{text}</span>
            </li>
          );
        })}
      </ul>
    </div>
  );
}

/** The students an action applies to: a name for one, chips for several. */
export function SelectedStudents({ students, label = tr("Selected students") }) {
  if (students.length === 1) {
    return <span className="fw-semibold text-iron-900">{studentName(students[0])}</span>;
  }
  return (
    <div className="d-flex flex-column gap-1">
      <span className="font-size-xs fw-medium text-iron-500">
        {tr("{{students}} selected", { students: plural(students.length, "student") })}
      </span>
      <ChipRow
        items={students.map((student) => ({ key: student.id, label: studentName(student) }))}
        label={label}
      />
    </div>
  );
}

/**
 * Confirmation for a status change on one or more students (activate,
 * deactivate, drop-out, reinstate): who it applies to, what happens and what
 * is kept, and the server's error if it fails.
 */
export default function StudentActionDialog({
  students,
  title,
  icon,
  tone,
  description,
  outcomes,
  confirmLabel,
  errorTitle,
  onConfirm,
  isPending,
  handleClose,
  confirmDisabled = false,
  children,
}) {
  const { formError, errorBannerRef, handleServerError, clearFormError } = useFormError(errorTitle);

  const handleConfirm = () => {
    clearFormError();
    onConfirm({ onError: handleServerError });
  };

  return (
    <ConfirmDialog
      title={title}
      icon={icon}
      tone={tone}
      description={description}
      confirmLabel={confirmLabel}
      onConfirm={handleConfirm}
      onCancel={handleClose}
      isPending={isPending}
      cancelDisabled={isPending}
      confirmDisabled={confirmDisabled || students.length === 0}
      error={formError}
      errorRef={errorBannerRef}
      onDismissError={clearFormError}
    >
      <SelectedStudents students={students} />
      <Outcomes title={tr("What happens")} items={outcomes} />
      {children}
    </ConfirmDialog>
  );
}
