import AdditionalFeeCategoryImportTrigger from "../../../importTrigger/AdditionalFee/AdditionalFeeCategoryImportTrigger";
import AdditionalFeeImportTrigger from "../../../importTrigger/AdditionalFee/AdditionalFeeImportTrigger";
import AdditionalFeePaymentImportTrigger from "../../../importTrigger/AdditionalFee/AdditionalFeePaymentImportTrigger";

/** The import each page of the Additional Fee layout offers. */
export const ADDITIONAL_FEE_IMPORT_TRIGGER_MAP = {
  "/additional-fees": { component: AdditionalFeeImportTrigger },
  "/additionalfee-transactions": { component: AdditionalFeePaymentImportTrigger },
  "/additional-fee/student-billing": { component: AdditionalFeeImportTrigger },
  "/additional-fee/category": { component: AdditionalFeeCategoryImportTrigger },
};
