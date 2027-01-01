import axiosInstance from "../axios/authAxios";

// Transfer requests between school branches (api/v1/student-transfer): the
// student's branch sends one, the receiving branch approves or rejects it.

export const getTransferRequests = async ({ direction, status } = {}) => {
  const response = await axiosInstance.get("student-transfer", {
    params: { direction, ...(status ? { status } : {}) },
  });
  return response.data;
};

export const getTransferRequest = async (requestId) => {
  const response = await axiosInstance.get(`student-transfer/${requestId}`);
  return response.data;
};

export const getTransferDestinations = async (search) => {
  const response = await axiosInstance.get("student-transfer/destinations", {
    params: search ? { search } : {},
  });
  return response.data;
};

export const getTransferEligibility = async (studentId) => {
  const response = await axiosInstance.get(`student-transfer/eligibility/${studentId}`);
  return response.data;
};

export const createTransferRequest = async (payload) => {
  const response = await axiosInstance.post("student-transfer", payload);
  return response.data;
};

export const approveTransferRequest = async (requestId, placement) => {
  const response = await axiosInstance.post(`student-transfer/${requestId}/approve`, placement);
  return response.data;
};

export const rejectTransferRequest = async (requestId, note) => {
  const response = await axiosInstance.post(`student-transfer/${requestId}/reject`, { note });
  return response.data;
};

export const cancelTransferRequest = async (requestId, note) => {
  const response = await axiosInstance.post(`student-transfer/${requestId}/cancel`, note ? { note } : {});
  return response.data;
};
