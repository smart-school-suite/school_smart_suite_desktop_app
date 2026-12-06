import axiosInstance from "../axios/authAxios";

export const getAllNotifications = async () => {
    const response  = await axiosInstance.get("school-admin/notifications");
    return response.data;
}

export const markAllNotificationAsRead = async () => {
   const response = await axiosInstance.post("school-admin/notificaiton/read");
   return response.data;
}
export const markNotificationAsRead = async (notificationId) => {
   const response = await axiosInstance.post(`school-admin/notification/${notificationId}/read`);
   return response.data;
}

export const deleteNotification = async (notificationId) => {
   const response = await axiosInstance.delete(`school-admin/notification/${notificationId}`);
   return response.data;
}

export const deleteAllNotifications = async () => {
   const response = await axiosInstance.delete("school-admin/notifications");
   return response.data;
}
