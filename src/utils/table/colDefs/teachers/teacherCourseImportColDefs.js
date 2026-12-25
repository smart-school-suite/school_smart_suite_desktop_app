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

export function teacherCourseImportColDefs() {
  return [
    textColumn({
      field: "course",
      headerName: tr("Course"),
      hide: false,
      cellRenderer: TextComponent,
    }),
    textColumn({
      field: "teacher",
      headerName: tr("Teacher"),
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
      field: "specialty",
      headerName: tr("Specialty"),
      hide: false,
      cellRenderer: TextComponent,
    }),
  ];
}
