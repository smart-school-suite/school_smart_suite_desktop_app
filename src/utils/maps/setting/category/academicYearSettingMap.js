import { createAutoCreationSettingMap } from "../autoCreationSettingMap";
import { tr } from "../../../../i18n/T";

export const academicYearSettingMap = createAutoCreationSettingMap({
  prefix: "academic_year.auto_create_",
  get label() { return tr("Automatic Academic Year Creation"); },
  noun: "academic year",
});
