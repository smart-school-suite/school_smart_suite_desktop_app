import axiosInstance from "../axios/authAxios";
export const logout = (data = {}) => {
    const response = axiosInstance.post('auth/school-admin/logout', data);
    return response.data;
}
/** Changes the signed-in school admin's password ({ current_password, new_password }). */
export const changeSchoolAdminPassword = async (data) => {
    const response = await axiosInstance.post("auth/school-admin/password/change", data);
    return response.data;
}
