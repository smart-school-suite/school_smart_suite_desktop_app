import { uploadImport } from "./import";
import axiosInstance from "../axios/authAxios";
import axiosUploadInstance from "../axios/axiosUploadInstance";
import { appendFormData } from "../utils/functions";
export const getAllStudents = async () => {
  const response = await axiosInstance.get("student/students");
  return response.data;
};
export const getStudentDetails = async (studentId) => {
  const response = await axiosInstance.get(`student/${studentId}`);
  return response.data;
};

export const updateStudent = async (studentId, updateStudentData) => {
  const response = await axiosInstance.put(
    `student/${studentId}`,
    updateStudentData,
  );
  return response.data;
};

export const deleteStudent = async (studentId) => {
  const response = await axiosInstance.delete(`student/${studentId}`);
  return response.data;
};

export const activateStudent = async (studentId) => {
  const response = await axiosInstance.post(`student/${studentId}/activate`);
  return response.data;
};

export const deactivateStudent = async (studentId) => {
  const response = await axiosInstance.post(`student/${studentId}/deactivate`);
  return response.data;
};

export const markStudentAsDropout = async (studentId, reason) => {
  const response = await axiosInstance.post(
    `student/${studentId}/dropout`,
    reason ? { reason } : undefined,
  );
  return response.data;
};

export const bulkActivateStudent = async (studentData) => {
  const response = await axiosInstance.post(
    "student/bulk-activate",
    studentData,
  );
  return response.data;
};

export const bulkDeactivateStudent = async (studentData) => {
  const response = await axiosInstance.post(
    "student/bulk-deactivate",
    studentData,
  );
  return response.data;
};

// Who among the given students can be deleted, what blocks the others and
// what is removed together with a student.
export const checkStudentDeletion = async (studentIds) => {
  const response = await axiosInstance.post("student/delete-check", {
    student_ids: studentIds,
  });
  return response.data;
};

export const bulkDeleteStudent = async (studentData) => {
  const response = await axiosInstance.post("student/bulk-delete", studentData);
  return response.data;
};

export const bulkUpdateStudent = async (studentData) => {
  const response = await axiosInstance.patch(
    "student/bulk-update",
    studentData,
  );
  return response.data;
};

export const bulkMarkStudentAsDropout = async (studentData) => {
  const response = await axiosInstance.post(
    "student/bulk-dropout",
    studentData,
  );
  return response.data;
};

export const getDropoutStudents = async () => {
  const response = await axiosInstance.get("student/dropouts");
  return response.data;
};

export const reinstateDropOutStudent = async (studentDropoutId) => {
  const response = await axiosInstance.post(
    `student/dropouts/${studentDropoutId}/reinstate`,
  );
  return response.data;
};

export const createStudent = async (studentData) => {
  const response = await axiosInstance.post(
    "auth/student/register",
    studentData,
  );
  return response.data;
};

export const bulkReinstateDropoutStudent = async (data) => {
  const response = await axiosInstance.post(
    "student/bulk-reinstate/dropout",
    data,
  );
  return response.data;
};

export const getStudentParentRelationship = async () => {
  const response = await axiosInstance.get(
    "student-parent-relationship/active",
  );
  return response.data;
};

export const getStudentSource = async () => {
  const response = await axiosInstance.get("student-source/active");
  return response.data;
};

export const importStudent = (payload) => uploadImport("student/import", payload);

export const getStudentCreationOptions = async () => {
  const response = await axiosInstance.get("student/creation-options");
  return response.data;
};

// Every enrolment of the student, oldest first (branch, specialty, level, year, status, dates).
export const getStudentEnrollments = async (studentId) => {
  const response = await axiosInstance.get(`student/${studentId}/enrollments`);
  return response.data;
};
