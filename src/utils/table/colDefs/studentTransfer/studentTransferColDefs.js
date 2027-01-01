import { textColumn, actionsColumn, dateColumn } from "@/utils/table/columns";
import TextComponent from "../../../../components/DataTableComponents/TextComponent";
import { tr } from "../../../../i18n/T";
import { TransferStatusRenderer } from "../../../../components/Student/TransferParts";

/**
 * Transfer requests, as flattened by the Transfers page: `school` is the
 * other side (the sender for incoming, the receiver for outgoing).
 */
export function studentTransferColDefs({ ActionComponent, direction }) {
  return [
    textColumn({ field: "student_name", headerName: tr("Student"), cellRenderer: TextComponent }),
    textColumn({ field: "matricule", headerName: tr("Matricule"), cellRenderer: TextComponent }),
    textColumn({
      field: "school",
      headerName: direction === "incoming" ? tr("From") : tr("To"),
      cellRenderer: TextComponent, cellRendererParams: { preserveCase: true },
    }),
    textColumn({ field: "placement", headerName: tr("Studies now"), cellRenderer: TextComponent, cellRendererParams: { preserveCase: true } }),
    textColumn({ field: "reason", headerName: tr("Reason"), cellRenderer: TextComponent, cellRendererParams: { preserveCase: true } }),
    textColumn({ field: "status", headerName: tr("Status"), cellRenderer: TransferStatusRenderer }),
    textColumn({ field: "requested_by", headerName: tr("Requested by"), hide: true, cellRenderer: TextComponent }),
    dateColumn({ field: "requested_at", headerName: tr("Requested on"), format: "dd/MM/yyyy" }),
    dateColumn({ field: "decided_at", headerName: tr("Decided on"), format: "dd/MM/yyyy", hide: true }),
    actionsColumn({ cellRenderer: ActionComponent }),
  ];
}
