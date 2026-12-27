import axiosInstance from "../axios/authAxios";

// Which resit students sit in which hall: the order they fill each resit paper's halls in.
const BASE = "resit-timetable-generation/candidate-order";

export const getResitCandidateOrderExams = async () => (await axiosInstance.get(`${BASE}/resit-exams`)).data;

export const getResitCandidateSheets = async (resitExamIds) =>
  (await axiosInstance.get(`${BASE}/sheets`, { params: { exam_ids: resitExamIds } })).data;

export const getResitCandidateOrder = async (resitExamId) => (await axiosInstance.get(`${BASE}/resit-exam/${resitExamId}`)).data;

export const configureResitCandidateOrder = async ({ examId, method }) =>
  (await axiosInstance.post(`${BASE}/resit-exam/${examId}`, { method })).data;
