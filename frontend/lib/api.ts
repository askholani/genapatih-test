import axiosInstance from "./axios";
import { ApiResponse } from "../types/api";

export const api = {
  get: async <T>(url: string): Promise<ApiResponse<T>> => {
    const res = await axiosInstance.get<ApiResponse<T>>(url);
    return res.data;
  },

  post: async <T>(url: string, data?: unknown): Promise<ApiResponse<T>> => {
    const res = await axiosInstance.post<ApiResponse<T>>(url, data);
    return res.data;
  },

  put: async <T>(url: string, data?: unknown): Promise<ApiResponse<T>> => {
    const res = await axiosInstance.put<ApiResponse<T>>(url, data);
    return res.data;
  },

  delete: async <T>(url: string): Promise<ApiResponse<T>> => {
    const res = await axiosInstance.delete<ApiResponse<T>>(url);
    return res.data;
  },
};

export default axiosInstance;
