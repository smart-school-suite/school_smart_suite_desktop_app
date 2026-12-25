import { Icon } from "@iconify/react";
import { Fragment, useState } from "react";
import { Form } from "react-bootstrap";
import { DndContext, closestCenter } from "@dnd-kit/core";
import {
  SortableContext,
  verticalListSortingStrategy,
  arrayMove,
  useSortable,
} from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";
import PdfGenerator from "../../services/export/generators/pdf";
import toast from "react-hot-toast";
import ExportGenerationService from "../../services/export/ExportGenerationService";
import ToastSuccess from "../../components/Toast/ToastSuccess";
import {  EXPORT_FORMAT, EXPORT_LABEL } from "@/constants";
import FormErrorBanner from "../../components/errors/FormErrorBanner";
import { useFormError } from "../../hooks/form/useFormError";
import Button from "../../components/Buttons/Button";
import T, { tr } from "../../i18n/T";
function SortableColumnItem({ column }) {
  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    transition,
    isDragging,
  } = useSortable({ id: column.field });

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
    zIndex: isDragging ? 10 : 1,
    opacity: isDragging ? 0.6 : 1,
  };

  return (
    <div
      ref={setNodeRef}
      style={style}
      className={`card rounded-2 p-2 w-100 cursor-grab ${isDragging ? "border-primary" : ""}`}
      {...attributes}
      {...listeners}
    >
      <div className="d-flex flex-row align-items-center gap-1">
        <Icon
          icon="codex:menu"
          width={20}
          height={20}
          className="text-muted"
        />
        <span className="ms-1">{column.headerName}</span>
      </div>
    </div>
  );
}

