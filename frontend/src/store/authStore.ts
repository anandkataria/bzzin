import { create } from 'zustand';
import * as SecureStore from 'expo-secure-store';
import { Platform } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';

interface Location {
  address: string;
  coordinates?: { lat: number; lng: number };
}

interface Favourites {
  food: string[];
  movie: string[];
  music: string[];
  place: string[];
}

export interface User {
  id: string;
  name: string;
  phone: string;
  age?: number;
  profession?: string;
  gender?: string;
  location?: Location;
  bio?: string;
  photos: string[];
  avatar?: string;
  interests: string[];
  traits: string[];
  favourites?: Favourites;
  createdAt?: string;
  distance?: number;
}

interface AuthState {
  token: string | null;
  user: User | null;
  isLoading: boolean;
  isAuthenticated: boolean;
  setToken: (token: string | null) => Promise<void>;
  setUser: (user: User | null) => Promise<void>;
  login: (token: string, user: User) => Promise<void>;
  logout: () => Promise<void>;
  loadStoredAuth: () => Promise<void>;
  updateUser: (updates: Partial<User>) => Promise<void>;
}

// Helper to use SecureStore on native, AsyncStorage on web
const storage = {
  async getItem(key: string): Promise<string | null> {
    if (Platform.OS === 'web') {
      return AsyncStorage.getItem(key);
    }
    return SecureStore.getItemAsync(key);
  },
  async setItem(key: string, value: string): Promise<void> {
    if (Platform.OS === 'web') {
      return AsyncStorage.setItem(key, value);
    }
    return SecureStore.setItemAsync(key, value);
  },
  async removeItem(key: string): Promise<void> {
    if (Platform.OS === 'web') {
      return AsyncStorage.removeItem(key);
    }
    return SecureStore.deleteItemAsync(key);
  },
};

export const useAuthStore = create<AuthState>((set, get) => ({
  token: null,
  user: null,
  isLoading: true,
  isAuthenticated: false,

  setToken: async (token) => {
    if (token) {
      await storage.setItem('bzzin_token', token);
    } else {
      await storage.removeItem('bzzin_token');
    }
    set({ token, isAuthenticated: !!token });
  },

  setUser: async (user) => {
    if (user) {
      await storage.setItem('bzzin_user', JSON.stringify(user));
    } else {
      await storage.removeItem('bzzin_user');
    }
    set({ user });
  },

  login: async (token, user) => {
    await storage.setItem('bzzin_token', token);
    await storage.setItem('bzzin_user', JSON.stringify(user));
    set({ token, user, isAuthenticated: true });
  },

  logout: async () => {
    await storage.removeItem('bzzin_token');
    await storage.removeItem('bzzin_user');
    set({ token: null, user: null, isAuthenticated: false });
  },

  loadStoredAuth: async () => {
    try {
      const token = await storage.getItem('bzzin_token');
      const userStr = await storage.getItem('bzzin_user');
      const user = userStr ? JSON.parse(userStr) : null;

      set({
        token,
        user,
        isAuthenticated: !!token,
        isLoading: false,
      });
    } catch (error) {
      console.error('Error loading auth:', error);
      set({ isLoading: false });
    }
  },

  updateUser: async (updates) => {
    const currentUser = get().user;
    if (currentUser) {
      const updatedUser = { ...currentUser, ...updates };
      await storage.setItem('bzzin_user', JSON.stringify(updatedUser));
      set({ user: updatedUser });
    }
  },
}));
