import { api, tokenManager } from '@/lib/api';

export interface AuthUser {
  _id: string;
  username: string;
  role: 'super_admin' | 'admin';
  accessToken?: string;
  refreshToken?: string;
}

export interface LoginRequest {
  username: string;
  password: string;
}

export interface SignupRequest {
  username: string;
  password: string;
  role?: 'super_admin' | 'admin';
}

export const authService = {
  login: async (data: LoginRequest) => {
    const response = await api.post<AuthUser>('/auth/login', data);
    // Store tokens in localStorage for iOS/Safari fallback
    if (response.accessToken) {
      tokenManager.setAccessToken(response.accessToken);
    }
    if (response.refreshToken) {
      tokenManager.setRefreshToken(response.refreshToken);
    }
    return response;
  },
  
  signup: async (data: SignupRequest) => {
    const response = await api.post<AuthUser>('/auth/signup', data);
    // Store tokens in localStorage for iOS/Safari fallback
    if (response.accessToken) {
      tokenManager.setAccessToken(response.accessToken);
    }
    if (response.refreshToken) {
      tokenManager.setRefreshToken(response.refreshToken);
    }
    return response;
  },
  
  logout: async () => {
    try {
      await api.post<{ message: string }>('/auth/logout');
    } finally {
      // Always clear tokens from localStorage
      tokenManager.clearTokens();
    }
  },
  
  getProfile: () => api.get<AuthUser>('/auth/profile'),
  
  refreshToken: async () => {
    const response = await api.post<{ message: string; accessToken?: string; refreshToken?: string }>('/auth/refresh-token');
    // Update tokens in localStorage if returned
    if (response.accessToken) {
      tokenManager.setAccessToken(response.accessToken);
    }
    if (response.refreshToken) {
      tokenManager.setRefreshToken(response.refreshToken);
    }
    return response;
  },
};
