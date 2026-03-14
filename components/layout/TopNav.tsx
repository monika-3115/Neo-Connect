'use client';

import React from 'react';
import { useAuth } from '@/context/AuthContext';
import { Button } from "@/components/ui/button";

export default function TopNav() {
  // The component grabs what it needs directly from the global context!
  const { user, logout } = useAuth();

  if (!user) return null; // Failsafe while loading

  return (
    <nav className="w-full bg-white border-b border-gray-200 px-6 py-3 flex justify-between items-center shadow-sm shrink-0 z-50 relative">
      <div className="text-xl font-bold text-blue-600">
        NeoConnect | Welcome Back, {user.name}
      </div>
      <div className="flex items-center space-x-4">
        <Button 
          className="bg-gray-200 text-gray-800 hover:bg-gray-300 h-8" 
          size="sm" 
          onClick={logout}
        >
          Log Out
        </Button>
      </div>
    </nav>
  );
}