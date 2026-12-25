import SubscriptionReview from "../../../DrawerContent/Subscription/SubscriptionCheckout/SubscriptionReview";
import SubscriptionPayment from "../../../DrawerContent/Subscription/SubscriptionCheckout/SubscriptionPayment";
import { tr } from "../../../i18n/T";

export const SUBSCRIPTION_CHECKOUT_STEP_FLOW = [
  {
    step: "SUBSCRIPTION_REVIEW",
    get lable() { return tr("Subscription Review"); },
    component: SubscriptionReview,
  },
  {
    step: "SUBSCRIPTION_PAYMENT",
    get lable() { return tr("Subscription Payment"); },
    component: SubscriptionPayment,
  }
];
