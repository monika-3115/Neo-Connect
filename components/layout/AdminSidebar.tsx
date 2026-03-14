'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { Shield, LayoutDashboard, Users, Bell } from 'lucide-react';

export default function AdminSidebar() {
  const pathname = usePathname();

  const navItems = [
    { name: 'Command Center', href: '/admin', icon: LayoutDashboard },
    { name: 'User Directory', href: '/admin/users', icon: Users },
    { name: 'Public Hub', href: '/hub', icon: Bell },
  ];

  return (
    <aside className="relative h-full w-20 shrink-0 bg-transparent z-40 flex flex-col py-8">
      <div className="flex flex-col space-y-6 px-4">
        {/* Admin Shield Icon */}
        <div className="flex items-center justify-center w-12 h-12 mb-4 bg-purple-100 rounded-xl text-purple-600 shadow-sm">
          <Shield size={24} />
        </div>

        {navItems.map((item) => {
          const Icon = item.icon;
          const isActive = pathname === item.href;

          return (
            <div key={item.name} className="relative group flex items-center h-12 w-12">
              <Link 
                href={item.href}
                className={`absolute left-0 flex items-center gap-4 p-2 rounded-full transition-all duration-300 overflow-hidden
                  w-12 hover:w-56 hover:bg-white hover:shadow-lg border border-transparent hover:border-gray-200
                  ${isActive ? 'text-purple-600 bg-purple-50' : 'text-gray-500 hover:text-purple-600'}
                `}
              >
                <div className="shrink-0 w-8 h-8 flex flex-col items-center justify-center relative">
                  <Icon size={22} strokeWidth={isActive ? 2.5 : 2} />
                  <div className={`absolute -bottom-1 h-[2px] bg-purple-600 transition-all duration-300
                    ${isActive ? 'w-full' : 'w-0 group-hover:w-full'}
                  `}></div>
                </div>
                
                <span className="opacity-0 group-hover:opacity-100 transition-opacity duration-300 delay-75 font-bold whitespace-nowrap text-purple-700">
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