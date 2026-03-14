import React from 'react';

export default function Footer() {
  return (
    <footer className="bg-white border-t border-gray-200 mt-auto shrink-0 z-50">
      <div className="w-full py-4 px-12 flex flex-col md:flex-row items-center justify-between">
        <div className="text-sm font-medium text-gray-500">
          © {new Date().getFullYear()} NeoConnect. All rights reserved.
        </div>
        <div className="flex gap-6 text-sm font-medium text-gray-500">
          <a href="#" className="hover:text-purple-600 transition-colors">Privacy Policy</a>
          <a href="#" className="hover:text-purple-600 transition-colors">Terms of Service</a>
          <a href="#" className="hover:text-purple-600 transition-colors">IT Support</a>
        </div>
      </div>
    </footer>
  );
}