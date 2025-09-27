import React, { createContext, useContext, ReactNode } from 'react';
import axios, { AxiosInstance, AxiosResponse } from 'axios';
import { useAuth } from './AuthContext';

const API_BASE_URL = 'http://localhost:5000/api';

// Booking type definition
interface Booking {
  _id: string;
  car_id: {
    _id: string;
    model: string;
    brand: string;
    price_per_day: number;
    status: string;
    city_id: { _id: string; name: string };
    imageUrl: string;
  } | undefined;
  start_date: any;
  end_date: any;
  total_price: any;
  status: string;
  city_id: { _id: string; name: string };
  createdAt: string;
}

interface ApiContextType {
  api: AxiosInstance;
  apiCall: <T = any>(method: string, url: string, data?: any) => Promise<T>;
}

const ApiContext = createContext<ApiContextType | undefined>(undefined);

export const useApi = () => {
  const context = useContext(ApiContext);
  if (context === undefined) {
    throw new Error('useApi must be used within an ApiProvider');
  }
  return context;
};

interface ApiProviderProps {
  children: ReactNode;
}

export const ApiProvider: React.FC<ApiProviderProps> = ({ children }) => {
  const { token, logout } = useAuth();

  // Create axios instance
  const api = axios.create({
    baseURL: API_BASE_URL,
    headers: {
      'Content-Type': 'application/json',
    },
  });

  // Add token to requests if available
  api.interceptors.request.use(
    (config) => {
      const authToken = token || localStorage.getItem("token");
    if (authToken) {
      config.headers.Authorization = `Bearer ${authToken}`;
    }
    return config;
    },
    (error) => Promise.reject(error)
  );

  // Handle responses and errors
  api.interceptors.response.use(
    (response: AxiosResponse) => response,
    (error) => {
      if (error.response?.status === 401) {
        // Token invalid or expired
        logout();
      }
      return Promise.reject(error);
    }
  );

  // Generic API call function
  const apiCall = async <T = any>(
    method: string,
    url: string,
    data?: any
  ): Promise<T> => {
    try {
      const response = await api.request<T>({
        method,
        url,
        data,
      });
      return response.data;
    } catch (error: any) {
      const message =
        error.response?.data?.message || error.message || 'An error occurred';
      throw new Error(message);
    }
  };

  const value: ApiContextType = {
    api,
    apiCall,
  };

  return (
    <ApiContext.Provider value={value}>
      {children}
    </ApiContext.Provider>
  );
};
