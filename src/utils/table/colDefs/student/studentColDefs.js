import { TeacherAvatarComponent } from "../../../../components/DataTableComponents/TeacherTableAvatar";
import {
  textColumn,
  actionsColumn,
  dateColumn,
  numberColumn,
} from "@/utils/table/columns";
import TextComponent from "../../../../components/DataTableComponents/TextComponent";
import { AvatarRenderer } from "../../../../components/Renderer/AvatarRenderer";
import { tr } from "../../../../i18n/T";
export function studentColDefs({ ActionComponent }) {
  return [
    textColumn({
      field: "profile_picture",
      headerName: tr("Avatar"),
      cellRenderer:  AvatarRenderer,
    }),
    textColumn({
      field: "name",
      headerName: tr("Full Name"),
      hide: true,
      cellRenderer: TextComponent,
    }),
    textColumn({
      field: "matricule",
      headerName: tr("Matricule"),
      hide: false,
      cellRenderer: TextComponent,
    }),
    textColumn({
      field: "first_name",
      headerName: tr("First Name"),
      hide: true,
      cellRenderer: TextComponent,
    }),
    textColumn({
      field: "last_name",
      headerName: tr("Last Name"),
      hide: true,
      cellRenderer: TextComponent,
    }),
    dateColumn({
      field: "dob",
      headerName: tr("DOB"),
      format: "dd/MM/yyyy",
      hide: true,
    }),
    textColumn({
      field: "gender",
      headerName: tr("Gender"),
      hide: false,
      cellRenderer: TextComponent,
      cellRendererParams: { translate: true },
    }),
    textColumn({
      field: "phone",
      headerName: tr("Phone"),
      hide: false,
      cellRenderer: TextComponent,
    }),
    textColumn({
      field: "email",
      headerName: tr("Email"),
      hide: false,
      cellRenderer: TextComponent,
    }),
    textColumn({
      field: "guardian_name",
      headerName: tr("Guardian"),
      hide: false,
      cellRenderer: TextComponent,
    }),
    textColumn({
      field: "relationship",
      headerName: tr("Relationship"),
      hide: false,
      cellRenderer: TextComponent,
      cellRendererParams: { translate: true },
    }),
    textColumn({
      field: "specialty_name",
      headerName: tr("Specialty"),
      hide: false,
      cellRenderer: TextComponent,
    }),
    textColumn({
      field: "department",
      headerName: tr("Department"),
      hide: false,
      cellRenderer: TextComponent,
    }),
    textColumn({
      field: "level_name",
      headerName: tr("Level Name"),
      hide: false,
      cellRenderer: TextComponent,
    }),
    textColumn({
      field: "level_number",
      headerName: tr("Level Number"),
      hide: true,
      cellRenderer: TextComponent,
    }),
    textColumn({
      field: "batch_title",
      headerName: tr("Batch"),
      hide: true,
      cellRenderer: TextComponent,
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
