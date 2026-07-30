'use client';

import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { useRouter } from 'next/navigation';
import { User, LoginInput, RegisterInput } from '@souzavista/shared';
import { apiClient, tokenManager } from '../lib/api-client';

interface AuthContextType {
  user: User | null;
  isLoading: boolean;
  login: (data: LoginInput) => Promise<void>;
  register: (data: RegisterInput) => Promise<void>;
  logout: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const router = useRouter();

  useEffect(() => {
    // Check if user is logged in on mount
    const checkAuth = async () => {
      const token = tokenManager.getAccessToken();
      if (token) {
        try {
          // If we had a /me endpoint, we'd call it here. 
          // For now, we decode the JWT or rely on localStorage state.
          // In a real app, a /auth/me endpoint is preferred to validate the token.
          // Since we don't have /auth/me, we can extract from token payload or just rely on the API interceptor later.
          // For this assignment, let's decode the JWT payload for user info.
          const payload = JSON.parse(atob(token.split('.')[1]));
          setUser({
            id: payload.userId,
            email: payload.email,
            role: payload.role,
            name: payload.name || 'User', // JWT might not have name, ideally we'd add it or fetch /me
            created_at: new Date(),
          } as User);
        } catch (error) {
          console.error('Invalid token', error);
          tokenManager.clearTokens();
        }
      }
      setIsLoading(false);
    };

    checkAuth();

    // Listen for auth:logout event from the API client interceptor
    const handleLogoutEvent = () => {
      setUser(null);
      router.push('/login');
    };
    window.addEventListener('auth:logout', handleLogoutEvent);
    return () => window.removeEventListener('auth:logout', handleLogoutEvent);
  }, [router]);

  const login = async (data: LoginInput) => {
    const response = await apiClient.post('/auth/login', data);
    const { user: userData, accessToken, refreshToken } = response.data.data;
    tokenManager.setTokens(accessToken, refreshToken);
    setUser(userData);
    router.push('/dashboard');
  };

  const register = async (data: RegisterInput) => {
    const response = await apiClient.post('/auth/register', data);
    const { user: userData, accessToken, refreshToken } = response.data.data;
    tokenManager.setTokens(accessToken, refreshToken);
    setUser(userData);
    router.push('/dashboard');
  };

  const logout = async () => {
    try {
      await apiClient.post('/auth/logout');
    } catch (e) {
      // Ignore errors on logout (e.g., token already expired)
    } finally {
      tokenManager.clearTokens();
      setUser(null);
      router.push('/login');
    }
  };

  return (
    <AuthContext.Provider value={{ user, isLoading, login, register, logout }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
}
