import axios, { AxiosRequestConfig, AxiosError } from 'axios';

const BACKEND_URL = process.env.NEXT_PUBLIC_BACKEND_URL || 'http://localhost:6969';
const API_SLUG = process.env.NEXT_PUBLIC_API_SLUG || '/api/v1';
const BASE_URL = `${BACKEND_URL}${API_SLUG}`;

const api = axios.create({
  baseURL: BASE_URL,
  withCredentials: true,
});


export const AUTH_WHITELIST = [
  '/admin/login',
  '/admin/forgot-password',
  '/',
];

let isRedirecting = false;

api.interceptors.response.use(
  (response) => response,
  async (error: AxiosError) => {
    if (
      error.response &&
      error.response.status === 401 &&
      typeof window !== 'undefined' &&
      !isRedirecting &&
      !AUTH_WHITELIST.includes(window.location.pathname)
    ) {
      isRedirecting = true;

      const pathname = window.location.pathname;
      const isAdmin = pathname.startsWith("/admin");

      window.localStorage.removeItem("admin_token");
      // console.log(isAdmin, "isAdmin");

      // Dynamically redirect based on path
      if (isAdmin) window.location.href = "/admin/login";
      await post('/auth/logout');
    }

    return Promise.reject(error);
  }
);

export const get = (url: string, config?: AxiosRequestConfig) => api.get(url, config);
export const post = (url: string, data?: any, config?: AxiosRequestConfig) => api.post(url, data, config);
export const put = (url: string, data?: any, config?: AxiosRequestConfig) => api.put(url, data, config);
export const patch = (url: string, data?: any, config?: AxiosRequestConfig) => api.patch(url, data, config);
export const del = (url: string, config?: AxiosRequestConfig) => api.delete(url, config);

export default api; 