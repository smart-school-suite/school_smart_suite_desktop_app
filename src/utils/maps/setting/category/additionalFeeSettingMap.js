import DefaultDueDaysSetting from "../../../../ModalContent/Setting/AdditionalFee/DefaultDueDaysSetting";
import { tr } from "../../../../i18n/T";

export const additionalFeeSettingMap = {
  "additionalFee.default_due_days": {
    key: "additionalFee.default_due_days",
    editor: "modal",
    valueType: "integer",
    component: DefaultDueDaysSetting,
    formatValue: (value) => (Number(value) === 1 ? tr("1 day") : tr("{{count}} days", { count: value ?? 0 })),
  },
};
