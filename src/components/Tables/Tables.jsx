import React, {
  forwardRef,
  useCallback,
  useEffect,
  useImperativeHandle,
  useMemo,
  useRef,
} from "react";
import { ClientSideRowModelModule } from "@ag-grid-community/client-side-row-model";
import { ModuleRegistry } from "@ag-grid-community/core";
import { AgGridReact } from "@ag-grid-community/react";
import { themeQuartz } from "@ag-grid-community/theming";
import { useSelector } from "react-redux";
import { tr } from "../../i18n/T";
import { AG_GRID_LOCALE } from "../../i18n/agGridLocale";

const Table = forwardRef((props, ref) => {
  const darkMode = useSelector((state) => state.theme.darkMode);
  const gridRef = useRef();
  const language = useSelector((state) => state.language?.language ?? "en");

  const translatedColDefs = useMemo(() => {
    const translate = (defs) =>
      defs?.map((def) => ({
        ...def,
        ...(typeof def.headerName === "string" && { headerName: tr(def.headerName, { lng: language }) }),
        ...(def.children && { children: translate(def.children) }),
      }));
    return language === "en" ? props.colDefs : translate(props.colDefs);
  }, [props.colDefs, language]);

  // Rows are selectable with checkboxes unless selectable={false} (read-only previews).
  const rowSelection = useMemo(
    () => (props.selectable === false ? undefined : { mode: "multiRow" }),
    [props.selectable],
  );

  // Define themes for light and dark. The header is shorter than the
  // theme's default (about 48px) so it doesn't tower over the rows.
  const HEADER_HEIGHT = 36;
  const lightTheme = themeQuartz.withParams({
    browserColorScheme: "light",
    headerHeight: HEADER_HEIGHT,
    headerFontSize: "0.75rem",
    fontFamily: { googleFont: "Poppins, sans-serif" },
    foregroundColor: "#333",
  });

  const darkTheme = themeQuartz.withParams({
    browserColorScheme: "dark",
    headerHeight: HEADER_HEIGHT,
    headerFontSize: "0.75rem",
    fontFamily: { googleFont: "Poppins, sans-serif" },
    // Same tokens as the dark theme in global.css.
    backgroundColor: "#09090b",
    foregroundColor: "#d4d4d8",
    textColor: "#d4d4d8",
    headerBackgroundColor: "#111113",
    headerTextColor: "#a1a1aa",
    borderColor: "#27272a",
    rowBorder: { color: "#1f1f23" },
    // The grid paints hover and selection as a layer over the row's cells,
    // so these must be translucent or they hide the row's content.
    rowHoverColor: "rgba(255, 255, 255, 0.06)",
    selectedRowBackgroundColor: "rgba(14, 167, 233, 0.12)",
    chromeBackgroundColor: "#09090b",
    oddRowBackgroundColor: "#09090b",
    checkboxUncheckedBorderColor: "#52525b",
    checkboxUncheckedBackgroundColor: "transparent",
  });

  const appliedTheme = darkMode ? darkTheme : lightTheme;

  const onSelectionChanged = useCallback(
    (event) => {
      const selectedNodes = event.api.getSelectedNodes();
      const selectedData = selectedNodes.map((node) => node.data);

      if (props.handleRowCountFromChild) {
        props.handleRowCountFromChild(selectedData.length);
      }

      if (props.handleRowDataFromChild) {
        props.handleRowDataFromChild(selectedData);
      }
    },
    [props],
  );

  // Row predicate from useTableFilters. The grid callbacks below are stable
  // and read the latest predicate from this ref, then the grid is told to
  // re-filter whenever the predicate changes.
  const externalFilterRef = useRef(props.externalFilter ?? null);
  useEffect(() => {
    externalFilterRef.current = props.externalFilter ?? null;
    gridRef.current?.onFilterChanged();
  }, [props.externalFilter]);

  const isExternalFilterPresent = useCallback(
    () => Boolean(externalFilterRef.current),
    [],
  );
  const doesExternalFilterPass = useCallback(
    (node) =>
      externalFilterRef.current ? externalFilterRef.current(node) : true,
    [],
  );

  // Saved column layout ([{ colId, hide }]) from the table settings. It is
  // applied when the grid is ready, whenever new column definitions load
  // (pages often rebuild colDefs after data arrives) and when it changes.
  const columnStateRef = useRef(props.columnState ?? null);
  const applySavedColumnState = useCallback((api) => {
    const saved = columnStateRef.current;
    if (!api || !saved?.length) return;
    api.applyColumnState({ state: saved, applyOrder: true });
  }, []);
  useEffect(() => {
    columnStateRef.current = props.columnState ?? null;
    applySavedColumnState(gridRef.current);
  }, [props.columnState, applySavedColumnState]);

  const onNewColumnsLoaded = useCallback(
    (params) => applySavedColumnState(params.api),
    [applySavedColumnState],
  );

  const { onGridReady: onGridReadyProp } = props;
  const gridReady = useCallback(
    (params) => {
      gridRef.current = params.api;
      applySavedColumnState(params.api);
      onGridReadyProp?.(params);
    },
    [onGridReadyProp, applySavedColumnState],
  );

  // Expose the full grid API to parent component
  useImperativeHandle(
    ref,
    () => ({
      getGridApi: () => gridRef.current,

      getSelectedRows: () => {
        return gridRef.current ? gridRef.current.getSelectedRows() : [];
      },

      getCurrentPageRows: () => {
        if (!gridRef.current) return [];

        const currentPage = gridRef.current.paginationGetCurrentPage(); // 0-indexed
        const pageSize = gridRef.current.paginationGetPageSize();

        const startRow = currentPage * pageSize;
        const endRow = startRow + pageSize;

        const rows = [];
        gridRef.current.forEachNodeAfterFilterAndSort((node, index) => {
          if (index >= startRow && index < endRow && node.data) {
            rows.push(node.data);
          }
        });

        return rows;
      },

      getAllFilteredData: () => {
        if (!gridRef.current) return [];
        const rows = [];
        gridRef.current.forEachNodeAfterFilterAndSort((node) => {
          if (node.data) rows.push(node.data);
        });
        return rows;
      },

      getAllTableData: () => {
        if (!gridRef.current) return [];
        const rows = [];
        gridRef.current.forEachNode((node) => {
          if (node.data) rows.push(node.data);
        });
        return rows;
      },

      // Keep your utility methods
      deselectAll: () => {
        if (gridRef.current) gridRef.current.deselectAll();
      },

      setGridOption: (key, value) => {
        if (gridRef.current) gridRef.current.setGridOption(key, value);
      },

      refreshCells: (params) => {
        if (gridRef.current) gridRef.current.refreshCells(params);
      },
      getColumnsState: () => {
        if (!gridRef.current) return [];
        const states = gridRef.current.getColumnState();

        return states.map((state) => {
          const col = gridRef.current.getColumn(state.colId);
          const colDef = col ? col.getColDef() : {};

          return {
            ...state,
            headerName: colDef.headerName || state.colId,
            field: colDef.field,
            cellDataType: colDef.cellDataType,
            isSystemColumn: !colDef.field || state.colId.startsWith("ag-"),
          };
        });
      },

      setColumnState: (state) => {
        if (gridRef.current) {
          gridRef.current.applyColumnState({ state: state, applyOrder: true });
        }
      },

      // Back to the order and visibility defined by the page's colDefs.
      resetColumnState: () => {
        if (gridRef.current) gridRef.current.resetColumnState();
      },
    }),
    [],
  );

  ModuleRegistry.registerModules([ClientSideRowModelModule]);

  return (
    <div
      style={{
        width: "100%",
        height: props.tableHeight ? `${props.tableHeight}dvh` : "100%",
      }}
    >
      <AgGridReact
        rowHeight={props.rowHeight}
        rowData={props.rowData}
        columnDefs={translatedColDefs}
        localeText={AG_GRID_LOCALE[language]}
        pagination={true}
        paginationPageSize={50}
        paginationPageSizeSelector={[50, 25, 75]}
        rowSelection={rowSelection}
        onSelectionChanged={onSelectionChanged}
        onGridReady={gridReady}
        onNewColumnsLoaded={onNewColumnsLoaded}
        onRowDataUpdated={props.onRowDataUpdated}
        onFilterChanged={props.onFilterChanged}
        quickFilterText={props.quickFilterText}
        isExternalFilterPresent={isExternalFilterPresent}
        doesExternalFilterPass={doesExternalFilterPass}
        theme={appliedTheme}
        loadThemeGoogleFonts={true}
      />
    </div>
  );
});

export default Table;
