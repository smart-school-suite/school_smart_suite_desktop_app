import {
  textColumn,
  actionsColumn,
  dateColumn,
  numberColumn,
} from "@/utils/table/columns";
import { htmlToPlainText } from "../../../richText/richText";
import TextComponent from "../../../../components/DataTableComponents/TextComponent";
import CurrencyComponent from "../../../../components/DataTableComponents/CurrencyComponent";
export function schoolExpenseColDefs({ ActionComponent }) {
  return [
     textColumn({
      field: "category_name",
      headerName: "Category",
      hide: false,
      cellRenderer: TextComponent,
    }),
     textColumn({
      field: "description",
      // Saved by the rich text editor as HTML; show its plain text.
      valueGetter: (params) => htmlToPlainText(params.data?.description),
      headerName: "Description",
      hide: false,
      cellRenderer: TextComponent,
      cellRendererParams: { preserveCase: true },
      tooltipValueGetter: (params) => htmlToPlainText(params.data?.description),
    }),
    dateColumn({
      field: "date",
      headerName: "Date Incurred",
      format: "dd/MM/yyyy",
      hide: false,
    }),
    numberColumn({
      field: "amount",
      headerName: "Amount Paid",
      hide: false,
      cellRenderer: CurrencyComponent,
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
