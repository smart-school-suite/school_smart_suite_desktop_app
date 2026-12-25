import ActivationCodePayment from "../../../DrawerContent/ActivationCode/ActivationCodePayment";
import PurchaseActivationCode from "../../../DrawerContent/ActivationCode/PurchaseActivationCode";
import { tr } from "../../../i18n/T";
export const PURCHASE_ACTIVATION_CODE_STEP_FLOW = [
  {
    step: "PURCHASE_ACTIVATION_CODE",
    get lable() { return tr("Purchase Activation Code"); },
    component: PurchaseActivationCode,
  },
  {
    step: "ACTIVATION_CODE_PAYMENT",
    get lable() { return tr("Activation Code Payment"); },
    component: ActivationCodePayment,
  },
];
