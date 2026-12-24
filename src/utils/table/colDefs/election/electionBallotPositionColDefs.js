import { BadgeRenderer } from "@/components/Renderer/badges";
import { numberColumn, textColumn } from "@/utils/table/columns";
import TextComponent from "../../../../components/DataTableComponents/TextComponent";

// Same size as the text cells, with digits that line up down the column.
const countColumn = (options) =>
  numberColumn({
    hide: false,
    flex: 0.7,
    cellClass: "font-size-sm",
    cellStyle: {
      display: "flex",
      justifyContent: "start",
      alignItems: "center",
      height: "100%",
      fontVariantNumeric: "tabular-nums",
    },
    ...options,
  });

// Positions on an election's ballot. Rows are flattened by the overview
// (tenure, seats, counts default to 0).
export function electionBallotPositionColDefs() {
  return [
    textColumn({ field: "name", headerName: "Position", hide: false, flex: 1.4, minWidth: 160, cellClass: "fw-semibold", cellRenderer: TextComponent }),
    textColumn({ field: "tenure", headerName: "Office Term", hide: false, flex: 2, minWidth: 260, cellRenderer: TextComponent, cellRendererParams: { preserveCase: true } }),
    countColumn({ field: "seats", headerName: "Seats", minWidth: 90 }),
    countColumn({ field: "applications_count", headerName: "Applications", minWidth: 130 }),
    countColumn({ field: "candidates_count", headerName: "Candidates", minWidth: 120 }),
    textColumn({ field: "status", headerName: "Status", hide: false, minWidth: 120, cellRenderer: BadgeRenderer }),
  ];
}
