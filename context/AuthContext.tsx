'use client';

import React, { createContext, useState, useEffect, useContext, ReactNode } from 'react';
import { useRouter } from 'next/navigation';

export interface User {
  _id: string;
  name: string;
  email: string;
  role: string;
  token: string;
}

interface LoginResponse {
  success: boolean;
  message?: string;
}

interface AuthContextType {
  user: User | null;
  isLoading: boolean; // 1. ADD THIS NEW FIELD
  login: (email: string, password: string) => Promise<LoginResponse>;
  logout: () => void;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider = ({ children }: { children: ReactNode }) => {
  const [user, setUser] = useState<User | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(true); // 2. CREATE LOADING STATE
  const router = useRouter();

  useEffect(() => {
    const storedUser = localStorage.getItem('neoUser');
    if (storedUser) {
      setUser(JSON.parse(storedUser));
    }
    setIsLoading(false); // 3. SET LOADING TO FALSE AFTER CHECKING LOCAL STORAGE
  }, []);

  const login = async (email: string, password: string): Promise<LoginResponse> => {
    try {
      const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000';
      const res = await fetch(`${API_URL}/api/auth/login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password }),
      });

      const data = await res.json();

      if (res.ok) {
        localStorage.setItem('neoUser', JSON.stringify(data));
        setUser(data);
        
        if (data.role === 'Staff') router.push('/dashboard');
        else if (data.role === 'Secretariat') router.push('/secretariat');
        else if (data.role === 'Case Manager') router.push('/manager');
        else if (data.role === 'Admin') router.push('/admin');
        
        return { success: true };
      } else {
        return { success: false, message: data.message };
      }
    } catch (error) {
      return { success: false, message: 'Server error. Please try again.' };
    }
  };

  const logout = () => {
    localStorage.removeItem('neoUser');
    setUser(null);
    router.push('/login');
  };

  return (
    // 4. PASS isLoading DOWN TO THE APP
    <AuthContext.Provider value={{ user, isLoading, login, logout }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = (): AuthContextType => {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};