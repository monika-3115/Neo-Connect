'use client';

import React, { useState, useEffect } from 'react';
import { useAuth } from '@/context/AuthContext';
import { useRouter } from 'next/navigation';
import StaffSidebar from '@/components/layout/StaffSidebar';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { FileText, CheckCircle, Clock, AlertCircle, ArrowRight, History, BarChart2 } from 'lucide-react';
import TopNav from '@/components/layout/TopNav';
import Footer from '@/components/layout/Footer';

export default function StaffDashboard() {
  const { user, logout, isLoading } = useAuth();
  const router = useRouter();

  // Make sure polls is included in the state!
  const [stats, setStats] = useState({ total: 0, new: 0, inProgress: 0, resolved: 0, polls: 0 });
  const [yearlyData, setYearlyData] = useState<any[]>([]);

  useEffect(() => {
    if (!isLoading && (!user || user.role !== 'Staff')) router.push('/login');
  }, [user, isLoading, router]);

  useEffect(() => {
    const fetchDashboardData = async () => {
      if (!user?.token) return;
      const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000';
      try {
        const caseRes = await fetch(`${API_URL}/api/cases`, {
          headers: { Authorization: `Bearer ${user.token}` }
        });
        const pollRes = await fetch(`${API_URL}/api/polls`, {
          headers: { Authorization: `Bearer ${user.token}` }
        });

        if (caseRes.ok && pollRes.ok) {
          const cases = await caseRes.json();
          const polls = await pollRes.json();

          setStats({
            total: cases.length,
            new: cases.filter((c: any) => c.status === 'New').length,
            inProgress: cases.filter((c: any) => c.status === 'Assigned' || c.status === 'In Progress').length,
            resolved: cases.filter((c: any) => c.status === 'Resolved').length,
            polls: polls.length // Track active polls
          });

          const currentYear = new Date().getFullYear();
          const past5Years = [currentYear, currentYear - 1, currentYear - 2, currentYear - 3, currentYear - 4];
          
          const yStats = past5Years.map(year => {
            const yearCases = cases.filter((c: any) => new Date(c.createdAt).getFullYear() === year);
            return {
              year,
              total: yearCases.length,
              resolved: yearCases.filter((c: any) => c.status === 'Resolved').length,
              pending: yearCases.filter((c: any) => c.status !== 'Resolved').length
            };
          });
          setYearlyData(yStats);
        }
      } catch (error) {
        console.error("Failed to fetch dashboard data", error);
      }
    };

    fetchDashboardData();
  }, [user]);

  if (isLoading) return <div className="min-h-screen flex items-center justify-center text-blue-600 font-bold">Loading Dashboard...</div>;
  if (!user) return null;

  return (
    <div className="h-screen bg-gray-50 flex flex-col overflow-hidden">
      
      <TopNav />
      <div className="flex flex-1 overflow-hidden">
      <StaffSidebar />

      {/* Changed to flex flex-col, overflow-hidden, and tighter padding */}
      <main className="flex-1 py-4 px-12 pr-24 flex flex-col gap-4 overflow-hidden">
        
        {/* Header - Tightened margins */}
        <div className="shrink-0">
          <h1 className="text-2xl font-extrabold text-gray-900">Your Overview</h1>
          <p className="text-gray-500 mt-1 text-sm">Track your feedback and participate in company decisions.</p>
        </div>

        {/* Top Stats Row - Tightened padding */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 shrink-0">
          <Card className="border-l-4 border-l-blue-500 shadow-sm">
            <CardContent className="p-4 flex items-center justify-between">
              <div>
                <p className="text-xs font-medium text-gray-500">Total Submissions</p>
                <h3 className="text-2xl font-bold text-gray-900">{stats.total}</h3>
              </div>
              <div className="bg-blue-100 p-2 rounded-full text-blue-600"><FileText size={20} /></div>
            </CardContent>
          </Card>

          <Card className="border-l-4 border-l-yellow-500 shadow-sm">
            <CardContent className="p-4 flex items-center justify-between">
              <div>
                <p className="text-xs font-medium text-gray-500">New / Pending</p>
                <h3 className="text-2xl font-bold text-gray-900">{stats.new}</h3>
              </div>
              <div className="bg-yellow-100 p-2 rounded-full text-yellow-600"><AlertCircle size={20} /></div>
            </CardContent>
          </Card>

          <Card className="border-l-4 border-l-purple-500 shadow-sm">
            <CardContent className="p-4 flex items-center justify-between">
              <div>
                <p className="text-xs font-medium text-gray-500">In Progress</p>
                <h3 className="text-2xl font-bold text-gray-900">{stats.inProgress}</h3>
              </div>
              <div className="bg-purple-100 p-2 rounded-full text-purple-600"><Clock size={20} /></div>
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

        {/* Middle Section: History & Trends - Uses flex-1 to fill middle space */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 flex-1 min-h-0">
          
          <Card className="shadow-sm border border-gray-100 flex flex-col h-full overflow-hidden">
            <CardHeader className="bg-gray-50/50 border-b border-gray-100 py-3 shrink-0">
              <div className="flex items-center gap-2">
                <div className="bg-blue-100 p-1.5 rounded-md text-blue-600">
                  <History size={18} />
                </div>
                <CardTitle className="text-lg text-gray-800">Submission History</CardTitle>
              </div>
            </CardHeader>
            <CardContent className="p-4 flex-grow flex flex-col justify-between overflow-y-auto">
              <div className="text-sm text-gray-600 space-y-3">
                <p>
                  Access your complete ledger of raised issues, complaints, and feedback. Here you can track the real-time status updates from Case Managers, review the attachments you provided, and hide older, resolved tickets from your primary view.
                </p>
                <p>
                  If you need to raise a new issue anonymously, you can do so directly from your History dashboard.
                </p>
              </div>
              <Button onClick={() => router.push('/my-cases')} className="bg-blue-600 hover:bg-blue-700 w-full sm:w-auto self-start flex items-center gap-2 h-9 mt-4">
                Open Full History <ArrowRight size={16} />
              </Button>
            </CardContent>
          </Card>

          <Card className="shadow-sm border border-gray-100 flex flex-col h-full overflow-hidden">
            <CardHeader className="bg-gray-50/50 border-b border-gray-100 py-3 shrink-0">
              <CardTitle className="text-lg text-gray-800">5-Year Trends</CardTitle>
              <CardDescription className="text-xs">A breakdown of your activity over the last five years.</CardDescription>
            </CardHeader>
            <CardContent className="p-0 overflow-y-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="bg-gray-50 border-b border-gray-200">
                    <th className="py-2 px-4 text-xs font-semibold text-gray-600">Year</th>
                    <th className="py-2 px-4 text-xs font-semibold text-gray-600">Total Cases</th>
                    <th className="py-2 px-4 text-xs font-semibold text-gray-600">Resolved</th>
                    <th className="py-2 px-4 text-xs font-semibold text-gray-600">Pending</th>
                  </tr>
                </thead>
                <tbody>
                  {yearlyData.map((row, index) => (
                    <tr key={row.year} className={`border-b border-gray-100 hover:bg-gray-50 ${index === 0 ? 'bg-blue-50/20' : ''}`}>
                      <td className="py-2.5 px-4 text-sm font-medium text-gray-900">
                        {row.year} {index === 0 && <span className="text-[10px] text-blue-600 font-bold ml-1">(Current)</span>}
                      </td>
                      <td className="py-2.5 px-4 text-sm text-gray-700 font-semibold">{row.total}</td>
                      <td className="py-2.5 px-4 text-sm text-green-600 font-medium">{row.resolved}</td>
                      <td className="py-2.5 px-4 text-sm text-yellow-600 font-medium">{row.pending}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </CardContent>
          </Card>

        </div>

        {/* Bottom Section: Raise Issue & Polls - Fixed height, won't shrink further */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 shrink-0 pb-2">
          
          <Card className="shadow-sm border border-gray-100 bg-gradient-to-br from-white to-blue-50">
            <CardContent className="p-4 flex flex-col justify-center h-full">
              <h3 className="text-lg font-bold text-blue-800 mb-1">Need to raise an issue?</h3>
              <p className="text-gray-600 text-sm mb-3">Submit complaints securely, with the option to remain completely anonymous. Track your case from submission to resolution.</p>
              <Button onClick={() => router.push('/my-cases')} size="sm" className="bg-blue-600 hover:bg-blue-700 w-max">
                Go to My Cases & Submit
              </Button>
            </CardContent>
          </Card>

          <Card className="shadow-sm border border-gray-100">
            <CardContent className="p-4 flex items-center gap-4 h-full">
               <div className="bg-indigo-100 p-3 rounded-full text-indigo-600 shrink-0"><BarChart2 size={24} /></div>
               <div>
                 <h3 className="text-lg font-bold text-gray-900 mb-1">Company Polls</h3>
                 <p className="text-gray-600 text-sm mb-3">There are <strong className="text-indigo-600">{stats.polls} active polls</strong> waiting for your input.</p>
                 <Button onClick={() => router.push('/polls')} size="sm" variant="outline" className="border-indigo-600 text-indigo-600 hover:bg-indigo-50">
                   View & Vote
                 </Button>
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