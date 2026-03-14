'use client';

import React from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { LayoutDashboard, FileText, BarChart2, Bell } from 'lucide-react';

export default function StaffSidebar() {
  const pathname = usePathname();

  const navItems = [
    { name: 'Dashboard', href: '/dashboard', icon: LayoutDashboard },
    { name: 'My Cases', href: '/my-cases', icon: FileText },
    { name: 'Polls', href: '/polls', icon: BarChart2 },
    { name: 'cases', href: '/cases', icon: FileText },
    { name: 'Public Hub', href: '/hub', icon: Bell },
  ];

  return (
    // 1. Removed 'fixed' and 'top-px'. Added 'relative' and 'shrink-0' so it plays nicely in a Flex row.
    <aside className="relative h-full w-20 shrink-0 bg-transparent z-40 flex flex-col py-8">
      <div className="flex flex-col space-y-6 px-4">
        {navItems.map((item) => {
          const Icon = item.icon;
          const isActive = pathname === item.href;

          return (
            // 2. This is a rigid 48x48 placeholder box to keep vertical spacing perfect
            <div key={item.name} className="relative group flex items-center h-12 w-12">
              
              <Link 
                href={item.href}
                // 3. We made the Link 'absolute left-0'. When it expands to w-48, it floats OVER the page instead of pushing the main content!
                className={`absolute left-0 flex items-center gap-4 p-2 rounded-full transition-all duration-300 overflow-hidden
                  w-12 hover:w-48 hover:bg-white hover:shadow-md border border-transparent hover:border-gray-200
                  ${isActive ? 'text-blue-600 bg-blue-50/50' : 'text-gray-500 hover:text-blue-600'}
                `}
              >
                <div className="shrink-0 w-8 h-8 flex flex-col items-center justify-center relative">
                  <Icon size={24} strokeWidth={isActive ? 2.5 : 2} />
                  <div className={`absolute -bottom-1 h-[2px] bg-blue-600 transition-all duration-300
                    ${isActive ? 'w-full' : 'w-0 group-hover:w-full'}
                  `}></div>
                </div>
                
                <span className="opacity-0 group-hover:opacity-100 transition-opacity duration-300 delay-75 font-semibold whitespace-nowrap text-blue-600">
                  {item.name}
                </span>
              </Link>

            </div>
          );
        })}
      </div>
    </aside>
  );
}