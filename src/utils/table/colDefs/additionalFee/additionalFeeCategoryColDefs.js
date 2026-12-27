import { BadgeRenderer } from "@/components/Renderer/badges";
import {
  textColumn,
  actionsColumn,
  dateColumn,
  numberColumn,
} from "@/utils/table/columns";
import { htmlToPlainText } from "../../../richText/richText";
import TextComponent from "../../../../components/DataTableComponents/TextComponent";
export function additionalFeeCategoryColDefs({ ActionComponent }) {
  return [
    textColumn({
      field: "title",
      headerName: "Title",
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
    numberColumn({
      field: "fees_count",
      headerName: "Fees Billed",
      hide: false,
    }),
     textColumn({
      field: "status",
      headerName: "Status",
      hide: false,
      cellRenderer: BadgeRenderer,
    }),
    dateColumn({
      field: "created_at",
      headerName: "Created At",
      hide: false,
    }),
    dateColumn({
      field: "updated_at",
      headerName: "Updated At",
      hide: false,
    }),
    actionsColumn({
      cellRenderer: ActionComponent,
    }),
  ];
}
