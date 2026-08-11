import axios from 'axios';

const apiClient = axios.create({
  baseURL: import.meta.env.VITE_API_URL || 'http://localhost:5000',
  withCredentials: true,
  headers: { 'Content-Type': 'application/json' },
});

apiClient.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      // Attempt token refresh
      return axios
        .post(`${apiClient.defaults.baseURL}/api/v1/auth/refresh`, {}, { withCredentials: true })
        .then(() => apiClient.request(error.config))
        .catch(() => Promise.reject(error));
    }
    return Promise.reject(error);
  }
);

export default apiClient;