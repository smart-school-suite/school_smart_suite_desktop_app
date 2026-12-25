import { additionalFeeSettingMap } from "./category/additionalFeeSettingMap"
import { academicYearSettingMap } from "./category/academicYearSettingMap"
import { electionSettingMap } from "./category/electionSettingMap"
import { examSettingMap } from "./category/examSettingMap"
import { examTimetableSettingMap } from "./category/examTimetableSettingMap"
import { gradeSettingMap } from "./category/gradeSettingMap"
import { graduationSettingMap } from "./category/graduationSettingMap"
import { levelSettingMap } from "./category/levelSettingMap"
import { promotionSettingMap } from "./category/promotionSettingMap"
import { resitSettingMap } from "./category/resitSettingMap"
import { semesterSettingMap } from "./category/semesterSettingMap"
import { timetableSettingMap } from "./category/timetableSettingMap"
export const settingMap = {
     ...additionalFeeSettingMap,
     ...academicYearSettingMap,
     ...electionSettingMap,
     ...examSettingMap,
     ...examTimetableSettingMap,
     ...gradeSettingMap,
     ...graduationSettingMap,
     ...levelSettingMap,
     ...promotionSettingMap,
     ...resitSettingMap,
     ...semesterSettingMap,
     ...timetableSettingMap
 }