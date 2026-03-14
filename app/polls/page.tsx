'use client';

import React, { useState, useEffect } from 'react';
import { useAuth } from '@/context/AuthContext';
import { useRouter } from 'next/navigation';
import TopNav from '@/components/layout/TopNav';
import StaffSidebar from '@/components/layout/StaffSidebar';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { BarChart2, CheckCircle2, History, ListTodo } from 'lucide-react';
import Footer from '@/components/layout/Footer';

const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000';

export default function PollsPage() {
  const { user, isLoading } = useAuth();
  const router = useRouter();

  const [polls, setPolls] = useState<any[]>([]);
  const [selectedOptions, setSelectedOptions] = useState<Record<string, string>>({});
  const [isVoting, setIsVoting] = useState<string | null>(null);
  
  // NEW: State to manage our active tab
  const [activeTab, setActiveTab] = useState<'active' | 'history'>('active');

  useEffect(() => {
    if (!isLoading && !user) router.push('/login');
  }, [user, isLoading, router]);

  const fetchPolls = async () => {
    if (!user?.token) return;
    try {
      const res = await fetch(`${API_URL}/api/polls`, {
        headers: { Authorization: `Bearer ${user.token}` }
      });
      if (res.ok) {
        const data = await res.json();
        setPolls(data);
      }
    } catch (error) {
      console.error("Failed to fetch polls", error);
    }
  };

  useEffect(() => {
    fetchPolls();
  }, [user]);

  const handleVote = async (pollId: string) => {
    const optionId = selectedOptions[pollId];
    if (!optionId) return;

    setIsVoting(pollId);
    try {
      const res = await fetch(`${API_URL}/api/polls/${pollId}/vote`, {
        method: 'POST',
        headers: { 
          'Content-Type': 'application/json',
          Authorization: `Bearer ${user?.token}` 
        },
        body: JSON.stringify({ optionId })
      });

      if (res.ok) {
        await fetchPolls();
        // After voting, smoothly transition them to the history tab to see the results
        setActiveTab('history');
      }
    } catch (error) {
      console.error("Error voting", error);
    } finally {
      setIsVoting(null);
    }
  };

  if (isLoading) return <div className="min-h-screen flex items-center justify-center text-blue-600 font-bold">Loading Polls...</div>;
  if (!user) return null;

  // NEW: Split the polls into two separate arrays based on whether the user's ID is in the voters array
  const activePolls = polls.filter(p => !p.voters.includes(user._id));
  const historyPolls = polls.filter(p => p.voters.includes(user._id));

  // Determine which list to show based on the active tab
  const displayedPolls = activeTab === 'active' ? activePolls : historyPolls;

  return (
    <div className="h-screen bg-gray-50 flex flex-col overflow-hidden">
      <TopNav />

      <div className="flex flex-1 overflow-hidden">
        <StaffSidebar />

        <main className="flex-1 py-8 px-12 pr-24 flex flex-col gap-6 overflow-hidden">
          
          {/* Header */}
          <div className="shrink-0">
            <h1 className="text-3xl font-extrabold text-gray-900 flex items-center gap-3">
              <BarChart2 className="text-blue-600" size={32} /> Company Polls
            </h1>
            <p className="text-gray-500 mt-2">Have your say in company decisions. Your vote is anonymous and final.</p>
          </div>

          {/* NEW: Sleek Tab Navigation */}
          <div className="flex space-x-6 border-b border-gray-200 shrink-0">
            <button 
              onClick={() => setActiveTab('active')} 
              className={`pb-3 px-1 text-sm font-semibold flex items-center gap-2 border-b-2 transition-colors ${
                activeTab === 'active' ? 'border-blue-600 text-blue-600' : 'border-transparent text-gray-500 hover:text-gray-700'
              }`}
            >
              <ListTodo size={18} /> Active Polls 
              <span className={`ml-1 py-0.5 px-2 rounded-full text-xs ${activeTab === 'active' ? 'bg-blue-100 text-blue-700' : 'bg-gray-100 text-gray-600'}`}>
                {activePolls.length}
              </span>
            </button>
            <button 
              onClick={() => setActiveTab('history')} 
              className={`pb-3 px-1 text-sm font-semibold flex items-center gap-2 border-b-2 transition-colors ${
                activeTab === 'history' ? 'border-blue-600 text-blue-600' : 'border-transparent text-gray-500 hover:text-gray-700'
              }`}
            >
              <History size={18} /> Voting History
              <span className={`ml-1 py-0.5 px-2 rounded-full text-xs ${activeTab === 'history' ? 'bg-blue-100 text-blue-700' : 'bg-gray-100 text-gray-600'}`}>
                {historyPolls.length}
              </span>
            </button>
          </div>

          {/* Scrollable Polls Grid */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 pb-10 overflow-y-auto flex-1 content-start">
            {displayedPolls.length === 0 ? (
              <div className="col-span-full bg-white p-8 rounded-lg border border-gray-200 text-center text-gray-500 shadow-sm">
                {activeTab === 'active' 
                  ? "You're all caught up! There are no active polls waiting for your vote." 
                  : "You haven't voted in any polls yet."}
              </div>
            ) : (
              displayedPolls.map((poll) => {
                const hasVoted = poll.voters.includes(user._id);
                const totalVotes = poll.options.reduce((sum: number, opt: any) => sum + opt.votes, 0);

                return (
                  <Card key={poll._id} className="shadow-sm border border-gray-100 flex flex-col">
                    <CardHeader className="bg-gray-50/50 border-b border-gray-100 pb-4">
                      <CardTitle className="text-lg text-gray-800 leading-snug">{poll.question}</CardTitle>
                      <CardDescription className="text-xs mt-1">
                        Posted {new Date(poll.createdAt).toLocaleDateString()}
                      </CardDescription>
                    </CardHeader>
                    
                    <CardContent className="p-6 flex-grow flex flex-col">
                      {hasVoted ? (
                        /* HISTORY VIEW (Results Chart) */
                        <div className="space-y-4">
                          <div className="flex items-center gap-2 text-green-600 font-semibold text-sm mb-4">
                            <CheckCircle2 size={18} /> You voted on this poll
                          </div>
                          
                          {poll.options.map((opt: any) => {
                            const percentage = totalVotes === 0 ? 0 : Math.round((opt.votes / totalVotes) * 100);
                            return (
                              <div key={opt._id} className="space-y-1">
                                <div className="flex justify-between text-sm text-gray-700">
                                  <span>{opt.text}</span>
                                  <span className="font-medium">{percentage}% ({opt.votes})</span>
                                </div>
                                <div className="w-full bg-gray-100 rounded-full h-2.5 overflow-hidden">
                                  <div 
                                    className="bg-blue-600 h-2.5 rounded-full transition-all duration-1000 ease-out"
                                    style={{ width: `${percentage}%` }}
                                  ></div>
                                </div>
                              </div>
                            );
                          })}
                          <div className="text-right text-xs text-gray-400 mt-4">
                            Total Votes: {totalVotes}
                          </div>
                        </div>
                      ) : (
                        /* ACTIVE VIEW (Voting Form) */
                        <div className="flex flex-col h-full justify-between">
                          <div className="space-y-3 mb-6">
                            {poll.options.map((opt: any) => (
                              <label 
                                key={opt._id} 
                                className={`flex items-center p-3 border rounded-lg cursor-pointer transition-colors ${
                                  selectedOptions[poll._id] === opt._id ? 'border-blue-600 bg-blue-50/50' : 'border-gray-200 hover:bg-gray-50'
                                }`}
                              >
                                <input 
                                  type="radio" 
                                  name={`poll-${poll._id}`} 
                                  value={opt._id}
                                  checked={selectedOptions[poll._id] === opt._id}
                                  onChange={() => setSelectedOptions(prev => ({ ...prev, [poll._id]: opt._id }))}
                                  className="w-4 h-4 text-blue-600 focus:ring-blue-600 border-gray-300"
                                />
                                <span className="ml-3 text-sm font-medium text-gray-800">{opt.text}</span>
                              </label>
                            ))}
                          </div>
                          <Button 
                            onClick={() => handleVote(poll._id)} 
                            disabled={!selectedOptions[poll._id] || isVoting === poll._id}
                            className="w-full bg-blue-600 hover:bg-blue-700"
                          >
                            {isVoting === poll._id ? "Submitting..." : "Submit Vote"}
                          </Button>
                        </div>
                      )}
                    </CardContent>
                  </Card>
                );
              })
            )}
          </div>
          <Footer />
        </main>
      </div>
    </div>
  );
}