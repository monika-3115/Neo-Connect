'use client';

import React, { useState, useEffect } from 'react';
import { useAuth } from '@/context/AuthContext';
import { useRouter } from 'next/navigation';
import TopNav from '@/components/layout/TopNav';
import StaffSidebar from '@/components/layout/StaffSidebar';
import SecretariatSidebar from '@/components/layout/SecretariatSidebar';
import ManagerSidebar from '@/components/layout/ManagerSidebar';
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Inbox, MessageCircle, Send, X, CheckCircle, AlertCircle, Paperclip, AlertTriangle } from 'lucide-react';
import Footer from '@/components/layout/Footer';

export default function StaffCasesPage() {
  const { user, isLoading } = useAuth();
  const router = useRouter();

  const [myCases, setMyCases] = useState<any[]>([]);
  const [selectedCase, setSelectedCase] = useState<any | null>(null);
  const [isQAOpen, setIsQAOpen] = useState(false);
  const [newMessage, setNewMessage] = useState('');

  useEffect(() => {
    if (!isLoading && !user) router.push('/login');
  }, [user, isLoading, router]);


  useEffect(() => {
    const fetchMyCases = async () => {
      if (!user?.token) return;
      try {
        const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000';
        const res = await fetch(`${API_URL}/api/cases/mycases`, {
          headers: { Authorization: `Bearer ${user.token}` }
        });
        if (res.ok) {
          setMyCases(await res.json());
        }
      } catch (error) {
        console.error("Failed to fetch my cases", error);
      }
    };
    fetchMyCases();
  }, [user]);

  const handleSendMessage = async () => {
    if (!newMessage.trim() || !selectedCase) return;
    
    try {
      const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000';
      const res = await fetch(`${API_URL}/api/cases/${selectedCase._id}/message`, {
        method: 'POST',
        headers: { 
          'Content-Type': 'application/json',
          Authorization: `Bearer ${user?.token}` 
        },
        body: JSON.stringify({ text: newMessage, sender: 'Staff' })
      });

      if (res.ok) {
        const updatedCase = await res.json();
        setMyCases(prev => prev.map(c => c._id === selectedCase._id ? updatedCase : c));
        setSelectedCase(updatedCase);
        setNewMessage('');
      }
    } catch (error) {
      console.error("Failed to send message", error);
    }
  };

  if (isLoading) return <div className="min-h-screen flex items-center justify-center text-blue-600 font-bold">Loading My Cases...</div>;
  if (!user) return null;

  let Sidebar = StaffSidebar;
  if (user.role === 'Secretariat' || user.role === 'Admin') Sidebar = SecretariatSidebar;
  else if (user.role === 'Case Manager') Sidebar = ManagerSidebar;

  return (
    <div className="h-screen bg-gray-50 flex flex-col overflow-hidden">
      <TopNav />

      <div className="flex flex-1 overflow-hidden">
        <Sidebar />

        <main className="flex-1 py-8 px-12 pr-24 flex flex-col gap-6 overflow-hidden">
          
          <div className="shrink-0">
            <h1 className="text-3xl font-extrabold text-gray-900 flex items-center gap-3">
              <Inbox className="text-blue-600" size={32} /> My Submissions
            </h1>
            <p className="text-gray-500 mt-2">Track the progress of your feedback and respond to Case Managers.</p>
          </div>

          <Card className="shadow-sm border border-gray-100 flex-1 flex flex-col overflow-hidden">
            <CardHeader className="bg-gray-50/50 border-b border-gray-100 py-4 shrink-0">
              <CardTitle className="text-lg text-gray-800">Submitted Complaints & Feedback</CardTitle>
            </CardHeader>
            <CardContent className="p-0 overflow-y-auto flex-1 relative">
              {myCases.length === 0 ? (
                <div className="p-12 text-center text-gray-500">You haven't submitted any cases yet.</div>
              ) : (
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="bg-gray-100 border-b border-gray-200 sticky top-0 z-10">
                      <th className="py-3 px-6 text-xs font-semibold text-gray-600 uppercase">Tracking ID</th>
                      <th className="py-3 px-6 text-xs font-semibold text-gray-600 uppercase">Details</th>
                      <th className="py-3 px-6 text-xs font-semibold text-gray-600 uppercase">Status</th>
                      <th className="py-3 px-6 text-xs font-semibold text-gray-600 uppercase text-right">Action</th>
                    </tr>
                  </thead>
                  <tbody>
                    {myCases.map((c) => (
                      <tr key={c._id} className={`border-b border-gray-100 transition-colors ${c.status === 'Pending' ? 'bg-yellow-50/50' : 'hover:bg-gray-50'}`}>
                        <td className="py-4 px-6 font-bold text-gray-900">
                          {c.trackingId}
                          {c.attachmentUrl && (
                            <span title="Has Attachment" className="inline ml-2">
                              <Paperclip size={14} className="text-gray-400 inline" />
                            </span>
                          )}
                        </td>
                        <td className="py-4 px-6">
                          <div className="text-sm font-medium text-gray-900">{c.category} • {c.department}</div>
                          <div className="text-xs text-gray-500 mt-1 line-clamp-1 max-w-md">{c.description}</div>
                        </td>
                        <td className="py-4 px-6">
                          {/* FIX: All Status Colors are now perfectly mapped! */}
                          <span className={`px-2.5 py-1 rounded-full text-xs font-bold flex w-max items-center gap-1.5 ${
                            c.status === 'Resolved' ? 'bg-green-100 text-green-700' :
                            c.status === 'Pending' ? 'bg-yellow-100 text-yellow-700 border border-yellow-200 animate-pulse' :
                            c.status === 'Escalated' ? 'bg-red-100 text-red-700' :
                            (c.status === 'In Progress' || c.status === 'Assigned' || c.status === 'New') ? 'bg-blue-100 text-blue-700' :
                            'bg-gray-100 text-gray-700'
                          }`}>
                            {c.status === 'Pending' && <AlertCircle size={12} />}
                            {c.status === 'Escalated' && <AlertTriangle size={12} />}
                            {c.status === 'Resolved' && <CheckCircle size={12} />}
                            {c.status === 'Pending' ? 'Action Required' : c.status}
                          </span>
                        </td>
                        <td className="py-4 px-6 text-right">
                          <Button 
                            onClick={() => { setSelectedCase(c); setIsQAOpen(true); }} 
                            size="sm" 
                            variant="outline" 
                            className={`border-blue-200 text-blue-700 hover:bg-blue-50 ${c.status === 'Pending' ? 'bg-blue-50 border-blue-300' : ''}`}
                          >
                            <MessageCircle size={16} className="mr-2" />
                            {c.status === 'Resolved' ? 'View Record' : 'View / Reply'}
                          </Button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              )}
            </CardContent>
          </Card>
          <Footer />
        </main>
      </div>

      {/* --- Q&A CHAT MODAL (Staff View) --- */}
      {isQAOpen && selectedCase && (
        <div className="fixed inset-0 bg-black/60 z-[110] flex items-center justify-center p-4" onClick={() => { setIsQAOpen(false); setSelectedCase(null); }}>
          <div className="bg-white rounded-xl shadow-2xl w-full max-w-lg flex flex-col h-[600px] animate-in fade-in zoom-in-95" onClick={e => e.stopPropagation()}>
            
            <div className={`${selectedCase.status === 'Resolved' ? 'bg-green-600' : 'bg-blue-600'} p-4 flex justify-between items-center text-white rounded-t-xl shrink-0`}>
              <div className="flex items-center gap-3">
                <MessageCircle size={20} />
                <div>
                  <h3 className="font-bold text-sm leading-tight">Case Tracker: {selectedCase.trackingId}</h3>
                  <p className="text-[11px] text-white/80">{selectedCase.status === 'Resolved' ? 'Case Closed' : 'Chat with Case Manager'}</p>
                </div>
              </div>
              <button onClick={() => { setIsQAOpen(false); setSelectedCase(null); }} className="hover:bg-black/20 p-1.5 rounded-full transition-colors"><X size={18}/></button>
            </div>

            <div className="p-4 bg-gray-50 border-b border-gray-200 shrink-0">
              <h4 className="text-xs font-bold text-gray-500 uppercase mb-1">Your Original Submission</h4>
              <p className="text-sm text-gray-800 line-clamp-2 italic">"{selectedCase.description}"</p>
            </div>
            
            <div className="flex-1 p-4 overflow-y-auto bg-gray-100 flex flex-col gap-4">
              {(!selectedCase.messages || selectedCase.messages.length === 0) ? (
                 <div className="text-center text-gray-500 text-sm mt-10">
                   {selectedCase.status === 'Resolved' 
                    ? "This case was resolved without needing additional information."
                    : "Your case is being reviewed. If the Case Manager needs more information, they will message you here."}
                 </div>
              ) : (
                 selectedCase.messages.map((msg: any, i: number) => (
                   <div key={i} className={`flex flex-col max-w-[85%] ${msg.sender === 'Staff' ? 'self-end items-end' : 'self-start items-start'}`}>
                      <span className="text-[10px] text-gray-500 mb-1 px-1 font-medium">
                        {msg.sender === 'Staff' ? 'You' : 'Case Manager'} • {new Date(msg.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                      </span>
                      <div className={`p-3 text-sm shadow-sm ${
                        msg.sender === 'Staff' 
                          ? 'bg-blue-600 text-white rounded-2xl rounded-tr-sm' 
                          : 'bg-white border border-gray-200 text-gray-800 rounded-2xl rounded-tl-sm'
                      }`}>
                         {msg.text}
                      </div>
                   </div>
                 ))
              )}

              {selectedCase.status === 'Resolved' && selectedCase.managerNotes && (
                <div className="mt-4 p-4 bg-green-50 border border-green-200 rounded-lg shadow-sm self-center w-full">
                  <h4 className="flex items-center gap-2 text-sm font-bold text-green-800 mb-1"><CheckCircle size={16}/> Official Resolution Notes</h4>
                  <p className="text-sm text-green-900">{selectedCase.managerNotes}</p>
                </div>
              )}
            </div>

            {selectedCase.status !== 'Resolved' && (
              <div className="p-4 bg-white border-t border-gray-200 shrink-0">
                 <div className="flex gap-2">
                    <input 
                      type="text" 
                      placeholder="Type your reply to the manager..." 
                      className="flex-1 border border-gray-300 rounded-lg px-4 py-2 text-sm focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500"
                      value={newMessage}
                      onChange={e => setNewMessage(e.target.value)}
                      onKeyDown={e => e.key === 'Enter' && handleSendMessage()}
                    />
                    <Button onClick={handleSendMessage} disabled={!newMessage.trim()} className="bg-blue-600 hover:bg-blue-700 px-4">
                      <Send size={16} />
                    </Button>
                 </div>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}