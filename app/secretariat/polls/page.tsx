'use client';

import React, { useState, useEffect } from 'react';
import { useAuth } from '@/context/AuthContext';
import { useRouter } from 'next/navigation';
import TopNav from '@/components/layout/TopNav';
import SecretariatSidebar from '@/components/layout/SecretariatSidebar';
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { PieChart, PlusCircle, X, Users, Clock, CalendarClock, Ban, BarChart2, Trash2, RotateCcw } from 'lucide-react';
import Footer from '@/components/layout/Footer';

const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000';

export default function PollManagementPage() {
  const { user, isLoading } = useAuth();
  const router = useRouter();

  const [polls, setPolls] = useState<any[]>([]);
  const [question, setQuestion] = useState('');
  const [pollOptions, setPollOptions] = useState<{ text: string }[]>([{ text: '' }, { text: '' }]);
  const [expiresAt, setExpiresAt] = useState(''); 
  
  const [formMessage, setFormMessage] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  
  const [selectedPoll, setSelectedPoll] = useState<any | null>(null);
  const [isProcessingId, setIsProcessingId] = useState<string | null>(null);

  // Calculates the current local datetime string to prevent past date selection
  const getCurrentLocalDateTime = () => {
    const now = new Date();
    now.setMinutes(now.getMinutes() - now.getTimezoneOffset());
    return now.toISOString().slice(0, 16);
  };

  useEffect(() => {
    if (!isLoading && (!user || (user.role !== 'Secretariat' && user.role !== 'Admin'))) {
      router.push('/login');
    }
  }, [user, isLoading, router]);

  const fetchAllPolls = async () => {
    if (!user?.token) return;
    try {
      const res = await fetch(`${API_URL}/api/polls`, {
        headers: { Authorization: `Bearer ${user.token}` }
      });
      if (res.ok) {
        const data = await res.json();
        setPolls(data);
        if (selectedPoll) {
          const updatedSelected = data.find((p: any) => p._id === selectedPoll._id);
          if (updatedSelected) setSelectedPoll(updatedSelected);
        }
      }
    } catch (error) { console.error("Failed to fetch polls", error); }
  };

  useEffect(() => { fetchAllPolls(); }, [user]);

  const handleOptionChange = (index: number, value: string) => {
    const updatedOptions = [...pollOptions];
    updatedOptions[index].text = value;
    setPollOptions(updatedOptions);
  };
  const addOption = () => { if (pollOptions.length < 5) setPollOptions([...pollOptions, { text: '' }]); };
  const removeOption = (index: number) => {
    if (pollOptions.length > 2) {
      const updatedOptions = [...pollOptions];
      updatedOptions.splice(index, 1);
      setPollOptions(updatedOptions);
    }
  };

  const handleCreatePoll = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setFormMessage('');
    setIsSubmitting(true);

    const finalOptions = pollOptions.filter(opt => opt.text.trim() !== '');
    if (question.trim() === '' || finalOptions.length < 2) {
      setFormMessage('Error: Question and at least 2 non-empty options are required.');
      setIsSubmitting(false);
      return;
    }

    try {
      const res = await fetch(`${API_URL}/api/polls`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${user?.token}` },
        body: JSON.stringify({ question, optionTexts: finalOptions.map(opt => opt.text), expiresAt: expiresAt || undefined })
      });

      if (res.ok) {
        setFormMessage('Poll created successfully!');
        setQuestion(''); setPollOptions([{ text: '' }, { text: '' }]); setExpiresAt('');
        fetchAllPolls();
      } else {
        const data = await res.json();
        setFormMessage(data.message || 'Failed to create poll.');
      }
    } catch (error) { setFormMessage('Server error. Failed to create poll.'); } 
    finally { setIsSubmitting(false); }
  };

  const handleClosePoll = async (pollId: string) => {
    setIsProcessingId(pollId);
    try {
      const res = await fetch(`${API_URL}/api/polls/${pollId}/close`, {
        method: 'PUT', headers: { Authorization: `Bearer ${user?.token}` }
      });
      if (res.ok) fetchAllPolls();
    } catch (error) { console.error("Failed to close poll", error); } 
    finally { setIsProcessingId(null); }
  };

  const handleReopenPoll = async (pollId: string) => {
    setIsProcessingId(pollId);
    try {
      const res = await fetch(`${API_URL}/api/polls/${pollId}/reopen`, {
        method: 'PUT', headers: { Authorization: `Bearer ${user?.token}` }
      });
      if (res.ok) fetchAllPolls();
    } catch (error) { console.error("Failed to reopen poll", error); } 
    finally { setIsProcessingId(null); }
  };

  const handleDeletePoll = async (pollId: string) => {
    if (!window.confirm("Are you sure you want to permanently delete this poll and all its votes?")) return;
    setIsProcessingId(pollId);
    try {
      const res = await fetch(`${API_URL}/api/polls/${pollId}`, {
        method: 'DELETE', headers: { Authorization: `Bearer ${user?.token}` }
      });
      if (res.ok) {
        if (selectedPoll?._id === pollId) setSelectedPoll(null);
        fetchAllPolls();
      }
    } catch (error) { console.error("Failed to delete poll", error); } 
    finally { setIsProcessingId(null); }
  };

  if (isLoading) return <div className="min-h-screen flex items-center justify-center text-indigo-600 font-bold">Loading Poll Center...</div>;
  if (!user) return null;

  return (
    <div className="h-screen bg-gray-50 flex flex-col overflow-hidden">
      <TopNav />
      <div className="flex flex-1 overflow-hidden relative">
        <SecretariatSidebar />
        <main className="flex-1 py-8 px-12 pr-24 flex flex-col gap-6 overflow-hidden">
          
          <div className="shrink-0">
            <h1 className="text-3xl font-extrabold text-gray-900 flex items-center gap-3">
              <PieChart className="text-indigo-600" size={32} /> Poll Management Center
            </h1>
            <p className="text-gray-500 mt-2">Create new polls, schedule expirations, and track live voting results.</p>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 flex-1 overflow-hidden pb-10">
            
            {/* COLUMN 1: CREATE FORM */}
            <Card className="shadow-sm border border-gray-100 flex flex-col h-full overflow-hidden">
              <CardHeader className="bg-gray-50/50 border-b border-gray-100 py-4 shrink-0">
                <div className="flex items-center gap-3">
                  <div className="bg-indigo-100 p-2 rounded-lg text-indigo-600"><PlusCircle size={20} /></div>
                  <CardTitle className="text-lg text-gray-800">Create New Company Poll</CardTitle>
                </div>
              </CardHeader>
              <CardContent className="p-6 overflow-y-auto flex-1">
                {formMessage && (
                  <div className={`p-3 mb-4 text-sm rounded-md ${formMessage.includes('successfully') ? 'bg-green-50 text-green-600 border border-green-200' : 'bg-red-50 text-red-600 border border-red-200'}`}>
                    {formMessage}
                  </div>
                )}
                
                <form onSubmit={handleCreatePoll} className="space-y-4">
                  <div className="space-y-2">
                    <Label htmlFor="question">Poll Question</Label>
                    <textarea 
                      id="question"
                      className="w-full border rounded-md p-2 text-sm min-h-[80px] focus:ring-2 focus:ring-indigo-600 outline-none" 
                      placeholder="e.g., Which upcoming company holiday should we swap?" 
                      value={question} onChange={(e) => setQuestion(e.target.value)} required 
                    />
                  </div>

                  <div className="space-y-3">
                    <Label>Poll Options (At least 2, max 5)</Label>
                    {pollOptions.map((opt, index) => (
                      <div key={index} className="flex gap-2 items-center">
                        <Input placeholder={`Option ${index + 1}`} value={opt.text} onChange={(e) => handleOptionChange(index, e.target.value)} required={index < 2} />
                        {index > 1 && (
                          <button type="button" onClick={() => removeOption(index)} className="p-2 bg-gray-100 text-gray-400 hover:bg-red-100 hover:text-red-600 rounded-md transition-colors"><X size={16} /></button>
                        )}
                      </div>
                    ))}
                    {pollOptions.length < 5 && <Button type="button" variant="outline" size="sm" onClick={addOption} className="text-xs h-8 border-dashed border-gray-300 w-full">+ Add Another Option</Button>}
                  </div>

                  <div className="space-y-2 pt-2 border-t border-gray-100 mt-4">
                    <Label htmlFor="expiresAt" className="flex items-center gap-2"><CalendarClock size={16} className="text-gray-500"/> Auto-Close Date & Time (Optional)</Label>
                    <Input 
                      id="expiresAt"
                      type="datetime-local" 
                      // PREVENTS PAST DATES:
                      min={getCurrentLocalDateTime()}
                      value={expiresAt}
                      onChange={(e) => setExpiresAt(e.target.value)}
                      className="text-sm"
                    />
                    <p className="text-[10px] text-gray-400">If left blank, the poll will remain active until manually closed.</p>
                  </div>

                  <div className="pt-4 mt-6 border-t border-gray-100">
                    <Button type="submit" className="w-full bg-indigo-600 hover:bg-indigo-700" disabled={isSubmitting}>
                      {isSubmitting ? "Creating..." : "Launch Poll"}
                    </Button>
                  </div>
                </form>
              </CardContent>
            </Card>

            {/* COLUMN 2: POLL ARCHIVE */}
            <div className="flex flex-col h-full overflow-hidden">
              <h2 className="text-xl font-bold text-gray-800 mb-4 shrink-0">Poll Archive</h2>
              
              {polls.length === 0 ? (
                <div className="bg-white p-8 rounded-lg border border-gray-200 text-center text-gray-500 shadow-sm shrink-0">No polls have been created yet.</div>
              ) : (
                <div className="space-y-4 overflow-y-auto pr-2 flex-grow content-start">
                  {[...polls].sort((a,b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()).map((poll) => {
                    
                    // Logic to determine if the poll can be reopened (closed within the last 24 hours)
                    let canReopen = false;
                    if (poll.status === 'Closed' && poll.closedAt) {
                      const hoursSinceClosed = (new Date().getTime() - new Date(poll.closedAt).getTime()) / (1000 * 60 * 60);
                      canReopen = hoursSinceClosed <= 24;
                    }

                    return (
                      <Card key={poll._id} className={`shadow-sm border ${poll.status === 'Closed' ? 'bg-gray-50/50 border-gray-200' : 'border-indigo-100'}`}>
                        <CardContent className="p-5">
                          <div className="flex justify-between items-start gap-4 mb-3">
                            <p className={`font-semibold text-sm leading-snug truncate ${poll.status === 'Closed' ? 'text-gray-500' : 'text-gray-900'}`} title={poll.question}>
                              {poll.question}
                            </p>
                            <span className={`px-2 py-0.5 rounded text-[10px] font-bold shrink-0 ${poll.status === 'Active' ? 'bg-indigo-100 text-indigo-700' : 'bg-red-100 text-red-700'}`}>
                              {poll.status}
                            </span>
                          </div>
                          
                          <div className="text-xs text-gray-500 space-y-1 mb-4 flex-grow">
                            <div className="flex items-center justify-between">
                              <span className="flex items-center gap-1.5"><Users size={12}/> {poll.voters.length} responses</span>
                              <span className="flex items-center gap-1.5"><Clock size={12}/> {new Date(poll.createdAt).toLocaleDateString()}</span>
                            </div>
                            
                            {poll.expiresAt && poll.status === 'Active' && (
                               <div className="flex items-center gap-1.5 text-orange-600 mt-2 font-medium">
                                 <CalendarClock size={12}/> Closes: {new Date(poll.expiresAt).toLocaleString()}
                               </div>
                            )}
                          </div>

                          {/* ACTION BUTTONS */}
                          <div className="flex gap-2">
                            <Button onClick={() => setSelectedPoll(poll)} size="sm" variant="outline" className="flex-1 h-8 text-xs border-indigo-200 text-indigo-700 hover:bg-indigo-50">
                              <BarChart2 size={14} className="mr-1"/> View Results
                            </Button>

                            {/* Reopen Button (Only shows if closed within last 24hrs) */}
                            {canReopen && (
                              <Button onClick={() => handleReopenPoll(poll._id)} disabled={isProcessingId === poll._id} size="sm" variant="outline" className="h-8 text-xs border-green-200 text-green-700 hover:bg-green-50" title="Reopen Poll (Available for 24h)">
                                <RotateCcw size={14} />
                              </Button>
                            )}

                            {/* Delete Button */}
                            <Button onClick={() => handleDeletePoll(poll._id)} disabled={isProcessingId === poll._id} size="sm" variant="ghost" className="h-8 w-8 p-0 text-gray-400 hover:text-red-600 hover:bg-red-50" title="Permanently Delete">
                              <Trash2 size={14} />
                            </Button>
                          </div>
                        </CardContent>
                      </Card>
                    );
                  })}
                </div>
              )}
            </div>
          </div>
          <Footer />
        </main>
      </div>

      {/* --- VIEW DETAILS MODAL --- */}
      {selectedPoll && (
        <div className="fixed inset-0 bg-black/40 z-[100] flex items-center justify-center p-6" onClick={() => setSelectedPoll(null)}>
          <div className="bg-white rounded-xl shadow-2xl max-w-2xl w-full max-h-[90vh] flex flex-col overflow-hidden animate-in fade-in zoom-in-95 duration-200" onClick={(e) => e.stopPropagation()}>
            <div className="bg-gray-50 border-b border-gray-200 p-6 flex justify-between items-start shrink-0">
              <div className="pr-4">
                <div className="flex items-center gap-3 mb-2">
                  <span className={`px-2.5 py-1 rounded text-[10px] font-bold uppercase tracking-wider ${selectedPoll.status === 'Active' ? 'bg-indigo-100 text-indigo-700' : 'bg-red-100 text-red-700'}`}>{selectedPoll.status}</span>
                  <span className="text-sm text-gray-500 flex items-center gap-1"><Users size={14} /> {selectedPoll.voters.length} Responses</span>
                </div>
                <h2 className="text-xl font-bold text-gray-900 leading-snug">{selectedPoll.question}</h2>
              </div>
              <button onClick={() => setSelectedPoll(null)} className="p-2 bg-gray-200 hover:bg-red-100 hover:text-red-600 rounded-full transition-colors shrink-0"><X size={20} /></button>
            </div>

            <div className="p-6 overflow-y-auto flex-1">
              <div className="space-y-6">
                {selectedPoll.options.map((opt: any) => {
                  const totalVotes = selectedPoll.options.reduce((sum: number, o: any) => sum + o.votes, 0);
                  const percentage = totalVotes === 0 ? 0 : Math.round((opt.votes / totalVotes) * 100);
                  return (
                    <div key={opt._id} className="space-y-2">
                      <div className="flex justify-between text-sm text-gray-800"><span className="font-medium">{opt.text}</span><span className="font-bold text-indigo-700">{percentage}% ({opt.votes})</span></div>
                      <div className="w-full bg-gray-100 rounded-full h-3.5 overflow-hidden"><div className="bg-indigo-500 h-3.5 rounded-full transition-all duration-1000 ease-out" style={{ width: `${percentage}%` }}></div></div>
                    </div>
                  );
                })}
              </div>
            </div>

            {selectedPoll.status === 'Active' && (
              <div className="bg-red-50 border-t border-red-100 p-6 shrink-0 flex items-center justify-between">
                <div>
                  <h4 className="font-bold text-red-800 text-sm">Close Poll Early</h4>
                  <p className="text-xs text-red-600/80">This will immediately lock the poll and prevent further voting.</p>
                </div>
                <Button onClick={() => handleClosePoll(selectedPoll._id)} disabled={isProcessingId === selectedPoll._id} className="bg-red-600 hover:bg-red-700 text-white">
                  {isProcessingId === selectedPoll._id ? "Closing..." : <><Ban size={16} className="mr-2"/> Close Poll</>}
                </Button>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}