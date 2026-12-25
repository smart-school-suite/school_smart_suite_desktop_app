import { BadgeRenderer, BADGE_CONTEXT } from "@/components/Renderer/badges";
import { actionsColumn, dateColumn, numberColumn, textColumn } from "@/utils/table/columns";
import TextComponent from "../../../../components/DataTableComponents/TextComponent";

/** The exams with an active timetable and whether their candidates have been given halls. */
export function examCandidateOrderColDefs({ ActionComponent, examHeader = "Exam" }) {
  return [
    textColumn({ field: "exam_name", headerName: examHeader, cellRenderer: TextComponent }),
    textColumn({ field: "specialty_name", headerName: "Specialty", cellRenderer: TextComponent }),
    textColumn({ field: "level_name", headerName: "Level", cellRenderer: TextComponent }),
    textColumn({ field: "semester", headerName: "Semester", hide: true, cellRenderer: TextComponent }),
    textColumn({ field: "academic_year", headerName: "Academic Year", hide: true, cellRenderer: TextComponent }),
    dateColumn({ field: "start_date", headerName: "Starts" }),
    numberColumn({ field: "paper_count", headerName: "Papers" }),
    numberColumn({ field: "candidate_count", headerName: "Candidates" }),
    numberColumn({ field: "seat_count", headerName: "Seats", hide: true }),
    textColumn({
      field: "order_status",
      headerName: "Candidate Order",
      cellRenderer: BadgeRenderer,
      cellRendererParams: { context: BADGE_CONTEXT.CANDIDATE_ORDER },
    }),
    textColumn({ field: "order_method_label", headerName: "Ordered", cellRenderer: TextComponent }),
    actionsColumn({ cellRenderer: ActionComponent }),
  ];
}
