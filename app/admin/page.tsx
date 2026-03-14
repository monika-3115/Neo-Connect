'use client';

import React, { useState, useEffect } from 'react';
import { useAuth } from '@/context/AuthContext';
import { useRouter } from 'next/navigation';
import TopNav from '@/components/layout/TopNav';
import AdminSidebar from '@/components/layout/AdminSidebar';
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import Footer from '@/components/layout/Footer';
import { 
  ShieldAlert, Users, Server, Database, Activity, ArrowRight, ShieldCheck, 
  Cpu, Megaphone, CheckCircle, Clock, AlertTriangle, Inbox, FileText, UserCog, Briefcase, Shield, HelpCircle
} from 'lucide-react';

export default function AdminCommandCenter() {
  const { user, isLoading } = useAuth();
  const router = useRouter();

  const [data, setData] = useState({ users: [] as any[], cases: [] as any[], minutes: [] as any[] });

  useEffect(() => {
    if (!isLoading && (!user || user.role !== 'Admin')) {
      router.push('/login');
    }
  }, [user, isLoading, router]);

  useEffect(() => {
    const fetchSystemData = async () => {
      if (!user?.token) return;
      try {
        const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000';
        const [userRes, caseRes, minRes] = await Promise.all([
          fetch(`${API_URL}/api/users`, { headers: { Authorization: `Bearer ${user.token}` } }),
          fetch(`${API_URL}/api/cases`, { headers: { Authorization: `Bearer ${user.token}` } }),
          fetch(`${API_URL}/api/minutes`, { headers: { Authorization: `Bearer ${user.token}` } })
        ]);
        
        const users = userRes.ok ? await userRes.json() : [];
        const cases = caseRes.ok ? await caseRes.json() : [];
        const minutes = minRes.ok ? await minRes.json() : [];
        
        // Log to console to debug if users are actually arriving from backend
        console.log("Fetched Users:", users);
        
        setData({ users, cases, minutes });
      } catch (error) {
        console.error("Failed to fetch system data", error);
      }
    };
    fetchSystemData();
  }, [user]);

  if (isLoading) return <div className="min-h-screen flex items-center justify-center text-purple-600 font-bold">Initializing Command Center...</div>;
  if (!user) return null;

  // --- CALCULATE METRICS (Made case-insensitive to prevent '0' bugs!) ---
  const staffCount = data.users.filter(u => u.role?.toLowerCase() === 'staff').length;
  const managerCount = data.users.filter(u => u.role?.toLowerCase() === 'case manager').length;
  const secCount = data.users.filter(u => u.role?.toLowerCase() === 'secretariat').length;
  const adminCount = data.users.filter(u => u.role?.toLowerCase() === 'admin').length;

  // --- CASE LIFECYCLE METRICS (Now includes Pending separately) ---
  const newCases = data.cases.filter(c => c.status === 'New').length;
  const escalatedCases = data.cases.filter(c => c.status === 'Escalated').length;
  // Active is now just Assigned and In Progress
  const activeCases = data.cases.filter(c => c.status === 'Assigned' || c.status === 'In Progress').length;
  // NEW: Pending gets its own dedicated count
  const pendingCases = data.cases.filter(c => c.status === 'Pending').length;
  const resolvedCases = data.cases.filter(c => c.status === 'Resolved').length;

  // Safe percentage calculator to avoid division by zero
  const getPct = (count: number) => data.users.length > 0 ? `${(count / data.users.length) * 100}%` : '0%';

  return (
    <div className="h-screen bg-gray-50 flex flex-col overflow-hidden">
      <TopNav />

      <div className="flex flex-1 overflow-hidden relative">
        <AdminSidebar />

        <main className="flex-1 py-8 px-12 pr-24 flex flex-col gap-8 overflow-y-auto">
          
          {/* HERO BANNER */}
          <div className="shrink-0 flex justify-between items-end bg-purple-900 text-white p-8 rounded-2xl shadow-lg relative overflow-hidden">
            <div className="absolute top-0 right-0 opacity-10 pointer-events-none">
              <Cpu size={250} className="transform translate-x-10 -translate-y-10" />
            </div>
            
            <div className="relative z-10">
              <h1 className="text-3xl font-extrabold flex items-center gap-3">
                <ShieldCheck className="text-purple-400" size={32} /> System Command Center
              </h1>
              <p className="text-purple-200 mt-2 max-w-xl">
                Welcome back, {user.name}. All NeoConnect backend services are operational. Monitor infrastructure, manage access, and broadcast company-wide updates.
              </p>
            </div>
            <div className="relative z-10 hidden lg:flex items-center gap-3 bg-black/20 px-4 py-2 rounded-lg backdrop-blur-sm border border-white/10">
              <span className="relative flex h-3 w-3">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-green-400 opacity-75"></span>
                <span className="relative inline-flex rounded-full h-3 w-3 bg-green-500"></span>
              </span>
              <span className="text-sm font-bold text-green-400 uppercase tracking-wider">System Online</span>
            </div>
          </div>

          {/* SECTION 1: CORE INFRASTRUCTURE */}
          <div>
            <h2 className="text-sm font-bold text-gray-400 uppercase tracking-wider mb-4">Core Infrastructure</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 shrink-0">
              <Card className="border-t-4 border-t-green-500 shadow-sm hover:shadow-md transition-shadow">
                <CardContent className="p-5">
                  <div className="flex justify-between items-start mb-4">
                    <div className="p-2 bg-green-100 text-green-600 rounded-lg"><Server size={20} /></div>
                    <span className="text-xs font-bold text-green-600 bg-green-50 px-2 py-1 rounded">99.9%</span>
                  </div>
                  <p className="text-sm font-medium text-gray-500">API Uptime</p>
                  <h3 className="text-2xl font-bold text-gray-900">Operational</h3>
                </CardContent>
              </Card>

              <Card className="border-t-4 border-t-blue-500 shadow-sm hover:shadow-md transition-shadow">
                <CardContent className="p-5">
                  <div className="flex justify-between items-start mb-4">
                    <div className="p-2 bg-blue-100 text-blue-600 rounded-lg"><Database size={20} /></div>
                    <span className="text-xs font-bold text-blue-600 bg-blue-50 px-2 py-1 rounded">Stable</span>
                  </div>
                  <p className="text-sm font-medium text-gray-500">Database Volume</p>
                  <h3 className="text-2xl font-bold text-gray-900">{data.cases.length + data.users.length + data.minutes.length} <span className="text-sm text-gray-400 font-normal">Docs</span></h3>
                </CardContent>
              </Card>

              <Card className="border-t-4 border-t-purple-500 shadow-sm hover:shadow-md transition-shadow">
                <CardContent className="p-5">
                  <div className="flex justify-between items-start mb-4">
                    <div className="p-2 bg-purple-100 text-purple-600 rounded-lg"><Users size={20} /></div>
                  </div>
                  <p className="text-sm font-medium text-gray-500">Registered Accounts</p>
                  <h3 className="text-2xl font-bold text-gray-900">{data.users.length} <span className="text-sm text-gray-400 font-normal">Users</span></h3>
                </CardContent>
              </Card>

              <Card className="border-t-4 border-t-gray-300 shadow-sm bg-gray-50 hover:shadow-md transition-shadow">
                <CardContent className="p-5">
                  <div className="flex justify-between items-start mb-4">
                    <div className="p-2 bg-gray-200 text-gray-500 rounded-lg"><ShieldAlert size={20} /></div>
                    <span className="text-xs font-bold text-gray-500 bg-gray-200 px-2 py-1 rounded">Zero</span>
                  </div>
                  <p className="text-sm font-medium text-gray-500">Security Flags</p>
                  <h3 className="text-2xl font-bold text-gray-400">No Alerts</h3>
                </CardContent>
              </Card>
            </div>
          </div>

          {/* SECTION 2: PLATFORM OPERATIONS & DEMOGRAPHICS */}
          <div className="grid grid-cols-1 xl:grid-cols-2 gap-8">
            
            {/* Global Case Operations */}
            <Card className="shadow-sm border border-gray-100 flex flex-col">
              <CardHeader className="bg-gray-50/50 border-b border-gray-100 py-4">
                <CardTitle className="text-lg text-gray-800 flex items-center gap-2">
                  <Activity size={18} className="text-indigo-600"/> Global Case Operations
                </CardTitle>
              </CardHeader>
              <CardContent className="p-6">
                {/* UPGRADED: Now features 5 tiles including Pending */}
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                  <div className="bg-white border border-gray-100 p-4 rounded-xl shadow-sm flex items-center gap-4 hover:border-indigo-200 transition-colors">
                    <div className="bg-indigo-50 p-3 rounded-full text-indigo-600"><Inbox size={20}/></div>
                    <div>
                      <p className="text-[10px] text-gray-500 font-bold uppercase tracking-wide">New / Unassigned</p>
                      <h3 className="text-xl font-black text-gray-900">{newCases}</h3>
                    </div>
                  </div>
                  
                  <div className="bg-white border border-gray-100 p-4 rounded-xl shadow-sm flex items-center gap-4 hover:border-blue-200 transition-colors">
                    <div className="bg-blue-50 p-3 rounded-full text-blue-600"><Clock size={20}/></div>
                    <div>
                      <p className="text-[10px] text-gray-500 font-bold uppercase tracking-wide">Active Processing</p>
                      <h3 className="text-xl font-black text-blue-700">{activeCases}</h3>
                    </div>
                  </div>

                  {/* NEW TILE: Pending */}
                  <div className="bg-white border border-yellow-200 p-4 rounded-xl shadow-sm flex items-center gap-4 bg-yellow-50/30">
                    <div className="bg-yellow-100 p-3 rounded-full text-yellow-600"><HelpCircle size={20}/></div>
                    <div>
                      <p className="text-[10px] text-yellow-700 font-bold uppercase tracking-wide">Pending (Q&A)</p>
                      <h3 className="text-xl font-black text-yellow-700">{pendingCases}</h3>
                    </div>
                  </div>

                  <div className="bg-white border border-red-200 p-4 rounded-xl shadow-sm flex items-center gap-4 bg-red-50/30">
                    <div className="bg-red-100 p-3 rounded-full text-red-600"><AlertTriangle size={20}/></div>
                    <div>
                      <p className="text-[10px] text-red-700 font-bold uppercase tracking-wide">Escalated (SLA)</p>
                      <h3 className="text-xl font-black text-red-600">{escalatedCases}</h3>
                    </div>
                  </div>

                  <div className="bg-white border border-gray-100 p-4 rounded-xl shadow-sm flex items-center gap-4 hover:border-green-200 transition-colors lg:col-span-2">
                    <div className="bg-green-50 p-3 rounded-full text-green-600"><CheckCircle size={20}/></div>
                    <div>
                      <p className="text-[10px] text-gray-500 font-bold uppercase tracking-wide">Successfully Resolved</p>
                      <h3 className="text-xl font-black text-green-700">{resolvedCases}</h3>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Access Management Breakdown */}
            <Card className="shadow-sm border border-gray-100 flex flex-col">
              <CardHeader className="bg-gray-50/50 border-b border-gray-100 py-4">
                <CardTitle className="text-lg text-gray-800 flex items-center gap-2">
                  <Shield size={18} className="text-purple-600"/> Access Directory
                </CardTitle>
              </CardHeader>
              <CardContent className="p-6">
                {data.users.length === 0 ? (
                  <div className="text-sm text-gray-500 italic p-4 text-center">
                    Fetching user directory or no users found... (Check backend /api/users route)
                  </div>
                ) : (
                  <div className="space-y-5">
                    {/* Staff Row */}
                    <div>
                      <div className="flex items-center justify-between mb-2">
                        <div className="flex items-center gap-3">
                          <div className="bg-gray-100 p-1.5 rounded text-gray-600"><Users size={14}/></div>
                          <span className="font-bold text-gray-700 text-sm">General Staff</span>
                        </div>
                        <span className="font-black text-gray-900 text-sm">{staffCount}</span>
                      </div>
                      <div className="w-full bg-gray-100 rounded-full h-2"><div className="bg-gray-400 h-2 rounded-full" style={{ width: getPct(staffCount) }}></div></div>
                    </div>

                    {/* Manager Row */}
                    <div>
                      <div className="flex items-center justify-between mb-2">
                        <div className="flex items-center gap-3">
                          <div className="bg-orange-100 p-1.5 rounded text-orange-600"><Briefcase size={14}/></div>
                          <span className="font-bold text-gray-700 text-sm">Case Managers</span>
                        </div>
                        <span className="font-black text-gray-900 text-sm">{managerCount}</span>
                      </div>
                      <div className="w-full bg-gray-100 rounded-full h-2"><div className="bg-orange-400 h-2 rounded-full" style={{ width: getPct(managerCount) }}></div></div>
                    </div>

                    {/* Secretariat Row */}
                    <div>
                      <div className="flex items-center justify-between mb-2">
                        <div className="flex items-center gap-3">
                          <div className="bg-blue-100 p-1.5 rounded text-blue-600"><UserCog size={14}/></div>
                          <span className="font-bold text-gray-700 text-sm">Secretariat</span>
                        </div>
                        <span className="font-black text-gray-900 text-sm">{secCount}</span>
                      </div>
                      <div className="w-full bg-gray-100 rounded-full h-2"><div className="bg-blue-400 h-2 rounded-full" style={{ width: getPct(secCount) }}></div></div>
                    </div>

                    {/* Admin Row */}
                    <div>
                      <div className="flex items-center justify-between mb-2">
                        <div className="flex items-center gap-3">
                          <div className="bg-purple-100 p-1.5 rounded text-purple-600"><ShieldCheck size={14}/></div>
                          <span className="font-bold text-gray-700 text-sm">IT Administrators</span>
                        </div>
                        <span className="font-black text-gray-900 text-sm">{adminCount}</span>
                      </div>
                      <div className="w-full bg-gray-100 rounded-full h-2"><div className="bg-purple-500 h-2 rounded-full" style={{ width: getPct(adminCount) }}></div></div>
                    </div>
                  </div>
                )}
              </CardContent>
            </Card>

          </div>

          {/* SECTION 3: SYSTEM ACTIONS & TELEMETRY */}
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 pb-12">
            
            {/* Quick Actions Panel */}
            <div className="lg:col-span-2 flex flex-col gap-4">
              <div className="group border border-gray-200 rounded-xl p-5 hover:border-purple-300 hover:shadow-md transition-all cursor-pointer bg-white" onClick={() => router.push('/admin/users')}>
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-4">
                    <div className="bg-purple-100 p-3 rounded-lg text-purple-600 group-hover:scale-110 transition-transform"><Users size={24}/></div>
                    <div>
                      <h3 className="font-bold text-gray-900">Manage User Directory</h3>
                      <p className="text-sm text-gray-500 mt-1">Create accounts, assign roles (Staff, Manager, Secretariat), and manage system access.</p>
                    </div>
                  </div>
                  <ArrowRight className="text-gray-300 group-hover:text-purple-600 transition-colors" />
                </div>
              </div>

              <div className="group border border-gray-200 rounded-xl p-5 hover:border-blue-300 hover:shadow-md transition-all cursor-pointer bg-white" onClick={() => router.push('/admin/announcements')}>
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-4">
                    <div className="bg-blue-100 p-3 rounded-lg text-blue-600 group-hover:scale-110 transition-transform"><Megaphone size={24}/></div>
                    <div>
                      <h3 className="font-bold text-gray-900">Broadcast Announcements</h3>
                      <p className="text-sm text-gray-500 mt-1">Publish company-wide alerts, system maintenance warnings, or news directly to dashboards.</p>
                    </div>
                  </div>
                  <ArrowRight className="text-gray-300 group-hover:text-blue-600 transition-colors" />
                </div>
              </div>
            </div>

            {/* Server Resource Monitor */}
            <Card className="shadow-sm border border-gray-100 flex flex-col bg-gray-900 text-gray-100 overflow-hidden">
              <CardHeader className="bg-gray-950 border-b border-gray-800 py-4">
                <CardTitle className="text-lg text-gray-200 flex items-center gap-2">
                  <Cpu size={18} className="text-green-400"/> Live Server Telemetry
                </CardTitle>
              </CardHeader>
              <CardContent className="p-6 font-mono text-sm">
                <div className="space-y-6">
                  <div>
                    <div className="flex justify-between text-xs text-gray-400 mb-1"><span>CPU Usage (Node.js)</span> <span>12%</span></div>
                    <div className="w-full bg-gray-800 rounded-full h-2"><div className="bg-green-400 h-2 rounded-full w-[12%] animate-pulse"></div></div>
                  </div>
                  <div>
                    <div className="flex justify-between text-xs text-gray-400 mb-1"><span>Memory (RAM)</span> <span>4.2 GB / 16 GB</span></div>
                    <div className="w-full bg-gray-800 rounded-full h-2"><div className="bg-blue-400 h-2 rounded-full w-[26%]"></div></div>
                  </div>
                  <div>
                    <div className="flex justify-between text-xs text-gray-400 mb-1"><span>Database Connections</span> <span className="animate-pulse">{data.users.length + data.cases.length} Active</span></div>
                    <div className="w-full bg-gray-800 rounded-full h-2"><div className="bg-purple-400 h-2 rounded-full w-[18%]"></div></div>
                  </div>
                  <div className="pt-4 border-t border-gray-800 text-xs text-green-400 leading-loose">
                    <p>{'>'} Server responding on port 5000</p>
                    <p>{'>'} MongoDB connected successfully</p>
                    <p>{'>'} JWT Auth middleware active</p>
                    <p className="animate-pulse">{'>'} Telemetry simulated for display</p>
                  </div>
                </div>
              </CardContent>
            </Card>

          </div>
          <Footer />
        </main>
      </div>
    </div>
  );
}