import axiosInstance from "../axios/authAxios";

export const createExpenseCategory = async (data) => {
  const response = await axiosInstance.post("expenses-category", data);
  return response.data;
};

export const getExpenseCategories = async () => {
  const response = await axiosInstance.get("expenses-category");
  return response.data;
};

export const updateExpenseCategory = async (categoryId, data) => {
  const response = await axiosInstance.put(`expenses-category/${categoryId}`, data);
  return response.data;
};


export const deleteExpenseCategory = async (categoryId) => {
  const response = await axiosInstance.delete(`expenses-category/${categoryId}`);
  return response.data;
};
/** Activate or deactivate one or many categories: { categoryIds, status: "active" | "inactive" }. */
export const setExpenseCategoryStatus = async ({ categoryIds, status }) => {
  const ids = [].concat(categoryIds ?? []).filter(Boolean);
  const action = status === "active" ? "activate" : "deactivate";
  const response =
    ids.length === 1
      ? await axiosInstance.patch(`expenses-category/${ids[0]}/${action}`)
      : await axiosInstance.post(`expenses-category/bulk-${action}`, { categoryIds: ids });
  return response.data;
};
