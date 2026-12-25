import {
  textColumn,
  actionsColumn,
  dateColumn,
  numberColumn,
} from "@/utils/table/columns";
import TextComponent from "../../../../components/DataTableComponents/TextComponent";
import CurrencyComponent from "../../../../components/DataTableComponents/CurrencyComponent";
import { tr } from "../../../../i18n/T";

export function parentColDefs({ ActionComponent }) {
  return [
    textColumn({
      field: "guardian_name",
      headerName: tr("Guardian Name"),
      hide: false,
      cellRenderer: TextComponent,
    }),
    textColumn({
      field: "address",
      headerName: tr("Address"),
      hide: false,
      cellRenderer: TextComponent,
    }),
    textColumn({
      field: "phone",
      headerName: tr("Phone"),
      hide: false,
      cellRenderer: TextComponent,
    }),
    textColumn({
      field: "total_students",
      headerName: tr("Total Students"),
      hide: false,
      cellRenderer: TextComponent,
    }),
    textColumn({
      field: "contact_method",
      headerName: tr("Contact Method"),
      hide: false,
      cellRenderer: TextComponent,
      cellRendererParams: { translate: true },
    }),
    textColumn({
      field: "language",
      headerName: tr("Language"),
      hide: false,
      cellRenderer: TextComponent,
      cellRendererParams: { translate: true },
    }),
    dateColumn({
      field: "created_at",
      headerName: tr("Created At"),
      format: "dd/MM/yyyy",
      hide: true,
    }),
    dateColumn({
      field: "updated_at",
      headerName: tr("Updated At"),
      format: "dd/MM/yyyy",
      hide: true,
    }),
    actionsColumn({
      cellRenderer: ActionComponent,
    }),
  ];
}
