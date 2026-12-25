import React, { useState, useEffect, useMemo, useCallback } from "react";
import { Columns3, GripVertical } from "lucide-react";
import {
  DndContext,
  closestCenter,
  PointerSensor,
  useSensor,
  useSensors,
} from "@dnd-kit/core";
import {
  SortableContext,
  verticalListSortingStrategy,
  arrayMove,
  useSortable,
} from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";
import Check from "../../components/FormComponents/InputComponents/Check";
import SearchInput from "../../components/FormComponents/InputComponents/SearchInput";
import { useClientSearch } from "../../hooks/common/useClientSearch";
import Button from "../../components/Buttons/Button";
import { DialogHeader } from "../../components/Modals/ConfirmDialog";
import T, { tr } from "../../i18n/T";

const DEFAULT_EXCLUDED_FIELDS = [
  "action",
  "actions",
  "ActionComponent",
  "checkbox",
  "selection",
];

const COLUMN_SEARCH_KEYS = ["headerName", "colId"];

function SortableItem({ id, label, position }) {
  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    transition,
    isDragging,
  } = useSortable({ id });

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
    zIndex: isDragging ? 1050 : "auto",
    cursor: isDragging ? "grabbing" : "grab",
    minHeight: "2.25rem",
  };

  return (
    <div
      ref={setNodeRef}
      style={style}
      className={`column-setting-item is-selected d-flex flex-row align-items-center gap-2 rounded-3 border px-2 py-1 w-100 user-select-none ${
        isDragging ? "is-dragging" : ""
      }`}
      {...attributes}
      {...listeners}
    >
      <GripVertical size={14} className="text-iron-400 flex-shrink-0" />
      <span className="font-size-xs text-iron-400" style={{ minWidth: "1.25rem" }}>
        {position}
      </span>
      <span className="font-size-sm fw-medium text-iron-900 text-truncate">{label}</span>
    </div>
  );
}

function PanelHeading({ title, hint, count }) {
  return (
    <div className="d-flex flex-row align-items-start justify-content-between gap-2">
      <div className="d-flex flex-column">
        <span className="font-size-sm fw-semibold text-iron-900">{title}</span>
        <span className="font-size-xs text-iron-500">{hint}</span>
      </div>
      <span className="rounded-pill px-2 bg-primary-50 text-primary-600 font-size-xs fw-medium text-nowrap">
        {count}
      </span>
    </div>
  );
}

function EmptyText({ children }) {
  return (
    <span className="text-iron-500 font-size-sm text-center d-block mt-3">{children}</span>
  );
}

/**
 * TableColumnSetting
 *
 * A reusable dual-panel modal for showing/hiding and reordering
 * AG-Grid columns. Works with any grid instance — just pass the
 * grid's ref (must expose getColumnsState / setColumnState).
 *
 * Designed to be invoked either directly:
 *   <TableColumnSetting
 *     handleClose={close}
 *     tableRef={gridRef}
 *     title={tr("Customise Table Columns")}
 *     onSaveSuccess={(layout) => ...}   // [{ colId, hide }] for every column
 *     onResetSuccess={() => ...}
 *   />
 *
 * ...or via a modal manager that passes everything through `rowData`
 * (kept for backwards compatibility with existing call sites):
 *   <TableColumnSetting handleClose={close} rowData={{ tableRef, title, onSaveSuccess }} />
 */
