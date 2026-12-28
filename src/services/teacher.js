import axiosInstance from "../axios/authAxios";
import axiosUploadInstance from "../axios/axiosUploadInstance";

export const createTeacher = async (createData) => {
  const response = await axiosInstance.post(
    "auth/teacher/register",
    createData,
  );
  return response.data;
};

export const getTeachers = async () => {
  const response = await axiosInstance.get("teacher/teachers");
  return response.data;
};

export const getTeacherDetails = async (teacherId) => {
  const response = await axiosInstance.get(`teacher/${teacherId}`);
  return response.data;
};

export const updateTeacher = async (teacherId, updateData) => {
  const response = await axiosInstance.put(`teacher/${teacherId}`, updateData);
  return response.data;
};

export const deleteTeacher = async (teacherId) => {
  const response = await axiosInstance.delete(`teacher/${teacherId}`);
  return response.data;
};

export const deactivateTeacher = async (teacherId, data = {}) => {
  const response = await axiosInstance.post(
    `teacher/${teacherId}/deactivate`,
    data,
  );
  return response.data;
};

export const activateTeacher = async (teacherId, data = {}) => {
  const response = await axiosInstance.post(
    `teacher/${teacherId}/activate`,
    data,
  );
  return response.data;
};

export const bulkActivateTeacher = async (activateData) => {
  const response = await axiosInstance.post(
    "teacher/bulk-activate",
    activateData,
  );
  return response.data;
};

export const bulkDeactivateTeacher = async (deactivateData) => {
  const response = await axiosInstance.post(
    "teacher/bulk-deactivate",
    deactivateData,
  );
  return response.data;
};

export const bulkDeleteTeacher = async (deleteData) => {
  const response = await axiosInstance.delete("teacher/bulk-delete", { data: deleteData });
  return response.data;
};

// ── Teachers and the branches they work in ──

/** Teachers of the school's other branches who don't work in this one yet. */
export const getSchoolTeachers = async (search) => {
  const response = await axiosInstance.get("teacher/assignable", {
    params: search ? { search } : {},
  });
  return response.data;
};

/** { email, phone?, name? }: whether they already have a teacher account. */
export const lookupTeacher = async (data) => {
  const response = await axiosInstance.post("teacher/lookup", data);
  return response.data;
};

/** { teacher_id } or { email, phone }, with allowed_level_ids. */
export const assignExistingTeacher = async (data) => {
  const response = await axiosInstance.post("teacher/assign-existing", data);
  return response.data;
};

export const getTeacherBranches = async (teacherId) => {
  const response = await axiosInstance.get(`teacher/${teacherId}/branches`);
  return response.data;
};

export const transferTeacher = async ({ teacherId, branchId }) => {
  const response = await axiosInstance.post(`teacher/${teacherId}/transfer`, {
    school_branch_id: branchId,
  });
  return response.data;
};

export const bulkUpdateTeacher = async (updateData) => {
  const response = await axiosInstance.put("teacher/bulk-update", updateData);
  return response.data;
};

export const addTeacherSpecialtyPreference = async (preferenceData) => {
  const response = await axiosInstance.post("teacher/specialty-preference", {
    specailties_preference: preferenceData,
  });
  return response.data;
};

export const getTeacherSpecialtyPreference = async (teacherId) => {
  const response = await axiosInstance.get(
    `teacher-preference/teachers/${teacherId}/specialty-preference`,
  );
  return response.data;
};

export const getAvailableSpecialtyPreferences = async (teacherId) => {
  const response = await axiosInstance.get(
    `teacher-preference/available-preferences/${teacherId}`,
  );
  return response.data;
};

export const removeSpecialtyPreferences = async (preferenceData) => {
  const response = await axiosInstance.post(
    "teacher-preference/remove-preference",
    { specialty_preferences: preferenceData },
  );
  return response.data;
};

export const getTeachersBySpecialty = async (specialtyId) => {
  const response = await axiosInstance.get(
    `teacher/teachers/specialty/${specialtyId}`,
  );
  return response.data;
};

export const bulkAddTeacherSpecialtyPreference = async (data) => {
  const response = await axiosInstance.post(
    "teacher-preference/bulk-add-preference",
    data,
  );
  return response.data;
};

export const bulkRemoveTeacherSpecialtyPreference = async (data) => {
  const response = await axiosInstance.post(
    "teacher-preference/bulk-remove-preference",
    data,
  );
  return response.data;
};
export const importTeacher = async (payload) => {
  const formData = new FormData();

  formData.append(
    "file",
    payload.file,
    payload.file.name
  );

  appendFormData(
    formData,
    payload.mapping,
    "mapping"
  );

  const response = await axiosUploadInstance.post(
    "teacher/import",
    formData
  );

  return response.data;
};

const appendFormData = (formData, data, parentKey = "") => {
  if (data === null || data === undefined) {
    return;
  }

  if (data instanceof File) {
    formData.append(parentKey, data);
    return;
  }

  if (Array.isArray(data)) {
    data.forEach((value, index) => {
      appendFormData(
        formData,
        value,
        `${parentKey}[${index}]`
      );
    });

    return;
  }

  if (typeof data === "object") {
    Object.entries(data).forEach(([key, value]) => {
      const fieldKey = parentKey
        ? `${parentKey}[${key}]`
        : key;

      appendFormData(
        formData,
        value,
        fieldKey
      );
    });

    return;
  }

  formData.append(parentKey, String(data));
};