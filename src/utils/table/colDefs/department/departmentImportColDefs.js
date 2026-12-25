import {
  textColumn,
  actionsColumn,
  dateColumn,
  numberColumn,
} from "@/utils/table/columns";
import TextComponent from "../../../../components/DataTableComponents/TextComponent";
import { tr } from "../../../../i18n/T";

export function departmentImportColDefs() {
  return [
    textColumn({
      field: "department_name",
      headerName: "department_name",
      cellRenderer: TextComponent,
    }),

    textColumn({
      field: "description",
      headerName: tr("Description"),
      cellRenderer: TextComponent,
    })
  ];
}
