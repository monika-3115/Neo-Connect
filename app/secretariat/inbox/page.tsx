'use client';

import React, { useState, useEffect } from 'react';
import { useAuth } from '@/context/AuthContext';
import { useRouter } from 'next/navigation';
import TopNav from '@/components/layout/TopNav';
import SecretariatSidebar from '@/components/layout/SecretariatSidebar';
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Inbox, UserPlus, Clock, AlertTriangle, ArrowUpDown, Search, X, Paperclip, RefreshCw, User, CheckCircle, History } from 'lucide-react';

const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000';

export default function CaseInboxPage() {
  const { user, isLoading } = useAuth();
  const router = useRouter();

  const [cases, setCases] = useState<any[]>([]);
  const [managers, setManagers] = useState<any[]>([]);
  const [selectedManagers, setSelectedManagers] = useState<Record<string, string>>({});
  const [isAssigning, setIsAssigning] = useState<string | null>(null);

  const [selectedCase, setSelectedCase] = useState<any | null>(null);
  const [sortBySeverity, setSortBySeverity] = useState(false);
  const [dropdownOpenFor, setDropdownOpenFor] = useState<string | null>(null);
  const [managerSearch, setManagerSearch] = useState('');
  
  const [activeTab, setActiveTab] = useState<'inbox' | 'history'>('inbox');

  useEffect(() => {
    if (!isLoading && (!user || (user.role !== 'Secretariat' && user.role !== 'Admin'))) {
      router.push('/login');
    }
  }, [user, isLoading, router]);

  useEffect(() => {
    const fetchData = async () => {
      if (!user?.token) return;
      try {
        const caseRes = await fetch(`${API_URL}/api/cases`, {
          headers: { Authorization: `Bearer ${user.token}` }
        });
        
        const userRes = await fetch(`${API_URL}/api/users/managers`, {
          headers: { Authorization: `Bearer ${user.token}` }
        });

        if (caseRes.ok) {
          const allCases = await caseRes.json();
          setCases(allCases);
          
          const initialSelections: Record<string, string> = {};
          allCases.forEach((c: any) => {
            if (c.assignedManagerId) initialSelections[c._id] = c.assignedManagerId;
          });
          setSelectedManagers(initialSelections);
        }
        
        if (userRes.ok) {
          const fetchedManagers = await userRes.json();
          setManagers(fetchedManagers); 
        }
      } catch (error) {
        console.error("Failed to fetch inbox data", error);
      }
    };
    fetchData();
  }, [user]);

  const handleAssign = async (caseId: string, e?: React.MouseEvent) => {
    if (e) e.stopPropagation();
    
    const managerId = selectedManagers[caseId];
    if (!managerId) return;

    setIsAssigning(caseId);
    try {
      const res = await fetch(`${API_URL}/api/cases/${caseId}/assign`, {
        method: 'PUT',
        headers: { 
          'Content-Type': 'application/json',
          Authorization: `Bearer ${user?.token}` 
        },
        body: JSON.stringify({ managerId })
      });

      if (res.ok) {
        setCases(cases.map(c => c._id === caseId ? { ...c, status: c.status === 'New' ? 'Assigned' : c.status, assignedManagerId: managerId } : c));
        setDropdownOpenFor(null);
        
        if (selectedCase && selectedCase._id === caseId) {
          setSelectedCase({ ...selectedCase, status: selectedCase.status === 'New' ? 'Assigned' : selectedCase.status, assignedManagerId: managerId });
        }
      }
    } catch (error) {
      console.error("Error assigning case", error);
    } finally {
      setIsAssigning(null);
    }
  };

  if (isLoading) return <div className="min-h-screen flex items-center justify-center text-indigo-600 font-bold">Loading Inbox...</div>;
  if (!user) return null;

  const severityWeight: Record<string, number> = { High: 3, Medium: 2, Low: 1 };
  
  const sortedCases = [...cases].sort((a, b) => {
    if (sortBySeverity) {
      return (severityWeight[b.severity] || 0) - (severityWeight[a.severity] || 0);
    } else {
      if (a.status === 'Escalated' && b.status !== 'Escalated') return -1;
      if (a.status === 'New' && b.status !== 'New' && b.status !== 'Escalated') return -1;
      return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime();
    }
  });

  const inboxCases = sortedCases.filter(c => c.status === 'New' || c.status === 'Escalated');
  const historyCases = sortedCases.filter(c => c.status === 'Assigned' || c.status === 'In Progress' || c.status === 'Resolved');
  
  const displayedCases = activeTab === 'inbox' ? inboxCases : historyCases;
  const filteredManagers = managers.filter(m => m.name.toLowerCase().includes(managerSearch.toLowerCase()));

  const getManagerName = (managerId: string) => {
    return managers.find(m => m._id === managerId)?.name || "Unknown Manager";
  };

  return (
    <div className="h-screen bg-gray-50 flex flex-col overflow-hidden">
      <TopNav />

      <div className="flex flex-1 overflow-hidden">
        <SecretariatSidebar />

        <main className="flex-1 py-8 px-12 pr-24 flex flex-col gap-6 overflow-hidden relative">
          
          <div className="shrink-0">
            <h1 className="text-3xl font-extrabold text-gray-900 flex items-center gap-3">
              <Inbox className="text-indigo-600" size={32} /> Secretariat Inbox
            </h1>
            <p className="text-gray-500 mt-2">Triage incoming complaints and view your assignment history.</p>
          </div>

          <div className="flex space-x-6 border-b border-gray-200 shrink-0">
            <button 
              onClick={() => setActiveTab('inbox')} 
              className={`pb-3 px-1 text-sm font-semibold flex items-center gap-2 border-b-2 transition-colors ${
                activeTab === 'inbox' ? 'border-indigo-600 text-indigo-600' : 'border-transparent text-gray-500 hover:text-gray-700'
              }`}
            >
              <AlertTriangle size={18} className={activeTab === 'inbox' ? 'text-indigo-600' : 'text-gray-400'} /> 
              Action Required ({inboxCases.length})
            </button>
            <button 
              onClick={() => setActiveTab('history')} 
              className={`pb-3 px-1 text-sm font-semibold flex items-center gap-2 border-b-2 transition-colors ${
                activeTab === 'history' ? 'border-indigo-600 text-indigo-600' : 'border-transparent text-gray-500 hover:text-gray-700'
              }`}
            >
              <History size={18} className={activeTab === 'history' ? 'text-indigo-600' : 'text-gray-400'} /> 
              Assigned History ({historyCases.length})
            </button>
          </div>

          <Card className="shadow-sm border border-gray-100 flex-1 flex flex-col overflow-hidden">
            <CardHeader className="bg-gray-50/50 border-b border-gray-100 py-4 shrink-0">
              <CardTitle className="text-lg text-gray-800">
                {activeTab === 'inbox' ? "Incoming & Escalated Cases" : "Previously Assigned Cases"}
              </CardTitle>
            </CardHeader>
            <CardContent className="p-0 overflow-y-auto flex-1 relative pb-48">
              {displayedCases.length === 0 ? (
                <div className="p-12 text-center text-gray-500">
                  {activeTab === 'inbox' ? "Inbox is empty! Great job." : "You haven't assigned any cases yet."}
                </div>
              ) : (
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="bg-gray-100 border-b border-gray-200 sticky top-0 z-10">
                      <th className="py-3 px-6 text-xs font-semibold text-gray-600 uppercase">
                        <div className="flex items-center gap-2 w-max">
                          Case Details 
                          <button 
                            onClick={() => setSortBySeverity(!sortBySeverity)}
                            className="p-1 hover:bg-gray-200 rounded transition-colors"
                          >
                            <ArrowUpDown size={14} className={sortBySeverity ? 'text-indigo-600' : 'text-gray-400'} />
                          </button>
                        </div>
                      </th>
                      <th className="py-3 px-6 text-xs font-semibold text-gray-600 uppercase">Submitter</th>
                      <th className="py-3 px-6 text-xs font-semibold text-gray-600 uppercase">Status</th>
                      <th className="py-3 px-6 text-xs font-semibold text-gray-600 uppercase">
                        {activeTab === 'inbox' ? 'Assign Manager' : 'Manage Assignment'}
                      </th>
                    </tr>
                  </thead>
                  <tbody>
                    {displayedCases.map((c) => {
                      let severityBadge = '';
                      if (c.severity === 'High') severityBadge = 'bg-red-100 text-red-700';
                      else if (c.severity === 'Medium') severityBadge = 'bg-yellow-100 text-yellow-700';
                      else if (c.severity === 'Low') severityBadge = 'bg-green-100 text-green-700';

                      const isAssigned = !!c.assignedManagerId;

                      return (
                        <tr 
                          key={c._id} 
                          onClick={() => {
                            setSelectedCase(c);
                            setDropdownOpenFor(null);
                          }} 
                          className="border-b border-gray-100 hover:bg-gray-50 align-top transition-colors cursor-pointer"
                        >
                          <td className="py-4 px-6">
                            <div className="font-bold text-gray-900 flex items-center gap-2">
                              {c.trackingId}
                              <span className={`px-2 py-0.5 text-[10px] rounded-full uppercase font-bold ${severityBadge}`}>
                                {c.severity}
                              </span>
                              {c.attachmentUrl && <span title="Has Attachment"><Paperclip size={14} className="text-gray-400" /></span>}
                            </div>
                            <div className="text-xs text-gray-500 mt-1 font-medium">{c.category} • {c.department}</div>
                            <p className="text-sm text-gray-700 mt-2 line-clamp-2 pr-4">{c.description}</p>
                            <div className="text-xs text-gray-400 mt-2 flex items-center gap-1">
                              <Clock size={12} /> {new Date(c.createdAt).toLocaleString()}
                            </div>
                          </td>

                          <td className="py-4 px-6">
                            <div className="text-sm font-medium text-gray-900">
                              {c.isAnonymous ? "Anonymous" : (c.submitterId?.name || "Unknown")}
                            </div>
                            <div className="text-xs text-gray-500">
                              {c.isAnonymous ? "Identity Hidden" : (c.submitterId?.email || "")}
                            </div>
                          </td>

                          <td className="py-4 px-6">
                            <span className={`px-2.5 py-1 rounded-full text-xs font-bold flex w-max items-center gap-1.5 ${
                              c.status === 'New' ? 'bg-indigo-100 text-indigo-700' :
                              c.status === 'Escalated' ? 'bg-red-100 text-red-700 border border-red-200' :
                              c.status === 'Resolved' ? 'bg-green-100 text-green-700' :
                              c.status === 'In Progress' ? 'bg-blue-100 text-blue-700' :
                              'bg-gray-100 text-gray-700'
                            }`}>
                              {c.status === 'Escalated' && <AlertTriangle size={12} />}
                              {c.status === 'Resolved' && <CheckCircle size={12} />}
                              {c.status}
                            </span>
                            
                            {isAssigned && activeTab === 'history' && (
                              <div className="mt-3 flex items-center gap-1.5 text-[11px] text-gray-600 bg-white border border-gray-200 shadow-sm px-2 py-1.5 rounded-md w-max">
                                <User size={12} className="text-indigo-500" />
                                <span>Assigned to: <strong className="text-gray-900">{getManagerName(c.assignedManagerId)}</strong></span>
                              </div>
                            )}
                          </td>

                          <td className="py-4 px-6 relative">
                            {c.status === 'Resolved' ? (
                              <span className="text-sm text-gray-400 italic">Case Closed</span>
                            ) : (
                              <div className="flex flex-col gap-2">
                                <div className="relative">
                                  <div 
                                    className="w-full border border-gray-300 rounded-md p-2 text-sm bg-white cursor-pointer hover:border-indigo-400 flex justify-between items-center"
                                    onClick={(e) => {
                                      e.stopPropagation(); 
                                      setDropdownOpenFor(dropdownOpenFor === c._id ? null : c._id);
                                      setManagerSearch('');
                                    }}
                                  >
                                    <span className={selectedManagers[c._id] ? 'text-gray-900' : 'text-gray-400'}>
                                      {selectedManagers[c._id] ? getManagerName(selectedManagers[c._id]) : "Select Manager..."}
                                    </span>
                                  </div>

                                  {dropdownOpenFor === c._id && (
                                    <div 
                                      className="absolute z-50 w-full mt-1 bg-white border border-gray-200 rounded-md shadow-lg"
                                      onClick={(e) => e.stopPropagation()}
                                    >
                                      <div className="p-2 border-b border-gray-100 flex items-center gap-2">
                                        <Search size={14} className="text-gray-400" />
                                        <input 
                                          autoFocus
                                          type="text" 
                                          placeholder="Search..." 
                                          className="w-full outline-none text-sm text-gray-700"
                                          value={managerSearch}
                                          onChange={(e) => setManagerSearch(e.target.value)}
                                        />
                                      </div>
                                      <div className="max-h-40 overflow-y-auto">
                                        {filteredManagers.length === 0 ? (
                                          <div className="p-3 text-sm text-gray-500 text-center italic">
                                            No results found
                                          </div>
                                        ) : (
                                          filteredManagers.map(m => (
                                            <div 
                                              key={m._id}
                                              className="p-2 text-sm text-gray-700 hover:bg-indigo-50 hover:text-indigo-700 cursor-pointer"
                                              onClick={() => {
                                                setSelectedManagers(prev => ({ ...prev, [c._id]: m._id }));
                                                setDropdownOpenFor(null);
                                              }}
                                            >
                                              {m.name}
                                            </div>
                                          ))
                                        )}
                                      </div>
                                    </div>
                                  )}
                                </div>
                                
                                {/* REASSIGN BUTTON: Changed to Peach! */}
                                <Button 
                                  size="sm" 
                                  onClick={(e) => handleAssign(c._id, e)}
                                  disabled={!selectedManagers[c._id] || isAssigning === c._id || selectedManagers[c._id] === c.assignedManagerId}
                                  className={`w-full flex items-center gap-2 transition-colors ${
                                    isAssigned 
                                      ? 'bg-[#FFDAB9] text-orange-900 hover:bg-[#FFC085] border border-orange-200 shadow-sm' 
                                      : 'bg-indigo-600 text-white hover:bg-indigo-700'
                                  }`}
                                >
                                  {isAssigning === c._id ? "Processing..." : isAssigned ? <><RefreshCw size={14} /> Reassign</> : <><UserPlus size={14} /> Assign</>}
                                </Button>
                              </div>
                            )}
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              )}
            </CardContent>
          </Card>
          <footer />
        </main>
      </div>

      {/* --- POPUP MODAL --- */}
      {selectedCase && (
        <div 
          className="fixed inset-0 bg-black/40 z-[100] flex items-center justify-center p-6"
          onClick={() => {
            setSelectedCase(null);
            setDropdownOpenFor(null);
          }} 
        >
          <div 
            className="bg-white rounded-xl shadow-2xl max-w-5xl w-full max-h-[90vh] flex flex-col overflow-hidden animate-in fade-in zoom-in-95 duration-200"
            onClick={(e) => e.stopPropagation()} 
          >
            <div className="bg-gray-50 border-b border-gray-200 p-6 flex justify-between items-start shrink-0">
              <div>
                <h2 className="text-2xl font-bold text-gray-900">{selectedCase.trackingId}</h2>
                <div className="text-sm text-gray-500 mt-1">
                  Submitted on {new Date(selectedCase.createdAt).toLocaleString()}
                </div>
              </div>
              <button 
                onClick={() => {
                  setSelectedCase(null);
                  setDropdownOpenFor(null);
                }}
                className="p-2 bg-gray-200 hover:bg-red-100 hover:text-red-600 rounded-full transition-colors"
              >
                <X size={20} />
              </button>
            </div>

            <div className="p-6 overflow-y-auto flex-1 grid grid-cols-1 lg:grid-cols-2 gap-8">
              
              <div>
                <div className="grid grid-cols-2 gap-4 mb-6 bg-gray-50 p-4 rounded-lg border border-gray-100">
                  <div>
                    <span className="block text-xs font-bold text-gray-500 uppercase mb-1">Submitter</span>
                    <span className="text-sm text-gray-900 font-medium">
                      {selectedCase.isAnonymous ? "Anonymous" : (selectedCase.submitterId?.name || "Unknown")}
                    </span>
                  </div>
                  <div>
                    <span className="block text-xs font-bold text-gray-500 uppercase mb-1">Status</span>
                    <span className="text-sm font-bold text-indigo-600">{selectedCase.status}</span>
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

                <div className="mb-6">
                  <span className="block text-sm font-bold text-gray-900 mb-2">Complaint Description</span>
                  <p className="text-gray-700 whitespace-pre-wrap leading-relaxed bg-white p-4 border border-gray-200 rounded-lg">
                    {selectedCase.description}
                  </p>
                </div>
                
                {selectedCase.status !== 'Resolved' && (
                  <div className="bg-indigo-50 border border-indigo-100 p-4 rounded-lg mt-auto">
                    <span className="block text-sm font-bold text-indigo-900 mb-2">
                      {selectedCase.assignedManagerId ? "Case Assignment Details" : "Assign Case Manager"}
                    </span>

                    {selectedCase.assignedManagerId && (
                      <div className="mb-4 text-[13px] text-indigo-800 bg-indigo-100/60 p-2.5 rounded border border-indigo-200 flex items-center gap-2">
                        <User size={14} className="text-indigo-600" /> 
                        Currently handled by: <strong className="font-extrabold">{getManagerName(selectedCase.assignedManagerId)}</strong>
                      </div>
                    )}

                    <div className="flex gap-2 relative">
                      <div className="relative flex-1">
                        <div 
                          className="w-full border border-indigo-200 rounded-md p-2 text-sm bg-white cursor-pointer flex justify-between items-center"
                          onClick={() => {
                            setDropdownOpenFor(dropdownOpenFor === 'modal' ? null : 'modal');
                            setManagerSearch('');
                          }}
                        >
                          <span className={selectedManagers[selectedCase._id] ? 'text-gray-900' : 'text-gray-400'}>
                            {selectedManagers[selectedCase._id] ? getManagerName(selectedManagers[selectedCase._id]) : "Select Manager..."}
                          </span>
                        </div>

                        {dropdownOpenFor === 'modal' && (
                          <div className="absolute bottom-full mb-1 z-50 w-full bg-white border border-gray-200 rounded-md shadow-lg">
                            <div className="p-2 border-b border-gray-100 flex items-center gap-2">
                              <Search size={14} className="text-gray-400" />
                              <input 
                                autoFocus
                                type="text" 
                                placeholder="Search..." 
                                className="w-full outline-none text-sm text-gray-700"
                                value={managerSearch}
                                onChange={(e) => setManagerSearch(e.target.value)}
                              />
                            </div>
                            <div className="max-h-40 overflow-y-auto">
                              {filteredManagers.length === 0 ? (
                                <div className="p-3 text-sm text-gray-500 text-center italic">No results found</div>
                              ) : (
                                filteredManagers.map(m => (
                                  <div 
                                    key={m._id}
                                    className="p-2 text-sm text-gray-700 hover:bg-indigo-50 hover:text-indigo-700 cursor-pointer"
                                    onClick={() => {
                                      setSelectedManagers(prev => ({ ...prev, [selectedCase._id]: m._id }));
                                      setDropdownOpenFor(null);
                                    }}
                                  >
                                    {m.name}
                                  </div>
                                ))
                              )}
                            </div>
                          </div>
                        )}
                      </div>
                      
                      {/* REASSIGN BUTTON IN MODAL: Changed to Peach! */}
                      <Button 
                        onClick={() => handleAssign(selectedCase._id)}
                        disabled={!selectedManagers[selectedCase._id] || isAssigning === selectedCase._id || selectedManagers[selectedCase._id] === selectedCase.assignedManagerId}
                        className={`whitespace-nowrap transition-colors ${
                          selectedCase.assignedManagerId 
                            ? 'bg-[#FFDAB9] text-orange-900 hover:bg-[#FFC085] border border-orange-200 shadow-sm' 
                            : 'bg-indigo-600 hover:bg-indigo-700 text-white'
                        }`}
                      >
                        {isAssigning === selectedCase._id ? "Saving..." : selectedCase.assignedManagerId ? "Update Assignment" : "Assign Case"}
                      </Button>
                    </div>
                  </div>
                )}
              </div>

              <div className="flex flex-col h-full">
                <span className="block text-sm font-bold text-gray-900 mb-2 flex items-center gap-2">
                  <Paperclip size={16} /> Attached Evidence
                </span>
                
                <div className="border border-gray-200 rounded-lg overflow-hidden bg-gray-100 flex-1 flex items-center justify-center min-h-[300px]">
                  {selectedCase.attachmentUrl ? (
                    selectedCase.attachmentUrl.toLowerCase().endsWith('.pdf') ? (
                      <a 
                        href={`${API_URL}${selectedCase.attachmentUrl}`} 
                        target="_blank" 
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-2 px-6 py-3 bg-white text-blue-700 font-bold rounded shadow hover:shadow-md transition-all"
                      >
                        Click to View PDF Document
                      </a>
                    ) : (
                      <img 
                        src={`${API_URL}${selectedCase.attachmentUrl}`} 
                        alt="Case Attachment" 
                        className="w-full h-full object-contain"
                      />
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
    </div>
  );
}