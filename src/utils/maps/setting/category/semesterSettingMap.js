import MaxSemestersSetting from "../../../../ModalContent/Setting/Semester/MaxSemestersSetting";
import { createAutoCreationSettingMap } from "../autoCreationSettingMap";
import { tr } from "../../../../i18n/T";

export const MAX_SEMESTERS_KEY = "semester.max_per_academic_year";

export const semesterSettingMap = {
  [MAX_SEMESTERS_KEY]: {
    key: MAX_SEMESTERS_KEY,
    order: 0,
    editor: "modal",
    valueType: "integer",
    component: MaxSemestersSetting,
    formatValue: (value) => (Number(value) === 1 ? tr("1 semester") : tr("{{count}} semesters", { count: value ?? 2 })),
  },
  ...createAutoCreationSettingMap({
    prefix: "semester.auto_create_",
    get label() { return tr("Automatic Semester Creation"); },
    noun: "semester",
  }),
};
