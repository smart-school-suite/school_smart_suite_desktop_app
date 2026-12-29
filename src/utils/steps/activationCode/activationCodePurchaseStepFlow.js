import ActivationCodePayment from "../../../DrawerContent/ActivationCode/ActivationCodePayment";
import PurchaseActivationCode from "../../../DrawerContent/ActivationCode/PurchaseActivationCode";
import { tr } from "../../../i18n/T";
export const PURCHASE_ACTIVATION_CODE_STEP_FLOW = [
  {
    step: "PURCHASE_ACTIVATION_CODE",
    get label() { return tr("Codes"); },
    component: PurchaseActivationCode,
  },
  {
    step: "ACTIVATION_CODE_PAYMENT",
    get label() { return tr("Payment"); },
    component: ActivationCodePayment,
  },
];