function ExportTeacher({ handleClose, rowData }) {
  const selectedRows = rowData.tableRef.current.getSelectedRows();
  const currentPageRows = rowData.tableRef.current.getCurrentPageRows();
  const allTableData = rowData.tableRef.current.getAllTableData();
  const filteredTableData = rowData.tableRef.current.getAllFilteredData();
  const columns = [
    { headerName: tr("Full Name"), field: "name" },
    { headerName: tr("Username"), field: "username" },
    { headerName: tr("Email"), field: "email" },
    { headerName: tr("Assigned Specialties"), field: "num_assigned_specialties" },
    { headerName: tr("Gender"), field: "gender" },
    { headerName: tr("Phone"), field: "phone" },
    { headerName: tr("First Name"), field: "first_name" },
    { headerName: tr("Last Name"), field: "last_name" },
  ];

  const [selectedColumns, setSelectedColumns] = useState(columns);
  const { formError, errorBannerRef, setClientError, clearFormError } =
    useFormError(tr("Failed To Generate Export"));
  const [scope, setScope] = useState("all");
  const [format, setFormat] = useState(EXPORT_FORMAT.PDF);

  const handleDragEnd = (event) => {
    const { active, over } = event;

    if (over && active.id !== over.id) {
      setSelectedColumns((items) => {
        const oldIndex = items.findIndex((item) => item.field === active.id);
        const newIndex = items.findIndex((item) => item.field === over.id);
        return arrayMove(items, oldIndex, newIndex);
      });
    }
  };

  const getPreviewRows = () => {
    if (scope === "selected") return selectedRows;
    if (scope === "current") return currentPageRows;
    if(scope === "filtered") return filteredTableData;
    return allTableData;
  };

  const handleGenerate = async () => {
    const payload = {
      format,

      title: tr("Teacher Records"),

      subtitle: tr("Teacher Export"),

      fileName: "teachers",

      columns: selectedColumns.map((column) => ({
        field: column.field,
        header: column.headerName,
      })),

      rows: getPreviewRows(),
    };

    const result = await ExportGenerationService.generate(payload);
    if (result.success) {
      toast.custom(
        <ToastSuccess
          title={tr("Generation Successfull")}
          description={tr("Teacher Generated and stored successfully")}
        />,
      );
    } else if (!result.cancelled) {
      setClientError(tr("Generation Failed"), tr("An error occurred while generating the export."));
    }
  };
  return (
    <>
      <div className="d-flex flex-column font-size-sm">
        <div className="d-flex flex-row align-items-center justify-content-between px-1">
          <span className="fw-bold"><T>Export Teachers</T></span>
          <button
            onClick={() => handleClose()}
            className="border-none bg-transparent"
          >
            <Icon icon="charm:cross" width="22" height="22" />
          </button>
        </div>
        <div className="d-flex flex-row align-items-start w-100 gap-2">
          <div
            style={{ width: "50%", maxHeight: "70dvh" }}
            className="scroll-bar-sm over-flow-x-hidden d-flex flex-column gap-3 over-flow-y-auto height-auto px-1"
          >
            <div>
              <div>
                <span className="fw-bold"><T>Export Scope</T></span>
                <p className="text-muted">
                  <T>Select which records should be included in this export.</T>
                </p>
              </div>
              <div className="d-flex flex-column gap-2">
                <div
                  className={`card p-2 d-flex flex-column gap-4 rounded-4 pointer-cursor ${scope === "all" ? "border-primary" : ""}`}
                  onClick={() => setScope("all")}
                >
                  <div className="d-flex flex-row align-items-center justify-content-between">
                    <span className="fw-semibold"><T>All Records</T></span>
                    <span>{allTableData.length} rows </span>
                  </div>
                  <div>
                    <p className="m-0">
                      <T>Export every record matching the current filters.</T>
                    </p>
                  </div>
                </div>
                <div
                  className={`card p-2 d-flex flex-column gap-4 rounded-4 pointer-cursor ${scope === "current" ? "border-primary" : ""}`}
                  onClick={() => setScope("current")}
                >
                  <div className="d-flex flex-row align-items-center justify-content-between">
                    <span className="fw-semibold"><T>Current Page</T></span>
                    <span>{currentPageRows.length} rows </span>
                  </div>
                  <div>
                    <p className="m-0">
                      <T>Export only the records visible on this page.</T>
                    </p>
                  </div>
                </div>
                <div
                  className={`card p-2 d-flex flex-column gap-4 rounded-4 pointer-cursor ${scope === "selected" ? "border-primary" : ""}`}
                  onClick={() => setScope("selected")}
                >
                  <div className="d-flex flex-row align-items-center justify-content-between">
                    <span className="fw-semibold"><T>Selected Rows</T> </span>
                    <span>{selectedRows.length} selected</span>
                  </div>
                  <div>
                    <p className="m-0">
                      <T>Export only the rows you've selected in the table.</T>
                    </p>
                  </div>
                </div>
                <div
                  className={`card p-2 d-flex flex-column gap-4 rounded-4 pointer-cursor ${scope === "filtered" ? "border-primary" : ""}`}
                  onClick={() => setScope("filtered")}
                >
                  <div className="d-flex flex-row align-items-center justify-content-between">
                    <span className="fw-semibold"><T>Filtered  Rows</T> </span>
                    <span>{filteredTableData.length} Rows</span>
                  </div>
                  <div>
                    <p className="m-0">
                      <T>Export only the rows you've filtered in the table.</T>
                    </p>
                  </div>
                </div>
              </div>
            </div>

            <div className="d-flex flex-column gap-2">
              <span className="fw-bold"><T>Format</T></span>
              <div className="d-flex flex-row align-items-center flex-wrap gap-2">
                <div
                  className={`card p-2 rounded-4 d-flex flex-column gap-2 pointer-cursor ${format === EXPORT_FORMAT.PDF ? "border-primary" : ""}`}
                  style={{ width: "32%" }}
                  onClick={() => setFormat(EXPORT_FORMAT.PDF)}
                >
                  <div className="d-flex gap-2 flex-column justify-content-center align-items-center ">
                    <span>
                      <Icon
                        icon="teenyicons:pdf-outline"
                        width={20}
                        height={20}
                      />
                    </span>
                    <span>{EXPORT_LABEL.PDF}</span>
                  </div>
                  <div>
                    <p className="text-center m-0"><T>Print-ready report (.pdf)</T></p>
                  </div>
                </div>
                <div
                  className={`card p-2 rounded-4 d-flex flex-column gap-2 pointer-cursor ${format === EXPORT_FORMAT.EXCEL ? "border-primary" : ""}`}
                  style={{ width: "32%" }}
                  onClick={() => setFormat(EXPORT_FORMAT.EXCEL)}
                >
                  <div className="d-flex gap-2 flex-column justify-content-center align-items-center">
                    <span>
                      <Icon
                        icon="teenyicons:ms-excel-outline"
                        width={20}
                        height={20}
                      />
                    </span>
                    <span><T>Excel</T></span>
                  </div>
                  <div>
                    <p className="text-center m-0"><T>Editable workbook (.xlsx)</T></p>
                  </div>
                </div>
                <div
                  className={`card p-2 rounded-4 d-flex flex-column gap-2 pointer-cursor ${format === EXPORT_FORMAT.CSV ? "border-primary" : ""}`}
                  style={{ width: "32%" }}
                  onClick={() => setFormat(EXPORT_FORMAT.CSV)}
                >
                  <div className="d-flex gap-2 flex-column justify-content-center align-items-center">
                    <span>
                      <Icon
                        icon="teenyicons:csv-outline"
                        width={20}
                        height={20}
                      />
                    </span>
                    <span className="fw-bold">{EXPORT_LABEL.CSV}</span>
                  </div>
                  <div className="d-flex flex-column align-items-center">
                    <p className="text-center m-0"><T>Raw data file</T></p>
                    <span> (.csv) </span>
                  </div>
                </div>
              </div>
            </div>

            <div className="d-flex flex-column gap-2">
              <span className="fw-bold"><T>Columns</T></span>
              <div className="d-flex flex-column gap-4">
                <input
                  type="search"
                  className="font-size-sm form-control"
                  placeholder="search columns"
                />
                <div className="d-flex flex-column gap-4">
                  {columns.map((column, index) => {
                    const isChecked = selectedColumns.some(
                      (selectedColumn) => selectedColumn.field === column.field,
                    );
                    return (
                      <Fragment key={index}>
                        <div 
                          className="d-flex flex-row align-items-center gap-2 border rounded-2 p-2 pointer-cursor"
                          onClick={() =>
                            setSelectedColumns((prevSelectedColumns) => {
                              if (isChecked) {
                                return prevSelectedColumns.filter(
                                  (selectedColumn) =>
                                    selectedColumn.field !== column.field,
                                );
                              } else {
                                return [...prevSelectedColumns, column];
                              }
                            })
                          }
                        >
                          <Form.Check
                            type="checkbox"
                            id={`checkbox-${column.field}`}
                            checked={isChecked}
                            onChange={() => {}} // Empty onChange since click is handled by div
                            onClick={(e) => e.stopPropagation()} // Prevent double triggering
                          />
                          <span>{column.headerName}</span>
                        </div>
                      </Fragment>
                    );
                  })}
                </div>
              </div>
            </div>

            <div className="d-flex flex-column gap-2">
              <span className="fw-bold"><T>Reorder Columns</T></span>
              <div className="d-flex flex-column gap-3">
                <DndContext
                  collisionDetection={closestCenter}
                  onDragEnd={handleDragEnd}
                >
                  <SortableContext
                    items={selectedColumns.map((col) => col.field)}
                    strategy={verticalListSortingStrategy}
                  >
                    {selectedColumns.map((column) => (
                      <SortableColumnItem key={column.field} column={column} />
                    ))}
                  </SortableContext>
                </DndContext>
              </div>
            </div>
          </div>
          <div
            style={{ width: "0.05rem", height: "75dvh", background: "#dadada" }}
          ></div>
          <div
            style={{ width: "50%", maxHeight: "70dvh", height: "auto" }}
            className="d-flex flex-column justify-content-start"
          >
            <span className="text-center fw-bold"><T>Live Preview</T></span>
            {format === "pdf" && (
              <div className="pdf-preview-doc p-2">
                <div className="d-flex justify-content-between align-items-start border-bottom pb-2 mb-3">
                  <div>
                    <div className="fw-semibold "><T>Teacher Records</T></div>
                    <small className="text-muted">
                      Generated · {new Date().toLocaleDateString()}
                    </small>
                  </div>
                  <span className="badge primary-background"><T>PDF</T></span>
                </div>
                <div
                  className="border rounded font-size-sm overflow-auto width-auto"
                  style={{ width: "99%" }}
                >
                  <table
                    className="table table-sm table-striped font-size-sm"
                    style={{
                      fontFamily: "monospace",
                      width: "100%",
                      whiteSpace: "nowrap",
                    }}
                  >
                    <thead className="table-light" style={{ height:"2rem" }}>
                      <tr>
                        {selectedColumns.map((col) => (
                          <th key={col.field} className="font-size-sm">
                            {col.headerName}
                          </th>
                        ))}
                      </tr>
                    </thead>
                    <tbody>
                      {getPreviewRows()
                        .slice(0, 10)
                        .map((row, i) => (
                          <tr key={i}>
                            {selectedColumns.map((col) => (
                              <td key={col.field}>{row[col.field] ?? "—"}</td>
                            ))}
                          </tr>
                        ))}
                    </tbody>
                  </table>
                </div>
                <div className="d-flex justify-content-between mt-2">
                  <small className="text-muted">
                    <T>Confidential — internal use only</T>
                  </small>
                  <small className="text-muted">
                    Page 1 of {Math.ceil(getPreviewRows().length / 50)}
                  </small>
                </div>
              </div>
            )}
            {format === "xlsx" && (
              <div
                className="border rounded font-size-sm overflow-auto width-auto"
                style={{ width: "99%" }}
              >
                <table
                  className="table table-bordered table-sm mb-0"
                  style={{ fontFamily: "monospace" }}
                >
                  <thead>
                    <tr className="table-success">
                      {selectedColumns.map((col) => (
                        <th
                          key={col.field}
                          className="fw-semibold font-size-sm"
                        >
                          {col.headerName}
                        </th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {getPreviewRows()
                      .slice(0, 3)
                      .map((row, i) => (
                        <tr key={i}>
                          {selectedColumns.map((col) => (
                            <td key={col.field}>{row[col.field] ?? ""}</td>
                          ))}
                        </tr>
                      ))}
                  </tbody>
                </table>
              </div>
            )}
            {format === "csv" && (
              <pre
                className="rounded p-3 font-size-sm"
                style={{ background: "#1e1e1e", color: "#d4d4d4" }}
              >
                <code>
                  {/* Header row */}
                  {selectedColumns.map((c) => c.field).join(",") + "\n"}
                  {/* Data rows */}
                  {getPreviewRows()
                    .slice(0, 3)
                    .map((row) =>
                      selectedColumns.map((c) => row[c.field] ?? "").join(","),
                    )
                    .join("\n")}
                  {"\n..."}
                </code>
              </pre>
            )}
          </div>
        </div>
        <FormErrorBanner
          ref={errorBannerRef}
          error={formError}
          onDismiss={clearFormError}
          className="mt-3 mb-0"
        />
        <div className="d-flex flex-row align-items-center gap-2 mt-3">
          <Button shape="pill" variant="secondary" className="w-50" onClick={() => handleClose()}>
            <T>Cancel</T>
          </Button>
          <Button shape="pill" className="w-50" onClick={() => handleGenerate()}>
            <T>Generate</T>
          </Button>
        </div>
      </div>
    </>
  );
}

export default ExportTeacher;