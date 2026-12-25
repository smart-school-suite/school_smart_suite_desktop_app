import {
  textColumn,
  actionsColumn,
  dateColumn,
  numberColumn,
} from "@/utils/table/columns";
import TextComponent from "../../../../components/DataTableComponents/TextComponent";
import RepeatableGroupRenderer from "../../../../components/DataTableComponents/RepeatableGroupRenderer";
import { tr } from "../../../../i18n/T";
export default function jointCourseImportColDefs() {
  return [
    textColumn({
      field: "course_title",
      headerName: tr("Course Title"),
      hide: false,
      cellRenderer: TextComponent,
    }),
    textColumn({
      field: "course_code",
      headerName: tr("Course Code"),
      hide: false,
      cellRenderer: TextComponent,
    }),
    textColumn({
      field: "course_credit",
      headerName: tr("Course Credit"),
      hide: false,
      cellRenderer: TextComponent,
    }),
    textColumn({
      field: "semester",
      headerName: tr("Semester"),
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
      field: "course_types",
      headerName: tr("Course Types"),
      cellRenderer: RepeatableGroupRenderer,
      cellRendererParams: {
        label: tr("Course Type"),
        displayFields: ["type"],
        maxVisible: 2,
      },
    }),
    textColumn({
      field: "specialties",
      headerName: tr("Specialties"),
      cellRenderer: RepeatableGroupRenderer,
      cellRendererParams: {
        label: tr("Specialty"),
        displayFields: ["specialty"],
        maxVisible: 3,
      },
    }),
  ];
}
