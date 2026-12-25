import {
  textColumn,
  actionsColumn,
  dateColumn,
  numberColumn,
} from "@/utils/table/columns";
import TextComponent from "../../../../components/DataTableComponents/TextComponent";
import CurrencyComponent from "../../../../components/DataTableComponents/CurrencyComponent";
import { tr } from "../../../../i18n/T";

export function specialtyImportColDefs() {
  return [
    textColumn({
      field: "specialty_name",
      headerName: tr("Specialty Name"),
      hide: false,
      cellRenderer: TextComponent,
    }),
    numberColumn({
      field: "registration_fee",
      headerName: tr("Registration Fee"),
      hide: false,
      cellRenderer: TextComponent,
    }),
    numberColumn({
      field: "school_fee",
      headerName: tr("Tuition Fee"),
      hide: false,
      cellRenderer: TextComponent,
    }),
    textColumn({
      field: "level",
      headerName: tr("Level"),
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
      field: "description",
      headerName: tr("Description"),
      hide: true,
      cellRenderer: TextComponent,
    }),
    textColumn({
      field: "department_name",
      headerName: tr("Department"),
      hide: true,
      cellRenderer: TextComponent,
    })
  ];
}
