import { BadgeRenderer, BADGE_CONTEXT } from "@/components/Renderer/badges";
import {
  actionsColumn,
  dateColumn,
  textColumn
} from "@/utils/table/columns";
import TeacherAction from "../../../../components/Badges/ActivationCode/TeacherAction";
import TextComponent from "../../../../components/DataTableComponents/TextComponent";
import { AvatarRenderer } from "../../../../components/Renderer/AvatarRenderer";
export function teacherActivationCodeColDefs() {
  return [
    textColumn({
      field: "profile_picture",
      headerName: "Avatar",
      cellRenderer:  AvatarRenderer,
    }),
    textColumn({
      field: "name",
      headerName: "Teacher Name",
      hide: false,
      cellRenderer: TextComponent,
    }),
    textColumn({
      field: "first_name",
      headerName: "First Name",
      hide: true,
      cellRenderer: TextComponent,
    }),
    textColumn({
      field: "last_name",
      headerName: "Last Name",
      hide: true,
      cellRenderer: TextComponent,
    }),
    textColumn({
      field: "sub_status",
      headerName: "Subscription Status",
      hide: false,
      cellRenderer: BadgeRenderer,
      cellRendererParams: { context: BADGE_CONTEXT.SUBSCRIPTION },
    }),
    textColumn({
      field: "activation_code",
      headerName: "Activation Code",
      hide: false,
      cellRenderer: TextComponent,
    }),
    dateColumn({
      field: "activated_at",
      headerName: "Activated On",
      format: "dd/MM/yyyy",
    }),
    dateColumn({
      field: "expires_at",
      headerName: "Access Until",
      format: "dd/MM/yyyy",
    }),
    dateColumn({
      field: "created_at",
      headerName: "Created At",
      format: "dd/MM/yyyy",
      hide: true,
    }),
    dateColumn({
      field: "updated_at",
      headerName: "Updated At",
      format: "dd/MM/yyyy",
      hide: true,
    }),
    actionsColumn({
      cellRenderer: TeacherAction,
    }),
  ];
}
