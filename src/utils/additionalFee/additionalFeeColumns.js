/*
 * Columns of the Additional Fee imports. program_name is the field the API
 * reads (see the API's AdditionalFee*ImportJob); aliases let the wizard
 * match a file's own header names automatically.
 */

const STUDENT = {
  program_name: "student",
  type: "standard_field",
  label: "Student (username, email or name)",
  required: true,
  aliases: ["student", "student_name", "username", "student_username", "email", "student_email", "name", "full_name"],
};

const CATEGORY = {
  program_name: "category",
  type: "standard_field",
  label: "Category",
  required: true,
  aliases: ["category", "fee_category", "additional_fee_category", "category_title", "type", "fee_type"],
};

export const ADDITIONAL_FEE_CATEGORY_COLUMNS = [
  {
    program_name: "title",
    type: "standard_field",
    label: "Category Title",
    required: true,
    aliases: ["title", "name", "category", "category_name", "category_title"],
  },
  {
    program_name: "description",
    type: "standard_field",
    label: "Description",
    required: false,
    aliases: ["description", "details", "about"],
  },
];

export const ADDITIONAL_FEE_COLUMNS = [
  STUDENT,
  CATEGORY,
  {
    program_name: "amount",
    type: "standard_field",
    label: "Amount",
    required: true,
    aliases: ["amount", "fee", "fee_amount", "price", "cost"],
  },
  {
    program_name: "reason",
    type: "standard_field",
    label: "Reason",
    required: true,
    aliases: ["reason", "description", "note", "details", "purpose"],
  },
  {
    program_name: "due_date",
    type: "standard_field",
    label: "Due Date",
    required: false,
    aliases: ["due_date", "due", "deadline", "date_due", "pay_by"],
  },
];

export const ADDITIONAL_FEE_PAYMENT_COLUMNS = [
  STUDENT,
  CATEGORY,
  {
    program_name: "amount",
    type: "standard_field",
    label: "Amount Paid",
    required: true,
    aliases: ["amount", "amount_paid", "paid", "payment", "payment_amount"],
  },
  {
    program_name: "payment_method",
    type: "standard_field",
    label: "Payment Method",
    required: false,
    aliases: ["payment_method", "method", "paid_by", "payment_mode", "mode"],
  },
  {
    program_name: "reason",
    type: "standard_field",
    label: "Fee Reason",
    required: false,
    aliases: ["reason", "fee_reason", "description", "for"],
  },
];
