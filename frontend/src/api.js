import axios from "axios";

export const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || "http://localhost:5000/api",
});
export const apiOrigin = (import.meta.env.VITE_API_URL || "http://localhost:5000/api").replace(/\/api\/?$/, "");

api.interceptors.request.use((config) => {
  const token = localStorage.getItem("banjir_token");
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

export function apiError(error) {
  return error.response?.data?.message || "Belum dapat terhubung ke server. Pastikan backend sedang berjalan.";
}
