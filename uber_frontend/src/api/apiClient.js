import axios from 'axios';
import { API_BASE_URL } from '../utils/config';
import useAuthStore from '../store/authStore';
import { handleApiError } from '../utils/errorHandler';

const apiClient = axios.create({
  baseURL: API_BASE_URL,
  timeout: 10000, // 10 second timeout protection
  headers: {
    'Content-Type': 'application/json',
  },
});

// Retry logic configuration
apiClient.defaults.retry = 2; // Number of retries
apiClient.defaults.retryDelay = 1000; // 1 second between retries

apiClient.interceptors.request.use(
  (config) => {
    // Get token dynamically from store
    const token = useAuthStore.getState().token;
    console.log(`[API Request] ${config.method.toUpperCase()} ${config.url}`, { 
      hasAuth: !!token,
      baseUrl: config.baseURL 
    });
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => {
    console.error('[API Request Error]', error);
    return Promise.reject(error);
  }
);

apiClient.interceptors.response.use(
  (response) => {
    console.log(`[API Response] ${response.status} ${response.config.url}`);
    return response;
  },
  async (error) => {
    const config = error.config;
    const status = error.response?.status;
    const message = error.response?.data?.detail || error.message;

    console.error(`[API Response Error] ${status || 'Network'} ${config?.url}:`, message);
    
    // Exclude certain statuses from retries, or pass to error handler
    if (!config || !config.retry || (status && status >= 400 && status < 500)) {
      handleApiError(error);
      return Promise.reject(error);
    }
    
    config.__retryCount = config.__retryCount || 0;
    
    // Check if we've maxed out the total number of retries
    if (config.__retryCount >= config.retry) {
      handleApiError(error);
      return Promise.reject(error);
    }
    
    // Increase retry count
    config.__retryCount += 1;
    
    console.warn(`[API] Retrying request ${config.url} (${config.__retryCount}/${config.retry})`);
    
    // Create new promise for delay, backoff
    const backoff = new Promise((resolve) => setTimeout(resolve, config.retryDelay || 1000));
    
    await backoff;
    return apiClient(config);
  }
);

export default apiClient;
