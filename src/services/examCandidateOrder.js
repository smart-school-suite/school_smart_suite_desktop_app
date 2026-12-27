import axiosInstance from "../axios/authAxios";

// Which candidates sit in which hall: the order an exam's candidates fill its halls in.

export const getCandidateOrderExams = async () => {
  const response = await axiosInstance.get("exam-timetable/candidate-order/exams");
  return response.data;
};

// The wall lists of several exams (one exam type, every specialty): each sitting's halls and candidates.
export const getCandidateSheets = async (examIds) => {
  const response = await axiosInstance.get("exam-timetable/candidate-order/sheets", { params: { exam_ids: examIds } });
  return response.data;
};

export const getCandidateOrder = async (examId) => {
  const response = await axiosInstance.get(`exam-timetable/candidate-order/exam/${examId}`);
  return response.data;
};

export const configureCandidateOrder = async ({ examId, method }) => {
  const response = await axiosInstance.post(`exam-timetable/candidate-order/exam/${examId}`, { method });
  return response.data;
};
