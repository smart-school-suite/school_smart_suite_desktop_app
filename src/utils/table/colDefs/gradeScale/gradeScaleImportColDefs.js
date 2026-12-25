import { BadgeRenderer } from "@/components/Renderer/badges";
import {
  textColumn,
  actionsColumn,
  dateColumn,
  numberColumn,
} from "@/utils/table/columns";
import TextComponent from "../../../../components/DataTableComponents/TextComponent";
import { tr } from "../../../../i18n/T";
export function gradeScaleImportColDefs() {
  return [
    textColumn({
      field: "grade_title",
      headerName: tr("Grade Title"),
      cellRenderer: TextComponent,
    }),
    textColumn({
      field: "exam_type",
      headerName: tr("Exam Type"),
      cellRenderer: TextComponent,
    }),
     textColumn({
      field: "grade_max_score",
      headerName: tr("Grade Max Score"),
      cellRenderer: TextComponent,
    }),
    textColumn({
      field: "max_score",
      headerName: tr("Max Score"),
      cellRenderer: TextComponent,
    }),
    textColumn({
      field: "min_score",
      headerName: tr("Min Score"),
      cellRenderer: TextComponent,
    }),
    textColumn({
      field: "grade",
      headerName: tr("Grade"),
      cellRenderer: TextComponent,
    }),
    textColumn({
      field: "resit_result",
      headerName: tr("Resit Result"),
      cellRenderer: BadgeRenderer,
    }),
    textColumn({
      field: "result",
      headerName: tr("Result"),
      cellRenderer: BadgeRenderer,
    }),
    textColumn({
      field: "performance",
      headerName: tr("Performance"),
      cellRenderer: TextComponent,
    }),
  ];
}
