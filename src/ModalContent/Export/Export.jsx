import { closestCenter, DndContext, PointerSensor, useSensor, useSensors } from "@dnd-kit/core";
import { arrayMove, SortableContext, useSortable, verticalListSortingStrategy } from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";
import { Icon } from "@iconify/react";
import { ArrowDownFromLine, GripVertical } from "lucide-react";
import { useMemo, useState } from "react";
import { Form } from "react-bootstrap";
import toast from "react-hot-toast";
import { EXPORT_FORMAT } from "@/constants";
import Button from "../../components/Buttons/Button";
import FormErrorBanner from "../../components/errors/FormErrorBanner";
import SearchInput from "../../components/FormComponents/InputComponents/SearchInput";
import { DialogHeader } from "../../components/Modals/ConfirmDialog";
import ToastSuccess from "../../components/Toast/ToastSuccess";
import { useFormError } from "../../hooks/form/useFormError";
import ExportGenerationService from "../../services/export/ExportGenerationService";
import { SECTION_HEADING_CLASS } from "../../utils/finance/additionalFeePayment";
import T, { tr } from "../../i18n/T";

const PREVIEW_ROWS = 8;

const plural = (count) => tr(count === 1 ? "{{count}} row" : "{{count}} rows", { count: count.toLocaleString() });

const FORMATS = [
  { id: EXPORT_FORMAT.PDF, label: "PDF", get hint() { return tr("Print-ready"); }, icon: "teenyicons:pdf-outline" },
  { id: EXPORT_FORMAT.EXCEL, get label() { return tr("Excel"); }, get hint() { return tr("Workbook .xlsx"); }, icon: "teenyicons:ms-excel-outline" },
  { id: EXPORT_FORMAT.CSV, label: "CSV", get hint() { return tr("Plain data"); }, icon: "teenyicons:csv-outline" },
];

const SCOPES = [
  { id: "all", get label() { return tr("All rows"); }, get hint() { return tr("Everything in the table"); } },
  { id: "filtered", get label() { return tr("Filtered"); }, get hint() { return tr("Rows your filters and search show"); } },
  { id: "current", get label() { return tr("This page"); }, get hint() { return tr("Rows on the page you see"); } },
  { id: "selected", get label() { return tr("Selected"); }, get hint() { return tr("Rows you ticked"); } },
];

const cellText = (value) => {
  if (value === null || value === undefined || value === "") return "";
  if (typeof value === "object") return JSON.stringify(value);
  return String(value);
};

