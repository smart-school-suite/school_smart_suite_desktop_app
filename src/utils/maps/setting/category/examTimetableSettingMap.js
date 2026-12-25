import ExamLengthSetting from "../../../../ModalContent/Setting/ExamTimetable/ExamLengthSetting";
import { ExamDayEndSetting, ExamDayStartSetting } from "../../../../ModalContent/Setting/Timetable/SchoolDayTimeSetting";
import { formatDuration } from "../../../semesterTimetable/timeUtils";

// The defaults the exam and resit timetable workspaces start from
// (see hooks/examTimetableGeneration/useExamTimetableDefaults).
export const examTimetableSettingMap = {
  "examTimetable.session_duration": {
    key: "examTimetable.session_duration",
    order: 1,
    editor: "modal",
    valueType: "integer",
    component: ExamLengthSetting,
    formatValue: (value) => (Number(value) > 0 ? formatDuration(Number(value)) : "—"),
  },
  "examTimetable.day_start": {
    key: "examTimetable.day_start",
    order: 2,
    editor: "modal",
    valueType: "string",
    component: ExamDayStartSetting,
  },
  "examTimetable.day_end": {
    key: "examTimetable.day_end",
    order: 3,
    editor: "modal",
    valueType: "string",
    component: ExamDayEndSetting,
  },
};
