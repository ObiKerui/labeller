import axios, { type AxiosRequestConfig } from "axios";

export function createApiClient(config: AxiosRequestConfig) {
  return axios.create(config);
}

export const apiClient = axios.create({
  baseURL: import.meta.env.VITE_API_BASE_URL ?? "/api",
  withCredentials: true,
});

apiClient.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      // window.location.href = '/login'
    }
    return Promise.reject(error);
  },
);
