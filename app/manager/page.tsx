'use client';

import React, { useState, useEffect } from 'react';
import { useAuth } from '@/context/AuthContext';
import { useRouter } from 'next/navigation';
import TopNav from '@/components/layout/TopNav';
import ManagerSidebar from '@/components/layout/ManagerSidebar';
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Briefcase, Clock, CheckCircle, AlertTriangle, Paperclip, X, MessageCircle, Send } from 'lucide-react';
import Footer from '@/components/layout/Footer';

const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000';

export default function ManagerDashboard() {
  const { user, isLoading } = useAuth();
  const router = useRouter();

  const [assignedCases, setAssignedCases] = useState<any[]>([]);
  const [selectedCase, setSelectedCase] = useState<any | null>(null);
  const [isUpdating, setIsUpdating] = useState(false);
  const [notes, setNotes] = useState('');
  
  const [activeTab, setActiveTab] = useState<'Active' | 'Resolved'>('Active');
  
  // NEW: State for the Q&A Chat Modal
  const [isQAOpen, setIsQAOpen] = useState(false);
  const [newMessage, setNewMessage] = useState('');

  useEffect(() => {
    if (!isLoading && (!user || user.role !== 'Case Manager')) {
      router.push('/login');
    }
  }, [user, isLoading, router]);

  const fetchMyCases = async () => {
    if (!user?.token) return;
    try {
      const res = await fetch(`${API_URL}/api/cases/assigned`, {
        headers: { Authorization: `Bearer ${user.token}` }
      });
      if (res.ok) {
        setAssignedCases(await res.json());
      }
    } catch (error) {
      console.error("Failed to fetch assigned cases", error);
    }
  };

  useEffect(() => { fetchMyCases(); }, [user]);

  const openModal = (c: any) => {
    setSelectedCase(c);
    setNotes(c.managerNotes || '');
  };

  const handleUpdateStatus = async (caseId: string, newStatus: string) => {
    if (newStatus === 'Resolved' && !notes.trim()) {
      alert(`Please provide final resolution notes before closing the case.`);
      return;
    }

    setIsUpdating(true);
    try {
      const res = await fetch(`${API_URL}/api/cases/${caseId}/status`, {
        method: 'PUT',
        headers: { 
          'Content-Type': 'application/json',
          Authorization: `Bearer ${user?.token}` 
        },
        body: JSON.stringify({ status: newStatus, notes })
      });

      if (res.ok) {
        const updatedCase = await res.json();
        setAssignedCases(prev => prev.map(c => c._id === caseId ? updatedCase : c));
        if (selectedCase?._id === caseId) setSelectedCase(updatedCase);
      }
    } catch (error) {
      console.error("Failed to update status", error);
    } finally {
      setIsUpdating(false);
    }
  };

  // NEW: Function to send a Q&A message
  const handleSendMessage = async () => {
    if (!newMessage.trim() || !selectedCase) return;
    
    try {
      const res = await fetch(`${API_URL}/api/cases/${selectedCase._id}/message`, {
        method: 'POST',
        headers: { 
          'Content-Type': 'application/json',
          Authorization: `Bearer ${user?.token}` 
        },
        body: JSON.stringify({ text: newMessage, sender: 'Manager' })
      });

      if (res.ok) {
        const updatedCase = await res.json();
        setAssignedCases(prev => prev.map(c => c._id === selectedCase._id ? updatedCase : c));
        setSelectedCase(updatedCase); // Updates the chat UI instantly
        setNewMessage(''); // Clear input
      }
    } catch (error) {
      console.error("Failed to send message", error);
    }
  };

  if (isLoading) return <div className="min-h-screen flex items-center justify-center text-indigo-600 font-bold">Loading Workspace...</div>;
  if (!user) return null;

  const stats = {
    total: assignedCases.length,
    pending: assignedCases.filter(c => c.status === 'Assigned' || c.status === 'In Progress' || c.status === 'Escalated' || c.status === 'Pending').length,
    resolved: assignedCases.filter(c => c.status === 'Resolved').length,
  };

  const displayedCases = assignedCases.filter(c => {
    if (activeTab === 'Active') return c.status !== 'Resolved';
    return c.status === 'Resolved';
  });

  return (
    <div className="h-screen bg-gray-50 flex flex-col overflow-hidden">
      <TopNav />

      <div className="flex flex-1 overflow-hidden relative">
        <ManagerSidebar />

        <main className="flex-1 py-8 px-12 pr-24 flex flex-col gap-6 overflow-hidden">
          
          <div className="shrink-0">
            <h1 className="text-3xl font-extrabold text-gray-900 flex items-center gap-3">
              <Briefcase className="text-indigo-600" size={32} /> My Workspace
            </h1>
            <p className="text-gray-500 mt-2">Manage and resolve your assigned cases.</p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 shrink-0">
            <Card className="border-l-4 border-l-indigo-500 shadow-sm">
              <CardContent className="p-4 flex items-center justify-between">
                <div><p className="text-xs font-medium text-gray-500">Total Assigned</p><h3 className="text-2xl font-bold text-gray-900">{stats.total}</h3></div>
                <div className="bg-indigo-100 p-2 rounded-full text-indigo-600"><Briefcase size={20} /></div>
              </CardContent>
            </Card>
            <Card className="border-l-4 border-l-yellow-500 shadow-sm">
              <CardContent className="p-4 flex items-center justify-between">
                <div><p className="text-xs font-medium text-gray-500">Action Required</p><h3 className="text-2xl font-bold text-yellow-600">{stats.pending}</h3></div>
                <div className="bg-yellow-100 p-2 rounded-full text-yellow-600"><Clock size={20} /></div>
              </CardContent>
            </Card>
            <Card className="border-l-4 border-l-green-500 shadow-sm">
              <CardContent className="p-4 flex items-center justify-between">
                <div><p className="text-xs font-medium text-gray-500">Resolved</p><h3 className="text-2xl font-bold text-green-600">{stats.resolved}</h3></div>
                <div className="bg-green-100 p-2 rounded-full text-green-600"><CheckCircle size={20} /></div>
              </CardContent>
            </Card>
          </div>

          <Card className="shadow-sm border border-gray-100 flex-1 flex flex-col overflow-hidden">
            <CardHeader className="bg-white border-b border-gray-100 pt-4 pb-0 shrink-0">
              <div className="flex justify-between items-end">
                <CardTitle className="text-lg text-gray-800 pb-4">My Assigned Cases</CardTitle>
                <div className="flex gap-6">
                  <button 
                    onClick={() => setActiveTab('Active')}
                    className={`pb-3 text-sm font-bold border-b-2 transition-colors ${activeTab === 'Active' ? 'border-indigo-600 text-indigo-600' : 'border-transparent text-gray-400 hover:text-gray-700'}`}
                  >
                    Active Cases ({stats.pending})
                  </button>
                  <button 
                    onClick={() => setActiveTab('Resolved')}
                    className={`pb-3 text-sm font-bold border-b-2 transition-colors ${activeTab === 'Resolved' ? 'border-green-600 text-green-600' : 'border-transparent text-gray-400 hover:text-gray-700'}`}
                  >
                    Resolved Cases ({stats.resolved})
                  </button>
                </div>
              </div>
            </CardHeader>
            <CardContent className="p-0 overflow-y-auto flex-1 bg-gray-50/30">
              {displayedCases.length === 0 ? (
                <div className="p-12 text-center text-gray-500">
                  {activeTab === 'Active' ? "You have no active cases right now. Great job!" : "You haven't resolved any cases yet."}
                </div>
              ) : (
                <table className="w-full text-left border-collapse bg-white">
                  <thead>
                    <tr className="bg-gray-100/50 border-b border-gray-200 sticky top-0 z-10">
                      <th className="py-3 px-6 text-xs font-semibold text-gray-600 uppercase">Tracking ID</th>
                      <th className="py-3 px-6 text-xs font-semibold text-gray-600 uppercase">Details</th>
                      <th className="py-3 px-6 text-xs font-semibold text-gray-600 uppercase">Status</th>
                      <th className="py-3 px-6 text-xs font-semibold text-gray-600 uppercase text-right">Action</th>
                    </tr>
                  </thead>
                  <tbody>
                    {displayedCases.map((c) => (
                      <tr key={c._id} className="border-b border-gray-100 hover:bg-indigo-50/30 transition-colors">
                        <td className="py-4 px-6 font-bold text-gray-900">
                          {c.trackingId}
                          {c.severity === 'High' && <span title="High Severity"><AlertTriangle size={14} className="text-red-500 inline ml-2" /></span>}
                        </td>
                        <td className="py-4 px-6">
                          <div className="text-sm font-medium text-gray-900">{c.category} • {c.department}</div>
                          <div className="text-xs text-gray-500 mt-1 line-clamp-1 max-w-md">{c.description}</div>
                        </td>
                        <td className="py-4 px-6">
                          <span className={`px-2.5 py-1 rounded-full text-xs font-bold ${
                            c.status === 'Resolved' ? 'bg-green-100 text-green-700' :
                            c.status === 'In Progress' ? 'bg-blue-100 text-blue-700' :
                            c.status === 'Pending' ? 'bg-yellow-100 text-yellow-700 border border-yellow-200' :
                            c.status === 'Escalated' ? 'bg-red-100 text-red-700' :
                            'bg-gray-100 text-gray-700'
                          }`}>
                            {c.status}
                          </span>
                        </td>
                        <td className="py-4 px-6 text-right">
                          <Button onClick={() => openModal(c)} size="sm" variant="outline" className="border-indigo-200 text-indigo-700 hover:bg-indigo-50">
                            {activeTab === 'Resolved' ? 'View Record' : 'Manage Case'}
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

      {/* --- MAIN CASE MODAL --- */}
      {selectedCase && (
        <div className="fixed inset-0 bg-black/40 z-[100] flex items-center justify-center p-6" onClick={() => setSelectedCase(null)}>
          <div className="bg-white rounded-xl shadow-2xl max-w-5xl w-full max-h-[90vh] flex flex-col overflow-hidden animate-in fade-in zoom-in-95 duration-200" onClick={(e) => e.stopPropagation()}>
            <div className="bg-gray-50 border-b border-gray-200 p-6 flex justify-between items-center shrink-0">
              <div>
                <h2 className="text-2xl font-bold text-gray-900">{selectedCase.trackingId}</h2>
                <div className="text-sm text-gray-500 mt-1">Assigned on {new Date(selectedCase.updatedAt).toLocaleString()}</div>
              </div>
              
              <div className="flex items-center gap-4">
                {/* NEW: Dedicated Q&A Thread Button */}
                {selectedCase.status !== 'Resolved' && (
                  <Button 
                    onClick={() => setIsQAOpen(true)}
                    className="bg-indigo-100 text-indigo-700 hover:bg-indigo-200 flex items-center gap-2 font-bold relative"
                  >
                    <MessageCircle size={18} /> Staff Q&A Thread
                    {/* Tiny notification dot if messages exist */}
                    {selectedCase.messages?.length > 0 && (
                      <span className="absolute -top-1 -right-1 flex h-3 w-3">
                        <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-indigo-400 opacity-75"></span>
                        <span className="relative inline-flex rounded-full h-3 w-3 bg-indigo-500"></span>
                      </span>
                    )}
                  </Button>
                )}
                
                <button onClick={() => setSelectedCase(null)} className="p-2 bg-gray-200 hover:bg-red-100 hover:text-red-600 rounded-full transition-colors"><X size={20} /></button>
              </div>
            </div>

            <div className="p-6 overflow-y-auto flex-1 grid grid-cols-1 lg:grid-cols-2 gap-8">
              <div className="flex flex-col h-full">
                <div className="grid grid-cols-2 gap-4 mb-6 bg-gray-50 p-4 rounded-lg border border-gray-100 shrink-0">
                  <div>
                    <span className="block text-xs font-bold text-gray-500 uppercase mb-1">Submitter</span>
                    <span className="text-sm text-gray-900 font-medium">{selectedCase.isAnonymous ? "Anonymous" : (selectedCase.submitterId?.name || "Unknown")}</span>
                  </div>
                  <div>
                    <span className="block text-xs font-bold text-gray-500 uppercase mb-1">Current Status</span>
                    <span className={`text-sm font-bold ${
                      selectedCase.status === 'Resolved' ? 'text-green-600' : 
                      selectedCase.status === 'Pending' ? 'text-yellow-600' : 
                      'text-indigo-600'
                    }`}>{selectedCase.status}</span>
                  </div>
                  <div>
                    <span className="block text-xs font-bold text-gray-500 uppercase mb-1">Department & Category</span>
                    <span className="text-sm text-gray-900">{selectedCase.department} • {selectedCase.category}</span>
                  </div>
                  <div>
                    <span className="block text-xs font-bold text-gray-500 uppercase mb-1">Location</span>
                    <span className="text-sm text-gray-900">{selectedCase.location}</span>
                  </div>
                </div>

                <div className="mb-6 flex-1 overflow-y-auto pr-2">
                  <span className="block text-sm font-bold text-gray-900 mb-2">Complaint Description</span>
                  <p className="text-gray-700 whitespace-pre-wrap leading-relaxed bg-white p-4 border border-gray-200 rounded-lg">{selectedCase.description}</p>
                </div>
                
                <div className="bg-indigo-50 border border-indigo-100 p-4 rounded-lg shrink-0 mt-auto">
                  <div className="mb-4">
                    <label className="block text-xs font-bold text-indigo-900 mb-1">Final Resolution Notes (Required to Close)</label>
                    <textarea 
                      className="w-full p-2 border border-indigo-200 rounded-md text-sm outline-none focus:ring-2 focus:ring-indigo-500 bg-white"
                      rows={2}
                      placeholder="Detail the actions taken to fix this issue permanently..."
                      value={notes}
                      onChange={(e) => setNotes(e.target.value)}
                      disabled={selectedCase.status === 'Resolved'}
                    />
                  </div>

                  <div className="flex gap-2">
                    <Button 
                      onClick={() => handleUpdateStatus(selectedCase._id, 'In Progress')}
                      disabled={isUpdating || selectedCase.status === 'In Progress' || selectedCase.status === 'Resolved'}
                      variant={selectedCase.status === 'In Progress' ? "default" : "outline"}
                      className="flex-1 bg-white border-blue-200 text-blue-700 hover:bg-blue-50"
                    >
                      Mark In Progress
                    </Button>

                    <Button 
                      onClick={() => handleUpdateStatus(selectedCase._id, 'Resolved')}
                      disabled={isUpdating || selectedCase.status === 'Resolved'}
                      className="flex-1 bg-green-600 hover:bg-green-700 text-white"
                    >
                      {isUpdating && selectedCase.status !== 'Resolved' ? "Saving..." : <><CheckCircle size={16} className="mr-2"/> Resolve Case</>}
                    </Button>
                  </div>
                </div>
              </div>

              <div className="flex flex-col h-full">
                <span className="block text-sm font-bold text-gray-900 mb-2 flex items-center gap-2"><Paperclip size={16} /> Attached Evidence</span>
                <div className="border border-gray-200 rounded-lg overflow-hidden bg-gray-100 flex-1 flex items-center justify-center min-h-[300px]">
                  {selectedCase.attachmentUrl ? (
                    selectedCase.attachmentUrl.toLowerCase().endsWith('.pdf') ? (
                      <a href={`${API_URL}${selectedCase.attachmentUrl}`} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-2 px-6 py-3 bg-white text-blue-700 font-bold rounded shadow hover:shadow-md transition-all">
                        Click to View PDF Document
                      </a>
                    ) : (
                      <img src={`${API_URL}${selectedCase.attachmentUrl}`} alt="Case Attachment" className="w-full h-full object-contain" />
                    )
                  ) : (
                    <span className="text-gray-400 italic">No attachment provided.</span>
                  )}
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* --- NEW: SECONDARY Q&A CHAT MODAL --- */}
      {isQAOpen && selectedCase && (
        <div className="fixed inset-0 bg-black/60 z-[110] flex items-center justify-center p-4" onClick={() => setIsQAOpen(false)}>
          <div className="bg-white rounded-xl shadow-2xl w-full max-w-md flex flex-col h-[500px] animate-in fade-in zoom-in-95" onClick={e => e.stopPropagation()}>
            
            {/* Chat Header */}
            <div className="bg-indigo-600 p-4 flex justify-between items-center text-white rounded-t-xl shrink-0">
              <div className="flex items-center gap-3">
                <MessageCircle size={20} />
                <div>
                  <h3 className="font-bold text-sm leading-tight">Q&A Thread: {selectedCase.trackingId}</h3>
                  <p className="text-[11px] text-indigo-200">Chat with Staff Member</p>
                </div>
              </div>
              <button onClick={() => setIsQAOpen(false)} className="hover:bg-indigo-500 p-1.5 rounded-full transition-colors"><X size={18}/></button>
            </div>
            
            {/* Chat History Area */}
            <div className="flex-1 p-4 overflow-y-auto bg-gray-50 flex flex-col gap-4">
              {(!selectedCase.messages || selectedCase.messages.length === 0) ? (
                 <div className="text-center text-gray-400 text-sm mt-10">
                   No messages yet. Send a message to ask the staff member for more details.
                 </div>
              ) : (
                 selectedCase.messages.map((msg: any, i: number) => (
                   <div key={i} className={`flex flex-col max-w-[85%] ${msg.sender === 'Manager' ? 'self-end items-end' : 'self-start items-start'}`}>
                      <span className="text-[10px] text-gray-500 mb-1 px-1 font-medium">
                        {msg.sender === 'Manager' ? 'You' : 'Staff'} • {new Date(msg.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                      </span>
                      <div className={`p-3 text-sm shadow-sm ${
                        msg.sender === 'Manager' 
                          ? 'bg-indigo-600 text-white rounded-2xl rounded-tr-sm' 
                          : 'bg-white border border-gray-200 text-gray-800 rounded-2xl rounded-tl-sm'
                      }`}>
                         {msg.text}
                      </div>
                   </div>
                 ))
              )}
            </div>

            {/* Chat Input Area */}
            <div className="p-4 bg-white border-t border-gray-200 shrink-0">
               <div className="flex gap-2">
                  <input 
                    type="text" 
                    placeholder="Type your question..." 
                    className="flex-1 border border-gray-300 rounded-lg px-4 py-2 text-sm focus:outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500"
                    value={newMessage}
                    onChange={e => setNewMessage(e.target.value)}
                    onKeyDown={e => e.key === 'Enter' && handleSendMessage()}
                  />
                  <Button onClick={handleSendMessage} disabled={!newMessage.trim()} className="bg-indigo-600 hover:bg-indigo-700 px-4">
                    <Send size={16} />
                  </Button>
               </div>
               <p className="text-[10px] text-gray-400 mt-2 text-center">
                 Sending a message automatically marks this case as <strong className="text-yellow-600">Pending</strong>.
               </p>
            </div>
          </div>
        </div>
      )}

    </div>
  );
}