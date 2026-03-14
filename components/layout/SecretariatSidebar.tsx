'use client';

import React from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { LayoutDashboard, Inbox, PieChart, FileUp, Bell } from 'lucide-react';

export default function SecretariatSidebar() {
  const pathname = usePathname();

  const navItems = [
    { name: 'Dashboard', href: '/secretariat', icon: LayoutDashboard },
    { name: 'Case Inbox', href: '/secretariat/inbox', icon: Inbox },
    { name: 'Manage Polls', href: '/secretariat/polls', icon: PieChart },
    { name: 'Minutes Archive', href: '/secretariat/minutes', icon: FileUp },
    { name: 'Public Hub', href: '/hub', icon: Bell },
  ];

  return (
    <aside className="relative h-full w-20 shrink-0 bg-transparent z-40 flex flex-col py-8">
      <div className="flex flex-col space-y-6 px-4">
        {navItems.map((item) => {
          const Icon = item.icon;
          // Basic active check (can be expanded for sub-routes)
          const isActive = pathname === item.href;

          return (
            <div key={item.name} className="relative group flex items-center h-12 w-12">
              <Link 
                href={item.href}
                className={`absolute left-0 flex items-center gap-4 p-2 rounded-full transition-all duration-300 overflow-hidden
                  w-12 hover:w-48 hover:bg-white hover:shadow-md border border-transparent hover:border-gray-200
                  ${isActive ? 'text-indigo-600 bg-indigo-50/50' : 'text-gray-500 hover:text-indigo-600'}
                `}
              >
                <div className="shrink-0 w-8 h-8 flex flex-col items-center justify-center relative">
                  <Icon size={24} strokeWidth={isActive ? 2.5 : 2} />
                  <div className={`absolute -bottom-1 h-[2px] bg-indigo-600 transition-all duration-300
                    ${isActive ? 'w-full' : 'w-0 group-hover:w-full'}
                  `}></div>
                </div>
                
                <span className="opacity-0 group-hover:opacity-100 transition-opacity duration-300 delay-75 font-semibold whitespace-nowrap text-indigo-600">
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