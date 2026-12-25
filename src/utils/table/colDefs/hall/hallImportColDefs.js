import {
  textColumn,
  actionsColumn,
  dateColumn,
  numberColumn,
} from "@/utils/table/columns";
import TextComponent from "../../../../components/DataTableComponents/TextComponent";
import RepeatableGroupRenderer from "../../../../components/DataTableComponents/RepeatableGroupRenderer";
import { tr } from "../../../../i18n/T";
export function hallImportColDefs() {
  return [
    textColumn({
      field: "name",
      headerName: tr("Hall Name"),
      hide: false,
      cellRenderer: TextComponent,
    }),
    numberColumn({
      field: "capacity",
      headerName: tr("Hall Capacity"),
      hide: false,
      cellRenderer: TextComponent,
    }),
    textColumn({
      field: "location",
      headerName: tr("Hall Location"),
      hide: false,
      cellRenderer: TextComponent,
    }),
    textColumn({
      field: "types",
      headerName: tr("Hall Types"),
      cellRenderer: RepeatableGroupRenderer,
      cellRendererParams: {
        label: tr("Hall Type"),
        displayFields: ["type"],
        maxVisible: 2,
      },
    }),
  ];
}
