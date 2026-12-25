import { TeacherAvatarComponent } from "../../../../components/DataTableComponents/TeacherTableAvatar";
import {
  textColumn,
  actionsColumn,
  dateColumn,
  numberColumn,
} from "@/utils/table/columns";
import TextComponent from "../../../../components/DataTableComponents/TextComponent";
import RepeatableGroupRenderer from "../../../../components/DataTableComponents/RepeatableGroupRenderer";
import { tr } from "../../../../i18n/T";

export function teacherImportColDefs() {
  return [
    textColumn({
      field: "first_name",
      headerName: tr("First Name"),
      cellRenderer: TextComponent,
    }),

    textColumn({
      field: "last_name",
      headerName: tr("Last Name"),
      cellRenderer: TextComponent,
    }),

    textColumn({
      field: "full_names",
      headerName: tr("Full Names"),
      cellRenderer: TextComponent,
    }),

    textColumn({
      field: "email",
      headerName: tr("Email"),
      cellRenderer: TextComponent,
    }),

    textColumn({
      field: "phone",
      headerName: tr("Phone"),
      cellRenderer: TextComponent,
    }),

    textColumn({
      field: "gender",
      headerName: tr("Gender"),
      cellRenderer: TextComponent,
    }),

    textColumn({
      field: "address",
      headerName: tr("Address"),
      cellRenderer: TextComponent,
    }),

    textColumn({
      field: "allowed_levels",
      headerName: tr("Allowed Levels"),
      cellRenderer: RepeatableGroupRenderer,
      cellRendererParams: {
        label: tr("Allowed Levels"),
        displayFields: ["allowed_level"],
        maxVisible: 3,
      },
    }),

    textColumn({
      field: "qualifications",
      headerName: tr("Qualifications"),
      cellRenderer: RepeatableGroupRenderer,
      cellRendererParams: {
        label: tr("Qualifications"),
        displayFields: ["qualification", "field_of_study"],
        maxVisible: 2,
        detailFields: [
          "qualification",
          "field_of_study",
          "institution",
          "year",
        ],
      },
    }),
  ];
}