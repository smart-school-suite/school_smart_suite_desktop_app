import { textColumn, actionsColumn, dateColumn } from "@/utils/table/columns";
import TextComponent from "../../../../components/DataTableComponents/TextComponent";
import { tr } from "../../../../i18n/T";
import { TransferDirectionRenderer, TransferStatusRenderer } from "../../../../components/Student/TransferParts";

const FREE_TEXT = { preserveCase: true };

/**
 * Transfer requests, received and sent, as flattened by the Transfers page.
 * Direction and status come first so they are the default quick filters;
 * their fields hold readable labels, the badges read the raw values.
 */
export function studentTransferColDefs({ ActionComponent }) {
  return [
    textColumn({ field: "direction_label", headerName: tr("Direction"), cellRenderer: TransferDirectionRenderer }),
    textColumn({ field: "status_label", headerName: tr("Status"), cellRenderer: TransferStatusRenderer }),
    textColumn({ field: "student_name", headerName: tr("Student"), cellRenderer: TextComponent }),
    textColumn({ field: "matricule", headerName: tr("Matricule"), cellRenderer: TextComponent }),
    textColumn({ field: "from_school", headerName: tr("From"), cellRenderer: TextComponent, cellRendererParams: FREE_TEXT }),
    textColumn({ field: "to_school", headerName: tr("To"), cellRenderer: TextComponent, cellRendererParams: FREE_TEXT }),
    textColumn({ field: "placement", headerName: tr("Specialty"), cellRenderer: TextComponent, cellRendererParams: FREE_TEXT }),
    textColumn({ field: "reason", headerName: tr("Reason"), cellRenderer: TextComponent, cellRendererParams: FREE_TEXT }),
    textColumn({ field: "requested_by", headerName: tr("Requested by"), hide: true, cellRenderer: TextComponent }),
    dateColumn({ field: "requested_at", headerName: tr("Requested on"), format: "dd/MM/yyyy" }),
    textColumn({ field: "decided_by", headerName: tr("Decided by"), hide: true, cellRenderer: TextComponent }),
    dateColumn({ field: "decided_at", headerName: tr("Decided on"), format: "dd/MM/yyyy", hide: true }),
    textColumn({ field: "decision_note", headerName: tr("Decision note"), hide: true, cellRenderer: TextComponent, cellRendererParams: FREE_TEXT }),
    actionsColumn({ cellRenderer: ActionComponent }),
  ];
}
