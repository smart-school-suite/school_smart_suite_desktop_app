import { BadgeRenderer } from "@/components/Renderer/badges";
import {
  textColumn,
  actionsColumn,
  dateColumn,
  numberColumn,
} from "@/utils/table/columns";
import TextComponent from "../../../../components/DataTableComponents/TextComponent";
import CurrencyComponent from "../../../../components/DataTableComponents/CurrencyComponent";
import { tr } from "../../../../i18n/T";
export function studentBatchColDefs({ ActionComponent }) {
  return [
    textColumn({
      field: "name",
      headerName: tr("Batch Name"),
      hide: false,
      cellRenderer: TextComponent,
    }),
    textColumn({
      field: "description",
      headerName: tr("Description"),
      hide: false,
      cellRenderer: TextComponent,
    }),
    textColumn({
      field: "status",
      headerName: tr("Status"),
      hide: false,
      cellRenderer: BadgeRenderer,
    }),
    dateColumn({
      field: "created_at",
      headerName: tr("Created At"),
      format: "dd/MM/yyyy",
      hide: false,
    }),
    dateColumn({
      field: "updated_at",
      headerName: tr("Updated At"),
      format: "dd/MM/yyyy",
      hide: false,
    }),
    actionsColumn({
      cellRenderer: ActionComponent,
    }),
  ];
}