const csvCell = (value) => {
  const text = cellText(value);
  return /[",\n]/.test(text) ? `"${text.replace(/"/g, '""')}"` : text;
};

// A, B, ... Z, AA, AB ... like a spreadsheet's column letters.
const columnLetter = (index) => {
  let n = index + 1;
  let letters = "";
  while (n > 0) {
    const r = (n - 1) % 26;
    letters = String.fromCharCode(65 + r) + letters;
    n = Math.floor((n - 1) / 26);
  }
  return letters;
};

function ChoiceTile({ selected, disabled, onClick, children, className = "" }) {
  return (
    <button
      type="button"
      disabled={disabled}
      onClick={onClick}
      aria-pressed={selected}
      className={`semester-choice border rounded-3 p-2 text-start d-flex ${
        selected ? "semester-choice--selected" : ""
      } ${disabled ? "semester-choice--taken" : ""} ${className}`}
    >
      {children}
    </button>
  );
}

function ColumnItem({ column, checked, onToggle, sortable }) {
  const { attributes, listeners, setNodeRef, transform, transition, isDragging } = useSortable({
    id: column.field,
    disabled: !sortable,
  });

  return (
    <div
      ref={setNodeRef}
      style={{
        transform: CSS.Transform.toString(transform),
        transition,
        zIndex: isDragging ? 10 : undefined,
        position: "relative",
      }}
      className={`d-flex flex-row align-items-center gap-2 border rounded-2 px-2 py-1 ${
        isDragging ? "border-primary shadow-sm white-bg" : ""
      }`}
    >
      <span
        className={`d-flex text-iron-400 ${sortable ? "cursor-grab" : "opacity-25"}`}
        aria-label={sortable ? tr("Drag to move {{column}}", { column: column.headerName }) : undefined}
        {...(sortable ? { ...attributes, ...listeners } : {})}
      >
        <GripVertical size={14} />
      </span>
      <Form.Check
        type="checkbox"
        id={`export-column-${column.field}`}
        checked={checked}
        onChange={onToggle}
        label={column.headerName}
        className={`m-0 flex-grow-1 font-size-sm ${checked ? "text-iron-900" : "text-iron-400"}`}
      />
    </div>
  );
}

function EmptyPreview({ title, description }) {
  return (
    <div className="border rounded-3 d-flex flex-column align-items-center justify-content-center text-center gap-1 p-2 flex-grow-1">
      <span className="fw-semibold">{title}</span>
      <span className="text-iron-500 font-size-xs">{description}</span>
    </div>
  );
}

function Preview({ format, title, columns, rows, total }) {
  if (columns.length === 0) {
    return <EmptyPreview title={tr("No columns chosen")} description={tr("Tick at least one column to export.")} />;
  }
  if (total === 0) {
    return <EmptyPreview title={tr("No rows to export")} description={tr("Choose another set of rows.")} />;
  }

  if (format === EXPORT_FORMAT.CSV) {
    const lines = [
      columns.map((c) => csvCell(c.headerName)).join(","),
      ...rows.map((row) => columns.map((c) => csvCell(row[c.field])).join(",")),
    ];
    return (
      <pre className="export-csv-preview border rounded-3 p-2 m-0 font-size-xs flex-grow-1">
        <code>
          {lines.join("\n")}
          {total > rows.length ? `\n… ${total - rows.length} more` : ""}
        </code>
      </pre>
    );
  }

  const table = (
    <table className="table table-sm mb-0 font-size-xs export-preview-table">
      <thead>
        {format === EXPORT_FORMAT.EXCEL && (
          <tr className="export-preview-table__letters">
            <th />
            {columns.map((col, i) => (
              <th key={col.field} className="text-center fw-normal">
                {columnLetter(i)}
              </th>
            ))}
          </tr>
        )}
        <tr>
          {format === EXPORT_FORMAT.EXCEL && <th className="export-preview-table__index">1</th>}
          {columns.map((col) => (
            <th key={col.field} className="fw-semibold text-nowrap">
              {col.headerName}
            </th>
          ))}
        </tr>
      </thead>
      <tbody>
        {rows.map((row, i) => (
          <tr key={i}>
            {format === EXPORT_FORMAT.EXCEL && <td className="export-preview-table__index">{i + 2}</td>}
            {columns.map((col) => (
              <td key={col.field} className="text-nowrap">
                {cellText(row[col.field]) || (format === EXPORT_FORMAT.PDF ? "—" : "")}
              </td>
            ))}
          </tr>
        ))}
      </tbody>
    </table>
  );

  if (format === EXPORT_FORMAT.EXCEL) {
    return <div className="border rounded-3 overflow-auto">{table}</div>;
  }

  return (
    <div className="border rounded-3 d-flex flex-column gap-2 p-2 overflow-hidden">
      <div className="d-flex flex-row align-items-start justify-content-between gap-2 border-bottom pb-2">
        <div className="d-flex flex-column">
          <span className="fw-semibold">{title}</span>
          <span className="text-iron-500 font-size-xs">Generated {new Date().toLocaleDateString()}</span>
        </div>
        <span className="text-iron-500 font-size-xs">{plural(total)}</span>
      </div>
      <div className="overflow-auto">{table}</div>
      <span className="text-iron-500 font-size-xs text-end">
        Page 1 of {Math.ceil(total / 50) || 1}
      </span>
    </div>
  );
}

/*
 * Export the table: pick the rows, the format and the columns (tick and
 * drag to order them) and see the file take shape on the right.
 */
function Export({ handleClose, rowData }) {
  const { tableRef, columns = [], title = tr("Export Data"), subtitle = tr("Data Export"), fileName = "export_data" } = rowData;
  const table = tableRef?.current;
  const rowsByScope = useMemo(
    () => ({
      all: table?.getAllTableData?.() || [],
      filtered: table?.getAllFilteredData?.() || [],
      current: table?.getCurrentPageRows?.() || [],
      selected: table?.getSelectedRows?.() || [],
    }),
    [table],
  );

  // Start with what the user most likely means: their selection, else what
  // their filters show, else everything.
  const [scope, setScope] = useState(() => {
    if (rowsByScope.selected.length > 0) return "selected";
    if (rowsByScope.filtered.length > 0 && rowsByScope.filtered.length < rowsByScope.all.length) return "filtered";
    return "all";
  });
  const [format, setFormat] = useState(EXPORT_FORMAT.PDF);
  const [order, setOrder] = useState(() => columns.map((c) => c.field));
  const [checked, setChecked] = useState(() => new Set(columns.map((c) => c.field)));
  const [query, setQuery] = useState("");
  const [generating, setGenerating] = useState(false);
  const { formError, errorBannerRef, setClientError, clearFormError } = useFormError(tr("Failed To Generate Export"));
  const sensors = useSensors(useSensor(PointerSensor, { activationConstraint: { distance: 4 } }));

  const byField = useMemo(() => new Map(columns.map((c) => [c.field, c])), [columns]);
  const ordered = order.map((field) => byField.get(field)).filter(Boolean);
  const exportColumns = ordered.filter((c) => checked.has(c.field));
  const needle = query.trim().toLowerCase();
  const visible = needle ? ordered.filter((c) => c.headerName?.toLowerCase().includes(needle)) : ordered;
  const rows = rowsByScope[scope];
  const formatLabel = FORMATS.find((f) => f.id === format)?.label;
  const canExport = exportColumns.length > 0 && rows.length > 0 && !generating;

  const toggle = (field) =>
    setChecked((prev) => {
      const next = new Set(prev);
      if (next.has(field)) next.delete(field);
      else next.add(field);
      return next;
    });

  const handleDragEnd = ({ active, over }) => {
    if (!over || active.id === over.id) return;
    setOrder((items) => arrayMove(items, items.indexOf(active.id), items.indexOf(over.id)));
  };

  const handleGenerate = async () => {
    clearFormError();
    setGenerating(true);
    const result = await ExportGenerationService.generate({
      format,
      title,
      subtitle,
      fileName,
      columns: exportColumns.map((column) => ({ field: column.field, header: column.headerName })),
      rows,
    });
    setGenerating(false);

    if (result?.success) {
      toast.custom(
        <ToastSuccess
          title={tr("Export Saved")}
          description={tr("{{rows}} saved as {{format}}.", { rows: plural(rows.length), format: formatLabel })}
        />,
      );
      handleClose();
    } else if (!result?.cancelled) {
      setClientError(tr("Export Failed"), result?.error || tr("The file could not be generated. Try again."));
    }
  };

  return (
    <div className="d-flex flex-column font-size-sm" style={{ height: "min(86vh, 48rem)" }}>
      <DialogHeader
        icon={ArrowDownFromLine}
        title={title}
        description={tr("Choose the rows, format and columns to save")}
        onClose={handleClose}
        closeDisabled={generating}
      />

      <div className="d-flex flex-row flex-grow-1" style={{ minHeight: 0 }}>
        <div
          className="d-flex flex-column gap-3 p-2 border-end scroll-bar-sm over-flow-y-auto"
          style={{ width: "42%", flexShrink: 0 }}
        >
          <section className="d-flex flex-column gap-2">
            <span className={SECTION_HEADING_CLASS}><T>Rows</T></span>
            <div className="d-grid gap-2" style={{ gridTemplateColumns: "repeat(2, minmax(0, 1fr))" }}>
              {SCOPES.map((s) => {
                const count = rowsByScope[s.id].length;
                return (
                  <ChoiceTile
                    key={s.id}
                    selected={scope === s.id}
                    disabled={count === 0 && scope !== s.id}
                    onClick={() => setScope(s.id)}
                    className="flex-column gap-1"
                  >
                    <span className="d-flex flex-row align-items-center justify-content-between gap-2 w-100">
                      <span className="fw-semibold">{s.label}</span>
                      <span className="font-size-xs text-iron-500 tabular-numbers">{count.toLocaleString()}</span>
                    </span>
                    <span className="font-size-xs text-iron-500">{s.hint}</span>
                  </ChoiceTile>
                );
              })}
            </div>
          </section>

          <section className="d-flex flex-column gap-2">
            <span className={SECTION_HEADING_CLASS}><T>Format</T></span>
            <div className="d-grid gap-2" style={{ gridTemplateColumns: "repeat(3, minmax(0, 1fr))" }}>
              {FORMATS.map((f) => (
                <ChoiceTile
                  key={f.id}
                  selected={format === f.id}
                  onClick={() => setFormat(f.id)}
                  className="flex-row align-items-center gap-2"
                >
                  <Icon icon={f.icon} width={18} height={18} className="flex-shrink-0" />
                  <span className="d-flex flex-column overflow-hidden">
                    <span className="fw-semibold">{f.label}</span>
                    <span className="font-size-xs text-iron-500 text-truncate">{f.hint}</span>
                  </span>
                </ChoiceTile>
              ))}
            </div>
          </section>

          <section className="d-flex flex-column gap-2">
            <div className="d-flex flex-row align-items-center justify-content-between gap-2">
              <span className={SECTION_HEADING_CLASS}>
                Columns · {exportColumns.length} of {columns.length}
              </span>
              <div className="d-flex flex-row align-items-center gap-1">
                <Button variant="link" size="sm" onClick={() => setChecked(new Set(columns.map((c) => c.field)))}>
                  <T>All</T>
                </Button>
                <Button variant="link" size="sm" onClick={() => setChecked(new Set())}>
                  <T>None</T>
                </Button>
              </div>
            </div>
            <SearchInput
              value={query}
              onChange={setQuery}
              placeholder={tr("Search {{columnsCount}} columns", { columnsCount: columns.length })}
              enableShortcut={false}
              size="sm"
            />
            <span className="text-iron-500 font-size-xs">
              {needle ? tr("Clear the search to reorder.") : tr("Drag the handles to set the column order.")}
            </span>
            <DndContext sensors={sensors} collisionDetection={closestCenter} onDragEnd={handleDragEnd}>
              <SortableContext items={visible.map((c) => c.field)} strategy={verticalListSortingStrategy}>
                <div className="d-flex flex-column gap-1">
                  {visible.map((column) => (
                    <ColumnItem
                      key={column.field}
                      column={column}
                      checked={checked.has(column.field)}
                      onToggle={() => toggle(column.field)}
                      sortable={!needle}
                    />
                  ))}
                  {visible.length === 0 && (
                    <span className="text-iron-500 font-size-xs p-2">No column matches “{query}”.</span>
                  )}
                </div>
              </SortableContext>
            </DndContext>
          </section>
        </div>

        <div className="d-flex flex-column gap-2 p-2 flex-grow-1 overflow-hidden">
          <div className="d-flex flex-row align-items-center justify-content-between gap-2">
            <span className={SECTION_HEADING_CLASS}><T>Preview</T></span>
            {rows.length > 0 && exportColumns.length > 0 && (
              <span className="text-iron-500 font-size-xs">
                First {Math.min(PREVIEW_ROWS, rows.length)} of {plural(rows.length, "row")}
              </span>
            )}
          </div>
          <div className="d-flex flex-column flex-grow-1 overflow-auto scroll-bar-sm">
            <Preview
              format={format}
              title={title}
              columns={exportColumns}
              rows={rows.slice(0, PREVIEW_ROWS)}
              total={rows.length}
            />
          </div>
        </div>
      </div>

      <FormErrorBanner ref={errorBannerRef} error={formError} onDismiss={clearFormError} className="mx-2 mb-2" />
      <div className="d-flex flex-row align-items-center justify-content-between gap-2 border-top p-2 flex-shrink-0">
        <span className="text-iron-500 font-size-xs">
          {plural(rows.length, "row")} · {plural(exportColumns.length, "column")} · {formatLabel}
        </span>
        <div className="d-flex flex-row align-items-center gap-2">
          <Button variant="ghost" onClick={handleClose} disabled={generating}>
            <T>Cancel</T>
          </Button>
          <Button onClick={handleGenerate} disabled={!canExport} loading={generating}>
            Export {plural(rows.length, "row")}
          </Button>
        </div>
      </div>
    </div>
  );
}

export default Export;