export default function TableColumnSetting(props) {
  const {
    handleClose,
    tableRef: propsTableRef,
    title: propsTitle,
    subtitle: propsSubtitle,
    excludeFields: propsExcludeFields,
    onSaveSuccess: propsOnSaveSuccess,
    rowData = {},
  } = props;

  // Support both direct props and the legacy `rowData` bag.
  const tableRef = propsTableRef ?? rowData.tableRef;
  const title = propsTitle ?? rowData.title ?? tr("Customise Table Columns");
  const subtitle =
    propsSubtitle ??
    rowData.subtitle ??
    tr("Select and reorder columns to display in the table");
  const excludeFields =
    propsExcludeFields ?? rowData.excludeFields ?? DEFAULT_EXCLUDED_FIELDS;
  const onSaveSuccess = propsOnSaveSuccess ?? rowData.onSaveSuccess;
  const onResetSuccess = props.onResetSuccess ?? rowData.onResetSuccess;

  const [columns, setColumns] = useState([]);
  // A short drag distance keeps plain clicks from starting a drag.
  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 4 } }),
  );

  // Extract initial column state from the grid API
  useEffect(() => {
    if (!tableRef?.current?.getColumnsState) return;

    const gridCols = tableRef.current.getColumnsState();
    const filteredCols = gridCols.filter(
      (col) =>
        !col.isSystemColumn &&
        !excludeFields.includes(col.field) &&
        !excludeFields.includes(col.colId),
    );
    setColumns(filteredCols);
    // excludeFields is typically a literal array from the caller and can
    // change identity every render, so we only re-run on tableRef changes.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [tableRef]);

  // Active (visible) columns subset
  const visibleColumns = useMemo(
    () => columns.filter((c) => !c.hide),
    [columns],
  );

  // Client-side search over the left (all columns) and right (visible
  // columns) lists, by column name or id.
  const leftSearch = useClientSearch(columns, { keys: COLUMN_SEARCH_KEYS });
  const rightSearch = useClientSearch(visibleColumns, {
    keys: COLUMN_SEARCH_KEYS,
  });
  const filteredLeftColumns = leftSearch.results;
  const filteredRightColumns = rightSearch.results;

  const handleToggleHide = useCallback((colId) => {
    setColumns((prev) =>
      prev.map((col) =>
        col.colId === colId ? { ...col, hide: !col.hide } : col,
      ),
    );
  }, []);

  const handleDragEnd = useCallback((event) => {
    const { active, over } = event;
    if (!over || active.id === over.id) return;

    setColumns((prev) => {
      const oldIndex = prev.findIndex((col) => col.colId === active.id);
      const newIndex = prev.findIndex((col) => col.colId === over.id);
      return arrayMove(prev, oldIndex, newIndex);
    });
  }, []);

  // Full grid layout: the user's order and visibility for the columns shown
  // here, with system columns (selection, actions) kept in their positions.
  const buildLayout = useCallback(() => {
    const gridCols = tableRef?.current?.getColumnsState?.() ?? [];
    const managed = new Set(columns.map((col) => col.colId));
    const ordered = [...columns];
    return gridCols.map((col) => {
      const next = managed.has(col.colId) ? ordered.shift() : col;
      return { colId: next.colId, hide: Boolean(next.hide) };
    });
  }, [tableRef, columns]);

  const handleSaveChanges = useCallback(() => {
    const layout = buildLayout();
    tableRef?.current?.setColumnState?.(layout);
    onSaveSuccess?.(layout);
    handleClose?.();
  }, [tableRef, buildLayout, onSaveSuccess, handleClose]);

  const handleResetToDefault = useCallback(() => {
    if (tableRef?.current?.resetColumnState) {
      tableRef.current.resetColumnState();
    } else if (tableRef?.current?.setColumnState) {
      tableRef.current.setColumnState(
        columns.map((col) => ({ colId: col.colId, hide: false })),
      );
    }
    setColumns((prev) => prev.map((col) => ({ ...col, hide: false })));
    // Forget the saved layout so the defaults also apply next time.
    if (onResetSuccess) onResetSuccess();
    else onSaveSuccess?.(null);
    handleClose?.();
  }, [tableRef, columns, onSaveSuccess, onResetSuccess, handleClose]);

  return (
    <div className="d-flex flex-column">
      <DialogHeader
        icon={Columns3}
        title={title}
        description={subtitle}
        onClose={handleClose}
      />

      <div className="d-flex flex-row align-items-stretch w-100 gap-3 p-2">
        {/* All columns: tick to show or hide */}
        <div className="w-50 d-flex flex-column gap-2">
          <PanelHeading
            title={tr("Columns")}
            hint={tr("Tick the columns to show")}
            count={`${visibleColumns.length} of ${columns.length} shown`}
          />
          <SearchInput
            placeholder={tr("Search columns")}
            value={leftSearch.query}
            onChange={leftSearch.setQuery}
            enableShortcut={false}
            autoFocus
          />
          <div
            className="scroll-bar-sm d-flex flex-column gap-1 pe-1"
            style={{ height: "45dvh", overflowY: "auto", overflowX: "hidden" }}
          >
            {filteredLeftColumns.length === 0 ? (
              <EmptyText><T>No matching columns</T></EmptyText>
            ) : (
              filteredLeftColumns.map((column) => (
                <div
                  key={column.colId}
                  className={`column-setting-item d-flex flex-row gap-2 align-items-center rounded-3 border px-2 py-1 w-100 user-select-none ${
                    column.hide ? "" : "is-selected"
                  }`}
                  style={{ cursor: "pointer", minHeight: "2.25rem" }}
                  onClick={() => handleToggleHide(column.colId)}
                >
                  <Check
                    id={`check-${column.colId}`}
                    checked={!column.hide}
                    onChange={() => handleToggleHide(column.colId)}
                    // The row's own click also toggles; stop it here so
                    // a click on the box toggles only once.
                    onClick={(e) => e.stopPropagation()}
                    aria-label={`Show ${column.headerName || column.colId}`}
                    size="1rem"
                  />
                  <span
                    className={`font-size-sm m-0 text-truncate ${
                      column.hide ? "text-iron-500" : "text-iron-900 fw-medium"
                    }`}
                  >
                    {column.headerName || column.colId}
                  </span>
                </div>
              ))
            )}
          </div>
        </div>

        <div className="border-start" />

        {/* Shown columns: drag to reorder */}
        <div className="w-50 d-flex flex-column gap-2">
          <PanelHeading
            title={tr("Order")}
            hint={tr("Drag to reorder the shown columns")}
            count={`${visibleColumns.length} shown`}
          />
          <SearchInput
            placeholder={tr("Search shown columns")}
            value={rightSearch.query}
            onChange={rightSearch.setQuery}
            enableShortcut={false}
          />
          <div
            className="scroll-bar-sm d-flex flex-column gap-1 pe-1"
            style={{ height: "45dvh", overflowY: "auto", overflowX: "hidden" }}
          >
            {filteredRightColumns.length === 0 ? (
              <EmptyText>
                {rightSearch.isSearching
                  ? tr("No matching columns")
                  : tr("No columns shown. Tick a column on the left.")}
              </EmptyText>
            ) : (
              <DndContext
                sensors={sensors}
                collisionDetection={closestCenter}
                onDragEnd={handleDragEnd}
              >
                <SortableContext
                  items={filteredRightColumns.map((c) => c.colId)}
                  strategy={verticalListSortingStrategy}
                >
                  {filteredRightColumns.map((column, index) => (
                    <SortableItem
                      key={column.colId}
                      id={column.colId}
                      position={index + 1}
                      label={column.headerName || column.colId}
                    />
                  ))}
                </SortableContext>
              </DndContext>
            )}
          </div>
        </div>
      </div>

      <div className="d-flex flex-row align-items-center justify-content-between border-top p-2">
        <Button variant="link" size="sm" onClick={handleResetToDefault}>
          <T>Reset to default</T>
        </Button>
        <div className="d-flex flex-row align-items-center gap-2">
          <Button variant="secondary" onClick={handleClose}>
            <T>Cancel</T>
          </Button>
          <Button onClick={handleSaveChanges}><T>Save changes</T></Button>
        </div>
      </div>
    </div>
  );
}
