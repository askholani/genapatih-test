import axiosInstance from "./axios";

export const api = {
  get: async <T>(url: string) => {
    const response = await axiosInstance.get<T>(url);
    return response.data;
  },

  post: async <T>(url: string, data?: unknown) => {
    const response = await axiosInstance.post<T>(url, data);
    return response.data;
  },

  put: async <T>(url: string, data?: unknown) => {
    const response = await axiosInstance.put<T>(url, data);
    return response.data;
  },

  delete: async <T>(url: string) => {
    const response = await axiosInstance.delete<T>(url);
    return response.data;
  },

  isAuthenticated: async () => {
    try {
      await axiosInstance.get("/auth/verify");
      return true;
    } catch (error) {
      console.error("Authentication check failed:", error);
      return false;
    }
  },
};

export default axiosInstance;
