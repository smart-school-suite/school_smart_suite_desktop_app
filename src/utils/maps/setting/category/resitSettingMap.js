import Switch from "../../../../components/FormComponents/InputComponents/Switch";
import LevelResitBillingFeeSetting from "../../../../DrawerContent/Setting/Resit/LevelResitBillingFeeSetting";
import GeneralResitFeeSetting from "../../../../ModalContent/Setting/Resit/GeneralResitFeeSetting";
import ResitScheduleSetting, { resitScheduleLabel } from "../../../../ModalContent/Setting/Resit/ResitScheduleSetting";
import LevelResitScheduleSetting from "../../../../DrawerContent/Setting/Resit/LevelResitScheduleSetting";
import { tr } from "../../../../i18n/T";
import { translateServer } from "../../../../i18n/serverText";

const GENERAL_BILLING_KEY = "resitFee.generalBilling";
const LEVEL_BILLING_KEY = "resitFee.levelBilling";
const SCHEDULE_KEY = "resit.schedule";

// The two billing switches are mutually exclusive: the API turns the other
// one off when one is turned on (and on when one is turned off), and the
// settings are refetched after each change. Each fee can only be edited
// while its billing option is the one in use.
const whileBillingOn = (billingKey, billingLabel) => (values) =>
  values[billingKey]
    ? null
    : tr("Turn on {{setting}} to change this setting.", { setting: translateServer(billingLabel) });

export const resitSettingMap = {
  [GENERAL_BILLING_KEY]: {
    key: GENERAL_BILLING_KEY,
    order: 1,
    editor: "switch",
    valueType: "boolean",
    component: Switch,
  },
  "resitFee.generalBillingFee": {
    key: "resitFee.generalBillingFee",
    order: 2,
    editor: "modal",
    valueType: "float",
    component: GeneralResitFeeSetting,
    unit: "currency",
    disabledReason: whileBillingOn(GENERAL_BILLING_KEY, "Use a Standard Resit Fee"),
  },
  [LEVEL_BILLING_KEY]: {
    key: LEVEL_BILLING_KEY,
    order: 3,
    editor: "switch",
    valueType: "boolean",
    component: Switch,
  },
  "resitFee.levelBillingFee": {
    key: "resitFee.levelBillingFee",
    order: 4,
    editor: "drawer",
    valueType: "json",
    component: LevelResitBillingFeeSetting,
    disabledReason: whileBillingOn(LEVEL_BILLING_KEY, "Use Different Resit Fees by Academic Level"),
  },
  // When resits are written: end of each semester, end of the year, or by level.
  [SCHEDULE_KEY]: {
    key: SCHEDULE_KEY,
    order: 5,
    editor: "modal",
    valueType: "string",
    component: ResitScheduleSetting,
    formatValue: resitScheduleLabel,
  },
  "resit.level_schedule": {
    key: "resit.level_schedule",
    order: 6,
    editor: "drawer",
    valueType: "json",
    component: LevelResitScheduleSetting,
    disabledReason: (values) =>
      values[SCHEDULE_KEY] === "by_level"
        ? null
        : tr("Set When Resits Are Written to By level to change this setting."),
  },
  "resit.publish_before_full_evaluation": {
    key: "resit.publish_before_full_evaluation",
    order: 7,
    editor: "switch",
    valueType: "boolean",
    component: Switch,
  },
};
