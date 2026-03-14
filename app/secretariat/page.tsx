'use client';

import React, { useState, useEffect } from 'react';
import { useAuth } from '@/context/AuthContext';
import { useRouter } from 'next/navigation';
import TopNav from '@/components/layout/TopNav';
import SecretariatSidebar from '@/components/layout/SecretariatSidebar';
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Inbox, AlertTriangle, CheckCircle, Clock, ArrowRight, Flag } from 'lucide-react';
import Footer from '@/components/layout/Footer';

export default function SecretariatDashboard() {
  const { user, isLoading } = useAuth();
  const router = useRouter();

  const [stats, setStats] = useState({ total: 0, unassigned: 0, escalated: 0, resolved: 0 });
  const [escalatedCases, setEscalatedCases] = useState<any[]>([]);
  
  // NEW: Added 'category' to our state so we know exactly what is failing
  const [flaggedDepts, setFlaggedDepts] = useState<{department: string, category: string, count: number}[]>([]);

  useEffect(() => {
    if (!isLoading) {
      if (!user || (user.role !== 'Secretariat' && user.role !== 'Admin')) {
        router.push('/login');
      }
    }
  }, [user, isLoading, router]);

  useEffect(() => {
    const fetchAllCases = async () => {
      if (!user?.token) return;

      try {
        const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000';
        const res = await fetch(`${API_URL}/api/cases`, {
          headers: { Authorization: `Bearer ${user.token}` }
        });

        if (res.ok) {
          const cases = await res.json();

          setStats({
            total: cases.length,
            unassigned: cases.filter((c: any) => c.status === 'New').length,
            escalated: cases.filter((c: any) => c.status === 'Escalated').length,
            resolved: cases.filter((c: any) => c.status === 'Resolved').length,
          });

          setEscalatedCases(cases.filter((c: any) => c.status === 'Escalated'));

          // PERFECTED HOTSPOT LOGIC: Count by combining Department AND Category
          const hotspotCounts: Record<string, number> = {};
          cases.forEach((c: any) => {
            if (c.department && c.category) {
              const key = `${c.department}::${c.category}`; // e.g., "IT::Facilities"
              hotspotCounts[key] = (hotspotCounts[key] || 0) + 1;
            }
          });

          // Break the string back apart and filter for "5 or more"
          const flagged = Object.keys(hotspotCounts)
            .map(key => {
              const [dept, cat] = key.split('::');
              return { department: dept, category: cat, count: hotspotCounts[key] };
            })
            .filter(d => d.count >= 5) // STRICT MATCH: 5 or more of the exact same category
            .sort((a, b) => b.count - a.count);
            
          setFlaggedDepts(flagged);
        }
      } catch (error) {
        console.error("Failed to fetch cases", error);
      }
    };

    fetchAllCases();
  }, [user]);

  if (isLoading) return <div className="min-h-screen flex items-center justify-center text-indigo-600 font-bold">Loading Workspace...</div>;
  if (!user) return null;

  return (
    <div className="h-screen bg-gray-50 flex flex-col overflow-hidden">
      <TopNav />

      <div className="flex flex-1 overflow-hidden">
        <SecretariatSidebar />

        <main className="flex-1 py-4 px-12 pr-24 flex flex-col gap-4 overflow-hidden">
          
          <div className="shrink-0">
            <h1 className="text-2xl font-extrabold text-gray-900">Secretariat Overview</h1>
            <p className="text-gray-500 mt-1 text-sm">Monitor company-wide feedback and manage escalations.</p>
          </div>

          {/* Top Stats Row */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 shrink-0">
            <Card className="border-l-4 border-l-gray-500 shadow-sm">
              <CardContent className="p-4 flex items-center justify-between">
                <div>
                  <p className="text-xs font-medium text-gray-500">Total Cases</p>
                  <h3 className="text-2xl font-bold text-gray-900">{stats.total}</h3>
                </div>
                <div className="bg-gray-100 p-2 rounded-full text-gray-600"><Clock size={20} /></div>
              </CardContent>
            </Card>

            <Card className="border-l-4 border-l-indigo-500 shadow-sm">
              <CardContent className="p-4 flex items-center justify-between">
                <div>
                  <p className="text-xs font-medium text-gray-500">Unassigned (New)</p>
                  <h3 className="text-2xl font-bold text-indigo-600">{stats.unassigned}</h3>
                </div>
                <div className="bg-indigo-100 p-2 rounded-full text-indigo-600"><Inbox size={20} /></div>
              </CardContent>
            </Card>

            <Card className="border-l-4 border-l-red-500 shadow-sm bg-red-50/30">
              <CardContent className="p-4 flex items-center justify-between">
                <div>
                  <p className="text-xs font-medium text-red-600">Escalated (7-Day Rule)</p>
                  <h3 className="text-2xl font-bold text-red-700">{stats.escalated}</h3>
                </div>
                <div className="bg-red-100 p-2 rounded-full text-red-600"><AlertTriangle size={20} /></div>
              </CardContent>
            </Card>

            <Card className="border-l-4 border-l-green-500 shadow-sm">
              <CardContent className="p-4 flex items-center justify-between">
                <div>
                  <p className="text-xs font-medium text-gray-500">Resolved</p>
                  <h3 className="text-2xl font-bold text-gray-900">{stats.resolved}</h3>
                </div>
                <div className="bg-green-100 p-2 rounded-full text-green-600"><CheckCircle size={20} /></div>
              </CardContent>
            </Card>
          </div>

          {/* Middle Section */}
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-4 flex-1 min-h-0">
            
            {/* LEFT COLUMN AREA (Takes up 2/3 of the screen width) */}
            <div className="lg:col-span-2 flex flex-col gap-4 h-full overflow-hidden">
              
              {/* Box 1: Escalated Cases */}
              <Card className="shadow-sm border border-red-100 flex flex-col flex-1 min-h-0 overflow-hidden">
                <CardHeader className="bg-red-50/50 border-b border-red-100 py-3 shrink-0">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <div className="bg-red-100 p-1.5 rounded-md text-red-600">
                        <AlertTriangle size={18} />
                      </div>
                      <CardTitle className="text-lg text-red-800">Requires Immediate Attention</CardTitle>
                    </div>
                  </div>
                </CardHeader>
                <CardContent className="p-0 overflow-y-auto flex-grow">
                  {escalatedCases.length === 0 ? (
                    <div className="p-8 text-center text-gray-500">
                      Excellent. No cases have breached the 7-day SLA.
                    </div>
                  ) : (
                    <table className="w-full text-left border-collapse">
                      <thead>
                        <tr className="bg-gray-50 border-b border-gray-200">
                          <th className="py-2 px-4 text-xs font-semibold text-gray-600">Tracking ID</th>
                          <th className="py-2 px-4 text-xs font-semibold text-gray-600">Department</th>
                          <th className="py-2 px-4 text-xs font-semibold text-gray-600">Severity</th>
                          <th className="py-2 px-4 text-xs font-semibold text-gray-600">Action</th>
                        </tr>
                      </thead>
                      <tbody>
                        {escalatedCases.map((c) => (
                          <tr key={c._id} className="border-b border-gray-100 hover:bg-red-50/30">
                            <td className="py-2.5 px-4 text-sm font-bold text-gray-900">{c.trackingId}</td>
                            <td className="py-2.5 px-4 text-sm text-gray-700">{c.department}</td>
                            <td className="py-2.5 px-4 text-sm font-medium text-red-600">{c.severity}</td>
                            <td className="py-2.5 px-4 text-sm">
                              <Button onClick={() => router.push('/secretariat/inbox')} size="sm" variant="outline" className="h-7 text-xs border-red-200 text-red-700 hover:bg-red-50">
                                Review
                              </Button>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  )}
                </CardContent>
              </Card>

              {/* Box 2: Flagged Departments Detailed List */}
              <Card className="shadow-sm border border-orange-200 flex flex-col flex-1 min-h-0 overflow-hidden">
                <CardHeader className="bg-orange-50/80 border-b border-orange-100 py-3 shrink-0">
                  <CardTitle className="text-sm text-orange-800 flex items-center gap-2">
                    <Flag size={16} /> Targeted Hotspot Alerts (5+ Similar Cases)
                  </CardTitle>
                </CardHeader>
                <CardContent className="p-0 overflow-y-auto flex-grow">
                  {flaggedDepts.length === 0 ? (
                    <div className="p-6 text-center text-sm text-gray-500 italic">
                      No departments have exceeded the 5-case threshold for a specific category.
                    </div>
                  ) : (
                    <table className="w-full text-left border-collapse">
                        <thead>
                        <tr className="bg-orange-50/50 border-b border-orange-100">
                            <th className="py-2 px-4 text-xs font-semibold text-orange-800">Department & Category Failure</th>
                            <th className="py-2 px-4 text-xs font-semibold text-orange-800 text-right">Total Cases Flagged</th>
                        </tr>
                        </thead>
                        <tbody>
                        {flaggedDepts.map((d, index) => (
                            <tr key={`${d.department}-${d.category}`} className={`border-b border-orange-50 hover:bg-orange-50/50 ${index === 0 ? 'bg-orange-50' : ''}`}>
                            <td className="py-3 px-4 text-sm font-bold text-gray-800 flex flex-col">
                              {d.department}
                              {/* NEW: Explicitly show which category caused the flag */}
                              <span className="text-xs font-medium text-orange-700 bg-orange-100 w-max px-2 py-0.5 rounded mt-1">
                                Repeating Issue: {d.category}
                              </span>
                            </td>
                            <td className="py-3 px-4 text-right align-top">
                                <span className="text-xs font-bold text-white bg-orange-500 px-3 py-1 rounded-full animate-pulse shadow-sm inline-block">
                                {d.count} Active Cases
                                </span>
                            </td>
                            </tr>
                        ))}
                        </tbody>
                    </table>
                  )}
                </CardContent>
              </Card>

            </div>

            {/* RIGHT COLUMN AREA (Takes up 1/3 of the screen width) */}
            <div className="flex flex-col gap-4 overflow-hidden h-full">
              
              <Card className="border-l-4 border-l-orange-500 shadow-sm shrink-0">
                <CardContent className="p-4 flex items-center justify-between">
                  <div>
                    <p className="text-xs font-medium text-gray-500">Flagged Depts</p>
                    <h3 className="text-2xl font-bold text-orange-600">{flaggedDepts.length}</h3>
                  </div>
                  <div className="bg-orange-100 p-2 rounded-full text-orange-600"><Flag size={20} /></div>
                </CardContent>
              </Card>

              {/* Quick Actions Panel */}
              <Card className="shadow-sm border border-gray-100 flex flex-col flex-1 min-h-0 overflow-hidden">
                <CardHeader className="bg-gray-50/50 border-b border-gray-100 py-3 shrink-0">
                  <CardTitle className="text-lg text-gray-800">Management Actions</CardTitle>
                </CardHeader>
                <CardContent className="p-4 flex flex-col gap-4 overflow-y-auto">
                  <div className="bg-indigo-50 border border-indigo-100 p-4 rounded-lg">
                    <h4 className="font-bold text-indigo-800 text-sm mb-1">Assign Cases</h4>
                    <p className="text-xs text-indigo-600/80 mb-3">You have {stats.unassigned} cases waiting to be routed to a manager.</p>
                    <Button onClick={() => router.push('/secretariat/inbox')} size="sm" className="w-full bg-indigo-600 hover:bg-indigo-700">
                      Open Inbox <ArrowRight size={14} className="ml-1" />
                    </Button>
                  </div>

                  <div className="bg-white border border-gray-200 p-4 rounded-lg">
                    <h4 className="font-bold text-gray-800 text-sm mb-1">Company Polls</h4>
                    <p className="text-xs text-gray-500 mb-3">Create new polls to gather staff feedback dynamically.</p>
                    <Button onClick={() => router.push('/secretariat/polls')} size="sm" variant="outline" className="w-full border-indigo-200 text-indigo-700 hover:bg-indigo-50">
                      Manage Polls
                    </Button>
                  </div>
                </CardContent>
              </Card>

            </div>

          </div>
          <Footer />
        </main>
      </div>
    </div>
  );
}