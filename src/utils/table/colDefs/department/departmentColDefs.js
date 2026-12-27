import { BadgeRenderer } from "@/components/Renderer/badges";
import {
  textColumn,
  actionsColumn,
  dateColumn,
  numberColumn,
  richTextColumn,
} from "@/utils/table/columns";
import TextComponent from "../../../../components/DataTableComponents/TextComponent";
import CurrencyComponent from "../../../../components/DataTableComponents/CurrencyComponent";
export function departmentColDefs({ ActionComponent }) {
  return [
    textColumn({
      field: "department_name",
      headerName: "Department Name",
      hide: false,
      cellRenderer: TextComponent,
    }),
    richTextColumn({ field: "description", headerName: "Description", hide: false }),
    textColumn({
      field: "status",
      headerName: "Status",
      hide: false,
      cellRenderer: BadgeRenderer,
    }),
    dateColumn({
      field: "created_at",
      headerName: "Created At",
      format: "dd/MM/yyyy",
      hide: false,
    }),
    dateColumn({
      field: "updated_at",
      headerName: "Updated At",
      format: "dd/MM/yyyy",
      hide: false,
    }),
    actionsColumn({
      cellRenderer: ActionComponent,
    }),
  ];
}
