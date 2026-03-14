'use client';

import React, { useState, useEffect } from 'react';
import { useAuth } from '@/context/AuthContext';
import { useRouter } from 'next/navigation';
import TopNav from '@/components/layout/TopNav';
import StaffSidebar from '@/components/layout/StaffSidebar';
import SecretariatSidebar from '@/components/layout/SecretariatSidebar';
import ManagerSidebar from '@/components/layout/ManagerSidebar';
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Globe, FileText, Search, Download, ArrowRight, CheckCircle, TrendingUp } from 'lucide-react';
import Footer from '@/components/layout/Footer';

const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000';

export default function PublicHubPage() {
  const { user, isLoading } = useAuth();
  const router = useRouter();

  const [activeTab, setActiveTab] = useState<'impact' | 'minutes'>('impact');
  const [resolvedCases, setResolvedCases] = useState<any[]>([]);
  const [minutes, setMinutes] = useState<any[]>([]);
  const [searchQuery, setSearchQuery] = useState('');

  useEffect(() => {
    if (!isLoading && !user) router.push('/login');
  }, [user, isLoading, router]);
  useEffect(() => {
    const fetchHubData = async () => {
      if (!user?.token) return;
      
      try {
        const caseRes = await fetch(`${API_URL}/api/cases/resolved`, {
          headers: { Authorization: `Bearer ${user.token}` }
        });
        if (caseRes.ok) {
          const publicCases = await caseRes.json();
          setResolvedCases(publicCases);
        }

        const minRes = await fetch(`${API_URL}/api/minutes`, {
          headers: { Authorization: `Bearer ${user.token}` }
        });
        if (minRes.ok) {
          const allMinutes = await minRes.json();
          setMinutes(allMinutes);
        }
      } catch (error) {
        console.error("Failed to fetch hub data", error);
      }
    };

    fetchHubData();
  }, [user]);

  if (isLoading) return <div className="min-h-screen flex items-center justify-center text-blue-600 font-bold">Loading Hub...</div>;
  if (!user) return null;

  let Sidebar = StaffSidebar;
  if (user.role === 'Secretariat' || user.role === 'Admin') Sidebar = SecretariatSidebar;
  else if (user.role === 'Case Manager') Sidebar = ManagerSidebar;

  const filteredMinutes = minutes.filter(m => 
    m.title.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <div className="h-screen bg-gray-50 flex flex-col overflow-hidden">
      <TopNav />

      <div className="flex flex-1 overflow-hidden">
        <Sidebar />

        <main className="flex-1 py-8 px-12 pr-24 flex flex-col gap-6 overflow-hidden">
          
          <div className="shrink-0">
            <h1 className="text-3xl font-extrabold text-gray-900 flex items-center gap-3">
              <Globe className="text-blue-600" size={32} /> Public Hub
            </h1>
            <p className="text-gray-500 mt-2">Transparency in action. See how your feedback drives real change across the company.</p>
          </div>

          <div className="flex space-x-6 border-b border-gray-200 shrink-0">
            <button 
              onClick={() => setActiveTab('impact')} 
              className={`pb-3 px-1 text-sm font-semibold flex items-center gap-2 border-b-2 transition-colors ${
                activeTab === 'impact' ? 'border-blue-600 text-blue-600' : 'border-transparent text-gray-500 hover:text-gray-700'
              }`}
            >
              <TrendingUp size={18} /> Impact Tracking
            </button>
            <button 
              onClick={() => setActiveTab('minutes')} 
              className={`pb-3 px-1 text-sm font-semibold flex items-center gap-2 border-b-2 transition-colors ${
                activeTab === 'minutes' ? 'border-blue-600 text-blue-600' : 'border-transparent text-gray-500 hover:text-gray-700'
              }`}
            >
              <FileText size={18} /> Minutes Archive
            </button>
          </div>

          <div className="flex-1 overflow-y-auto pb-10">
            
            {/* --- TAB 1: IMPACT TRACKING --- */}
            {activeTab === 'impact' && (
              <div className="space-y-6">
                <div className="bg-blue-50 border border-blue-100 rounded-lg p-6 mb-6">
                  <h2 className="text-lg font-bold text-blue-800 mb-2">Quarterly Digest: Issue Resolutions</h2>
                  <p className="text-sm text-blue-600/80">
                    This table tracks issues raised by staff, the actions management took, and the tangible changes that resulted.
                  </p>
                </div>

                {resolvedCases.length === 0 ? (
                  <div className="bg-white p-8 rounded-lg border border-gray-200 text-center text-gray-500 shadow-sm">
                    No publicly resolved cases to display yet.
                  </div>
                ) : (
                  <Card className="shadow-sm border border-gray-100 overflow-hidden">
                    <CardContent className="p-0">
                      <table className="w-full text-left border-collapse">
                        <thead>
                          <tr className="bg-gray-50 border-b border-gray-200">
                            {/* UPDATED COLUMNS AND WIDTHS */}
                            <th className="py-3 px-6 text-xs font-semibold text-gray-600 uppercase w-[15%]">Ticket ID</th>
                            <th className="py-3 px-6 text-xs font-semibold text-gray-600 uppercase w-[30%]">What Was Raised</th>
                            <th className="py-3 px-6 text-xs font-semibold text-gray-600 uppercase w-[35%]">Action Taken</th>
                            <th className="py-3 px-6 text-xs font-semibold text-gray-600 uppercase w-[20%]">Status</th>
                          </tr>
                        </thead>
                        <tbody>
                          {resolvedCases.map((c) => (
                            <tr key={c._id} className="border-b border-gray-100 hover:bg-gray-50 align-top">
                              
                              {/* NEW: Ticket ID */}
                              <td className="py-4 px-6 border-r border-gray-100">
                                <div className="font-bold text-gray-900 text-sm whitespace-nowrap">
                                  {c.trackingId}
                                </div>
                              </td>

                              {/* What Was Raised */}
                              <td className="py-4 px-6 border-r border-gray-100">
                                <span className="inline-block px-2 py-1 bg-indigo-50 text-indigo-700 text-[10px] font-bold rounded mb-2 uppercase tracking-wider">
                                  {c.category} • {c.department}
                                </span>
                                <p className="text-sm text-gray-800 font-medium">{c.description}</p>
                              </td>
                              
                              {/* Action Taken */}
                              <td className="py-4 px-6 border-r border-gray-100">
                                <div className="text-sm text-gray-700">
                                  {c.managerNotes ? (
                                    <span>{c.managerNotes}</span>
                                  ) : (
                                    <span className="text-gray-400 italic">Standard resolution procedure applied by Case Manager.</span>
                                  )}
                                </div>
                              </td>
                              
                              {/* UPDATED: Status */}
                              <td className="py-4 px-6">
                                <div className="flex gap-2 text-sm font-medium text-green-700 bg-green-50 p-2 rounded-lg border border-green-100 items-center w-max">
                                  <CheckCircle size={16} className="shrink-0 text-green-600"/> 
                                  Resolved
                                </div>
                                <div className="text-xs text-gray-400 mt-2 font-medium">
                                  {new Date(c.updatedAt).toLocaleDateString()}
                                </div>
                              </td>

                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </CardContent>
                  </Card>
                )}
              </div>
            )}

            {/* --- TAB 2: MINUTES ARCHIVE --- */}
            {activeTab === 'minutes' && (
              <div className="space-y-6">
                <div className="relative max-w-md">
                  <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" size={18} />
                  <Input 
                    type="text" 
                    placeholder="Search meeting minutes by title..." 
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    className="pl-10 border-gray-300 focus:border-blue-500 focus:ring-blue-500"
                  />
                </div>

                {filteredMinutes.length === 0 ? (
                  <div className="bg-white p-8 rounded-lg border border-gray-200 text-center text-gray-500 shadow-sm mt-4">
                    {searchQuery ? "No meeting minutes match your search." : "No meeting minutes have been uploaded yet."}
                  </div>
                ) : (
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 mt-4">
                    {filteredMinutes.map((minute) => (
                      <Card key={minute._id} className="shadow-sm border border-gray-100 hover:shadow-md transition-shadow group">
                        <CardContent className="p-5 flex items-start gap-4">
                          <div className="bg-red-50 p-3 rounded-lg text-red-500 shrink-0 group-hover:bg-red-100 transition-colors">
                            <FileText size={28} />
                          </div>
                          <div className="flex-1 min-w-0">
                            <h3 className="font-bold text-gray-900 truncate" title={minute.title}>{minute.title}</h3>
                            <p className="text-xs text-gray-500 mt-1">
                              {new Date(minute.createdAt).toLocaleDateString()}
                            </p>
                            <a 
                              href={`${API_URL}${minute.fileUrl}`} 
                              target="_blank" 
                              rel="noopener noreferrer"
                              className="inline-flex items-center gap-1 text-sm text-blue-600 font-medium mt-3 hover:underline"
                            >
                              <Download size={14} /> View Document
                            </a>
                          </div>
                        </CardContent>
                      </Card>
                    ))}
                  </div>
                )}
              </div>
            )}

          </div>
          <Footer />
        </main>
      </div>
    </div>
  );
}