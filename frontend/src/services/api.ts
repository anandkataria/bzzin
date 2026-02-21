import axios from 'axios';
import { useAuthStore } from '../store/authStore';

const API_BASE_URL = process.env.EXPO_PUBLIC_BACKEND_URL || '';

const api = axios.create({
  baseURL: `${API_BASE_URL}/api`,
  timeout: 30000,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Request interceptor to add auth token
api.interceptors.request.use(
  (config) => {
    const token = useAuthStore.getState().token;
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error)
);

// Response interceptor for error handling
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      // Token expired or invalid
      useAuthStore.getState().logout();
    }
    return Promise.reject(error);
  }
);

export interface SendOtpResponse {
  message: string;
  otp?: string;
}

export interface VerifyOtpResponse {
  token: string;
  user: any;
  isNewUser: boolean;
}

export interface User {
  id: string;
  name: string;
  phone: string;
  age?: number;
  profession?: string;
  gender?: string;
  location?: {
    address: string;
    coordinates?: { lat: number; lng: number };
  };
  bio?: string;
  photos: string[];
  avatar?: string;
  interests: string[];
  traits: string[];
  favourites?: {
    food: string[];
    movie: string[];
    music: string[];
    place: string[];
  };
  distance?: number;
}

export const authApi = {
  sendOtp: async (phone: string): Promise<SendOtpResponse> => {
    const response = await api.post('/auth/send-otp', { phone });
    return response.data;
  },

  verifyOtp: async (phone: string, code: string): Promise<VerifyOtpResponse> => {
    const response = await api.post('/auth/verify-otp', { phone, code });
    return response.data;
  },

  getMe: async (): Promise<User> => {
    const response = await api.get('/auth/me');
    return response.data;
  },
};

export const usersApi = {
  getUsers: async (lat?: number, lng?: number, radius?: number): Promise<User[]> => {
    const params: any = {};
    if (lat !== undefined) params.lat = lat;
    if (lng !== undefined) params.lng = lng;
    if (radius !== undefined) params.radius = radius;
    
    const response = await api.get('/users', { params });
    return response.data.users;
  },

  getUser: async (userId: string): Promise<User> => {
    const response = await api.get(`/users/${userId}`);
    return response.data;
  },

  updateUser: async (userId: string, data: Partial<User>): Promise<User> => {
    const response = await api.put(`/users/${userId}`, data);
    return response.data;
  },
};

export const healthApi = {
  check: async () => {
    const response = await api.get('/health');
    return response.data;
  },
};

export default api;
