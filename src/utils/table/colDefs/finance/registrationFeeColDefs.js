import { BadgeRenderer } from "@/components/Renderer/badges";
import {
  textColumn,
  actionsColumn,
  dateColumn,
  numberColumn,
} from "@/utils/table/columns";
import TextComponent from "../../../../components/DataTableComponents/TextComponent";
import CurrencyComponent from "../../../../components/DataTableComponents/CurrencyComponent";
import { AvatarRenderer } from "../../../../components/Renderer/AvatarRenderer";
export function registrationFeeColDefs({ ActionComponent }) {
  return [
    textColumn({
      field: "profile_picture",
      headerName: "Avatar",
      cellRenderer: AvatarRenderer,
    }),
    textColumn({
      field: "title",
      headerName: "Title",
      hide: true,
      cellRenderer: TextComponent,
    }),
    textColumn({
      field: "student_name",
      headerName: "Student",
      hide: false,
      cellRenderer: TextComponent,
    }),
     textColumn({
      field: "specialty_name",
      headerName: "Specialty",
      hide: false,
      cellRenderer: TextComponent,
    }),
    textColumn({
      field: "level_name",
      headerName: "Level",
      hide: false,
      cellRenderer: TextComponent,
    }),
    textColumn({
      field: "level_number",
      headerName: "Level Number",
      hide: true,
      cellRenderer: TextComponent,
    }),
    textColumn({
      field: "school_year",
      headerName: "Academic Year",
      hide: false,
      cellRenderer: TextComponent,
    }),
    numberColumn({
      field: "amount",
      headerName: "Amount",
      hide: false,
      cellRenderer: CurrencyComponent,
    }),
    numberColumn({
      field: "amount_paid",
      headerName: "Paid",
      hide: false,
      cellRenderer: CurrencyComponent,
    }),
    numberColumn({
      field: "balance",
      headerName: "Balance",
      hide: false,
      cellRenderer: CurrencyComponent,
    }),
    textColumn({
      field: "status",
      headerName: "Payment Status",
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
