import { useState } from "react";
import CustomDropdown from "../../components/Dropdowns/Dropdowns";
import { Icon } from "@iconify/react";
import { useBulkUpdateSchoolExpenses } from "../../hooks/schoolExpenses/useBulkUpdateSchoolExpenses";
import { useGetExpensesCategories } from "../../hooks/expenseCategory/useGetExpensesCategories";
import {
  DateInput,
  InputGroup,
} from "../../components/FormComponents/InputComponents";
import {
  dateValidationSchema,
  numberSchema,
  textareaSchema,
} from "../../utils/validation";
import { useSelector } from "react-redux";
import {
  hasNonEmptyValue,
  optionalValidateObject,
} from "../../utils/functions";
import FormErrorBanner from "../../components/errors/FormErrorBanner";
import { useFormError } from "../../hooks/form/useFormError";
import { RichTextEditor } from "../../components/FormComponents/RichTextEditor/RichTextEditor";
import Button from "../../components/Buttons/Button";
import T, { tr } from "../../i18n/T";
function BulkUpdateExpense({ handleClose, resetAll, bulkData }) {
  const [formData, setFormData] = useState({
    date: "",
    amount: "",
    expenses_category_id: "",
    description: "",
  });
  const [isValid, setIsValid] = useState({
    date: "",
    amount: "",
    description: "",
  });
  const [errors, setErrors] = useState({
    expenses_category_id: "",
  });
  const currencyState = useSelector((state) => state.auth.user);
  const userCurrencySymbol =
    currencyState?.schoolDetails?.school?.country?.currency || "";
  const { mutate: updateExpense, isPending } = useBulkUpdateSchoolExpenses(
    handleClose,
    resetAll
  );
  const { formError, errorBannerRef, setClientError, handleServerError, clearFormError } =
    useFormError(tr("Failed To Bulk Update Expense"));
  const { data: expenseCategory, isFetching } = useGetExpensesCategories();

  const handleStateChange = (field, value, stateFn) => {
    if (stateFn === setFormData) clearFormError();
    stateFn((prev) => ({ ...prev, [field]: value }));
  };
  const handleSubmit = () => {
    if (optionalValidateObject(isValid) == false) {
      setClientError(tr("Invalid Fields"), tr("Please Ensure All Fields Are Valid Before Submitting"));
      return;
    }
    if (hasNonEmptyValue(formData) == false) {
      setClientError(tr("Nothing To Update"), tr("Please Ensure Atleast One Field Is Updated Before Submitting"));
      return;
    }
    const formattedData = bulkData.map((items) => ({
      expense_id: items.id,
      expenses_category_id: formData.expenses_category_id,
      date: formData.date,
      amount: formData.amount,
      description: formData.description,
    }));
    clearFormError();
    updateExpense({ school_expenses: formattedData }, { onError: handleServerError });
  };
  return (
    <>
      <div className=" w-100 border-none">
        <div className="d-flex flex-row align-items-center justify-content-between mb-3 w-100">
          <span className="m-0"><T>Update Expenses</T></span>
          <span
            className="m-0"
            onClick={() => {
              handleClose();
            }}
          >
            <Icon icon="charm:cross" width="22" height="22" />
          </span>
        </div>
        <div>
          <label htmlFor="Date" className="font-size-sm">
            <T>Date</T>
          </label>
          <DateInput
            onChange={(value) => handleStateChange("date", value, setFormData)}
            onValidationChange={(value) =>
              handleStateChange("date", value, setIsValid)
            }
            validationSchema={dateValidationSchema({
              required: false,
            })}
          />
        </div>
        <div>
          <label htmlFor="amount" className="font-size-sm">
            <T>Amount</T>
          </label>
          <InputGroup
            onChange={(value) =>
              handleStateChange("amount", value, setFormData)
            }
            placeholder={tr("Enter Amount")}
            validationSchema={numberSchema({
              min: 1,
              max: 1000000,
              required: false,
              messages: {
                min: tr("Amount must be atleast 1 {{userCurrencySymbol}}", { userCurrencySymbol }),
                max: tr("Amount must not exceed 1000000 {{userCurrencySymbol}}", { userCurrencySymbol }),
              },
            })}
            onValidationChange={(value) =>
              handleStateChange("amount", value, setIsValid)
            }
            step="0.01"
            InputGroupText={userCurrencySymbol}
          />
        </div>
        <div>
          <label htmlFor="category" className="font-size-sm">
            <T>Expenses Category</T>
          </label>
          <CustomDropdown
            data={(expenseCategory?.data || []).filter((category) => category.status !== "inactive")}
            displayKey={["name"]}
            valueKey={["id"]}
            isLoading={isFetching}
            direction="up"
            onSelect={(value) =>
              handleStateChange("expenses_category_id", value, setFormData)
            }
            onError={(value) =>
              handleStateChange("expenses_category_id", value, setErrors)
            }
            error={errors.expenses_category_id}
            placeholder={tr("Select Category")}
            errorMessage={tr("Expenses Category Required")}
            optional={true}
          />
        </div>
        <div>
          <label htmlFor="description" className="font-size-sm">
            <T>Description</T>
          </label>
          <RichTextEditor
            onChange={(value) =>
              handleStateChange("description", value, setFormData)
            }
            onValidationChange={(value) =>
              handleStateChange("description", value, setIsValid)
            }
            validationSchema={textareaSchema({
              min: 5,
              max: 1000,
              required: false,
              messages: {
                max: tr("Reason Must Be Exceed 1000 Characters Long"),
                min: tr("Reason Must Be Atleast 5 Characters Long"),
              },
            })}
            placeholder={tr("Enter The Reason for the spending")}
          />
        </div>
      </div>
      <div className="w-100 mt-2">
        <FormErrorBanner
          ref={errorBannerRef}
          error={formError}
          onDismiss={clearFormError}
          className="mb-2"
        />
        <Button
          block
          className="mt-2"
          onClick={() => {
            handleSubmit();
          }}
          loading={isPending}
        >
          <T>Update Expense</T>
        </Button>
      </div>
    </>
  );
}
export default BulkUpdateExpense;
