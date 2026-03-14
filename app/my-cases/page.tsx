'use client';

import React, { useState, useEffect } from 'react';
import { useAuth } from '@/context/AuthContext';
import { useRouter } from 'next/navigation';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import StaffSidebar from '@/components/layout/StaffSidebar';
import TopNav from '@/components/layout/TopNav';
import Footer from '@/components/layout/Footer';

const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000';

export default function MyCasesPage() {
  const { user, logout, isLoading } = useAuth();
  const router = useRouter();

  useEffect(() => {
    if (!isLoading) {
      if (!user) router.push('/login');
      else if (user.role !== 'Staff') router.push('/login');
    }
  }, [user, isLoading, router]);

  const [category, setCategory] = useState('Safety');
  const [department, setDepartment] = useState('');
  const [location, setLocation] = useState('');
  const [severity, setSeverity] = useState('Low');
  const [description, setDescription] = useState('');
  const [isAnonymous, setIsAnonymous] = useState(false);
  const [file, setFile] = useState<File | null>(null);

  const [isSubmitting, setIsSubmitting] = useState(false);
  const [message, setMessage] = useState('');
  const [myCases, setMyCases] = useState<any[]>([]);
  const [hiddenCases, setHiddenCases] = useState<string[]>([]); // For soft-deleting history

  // Load hidden cases from local storage on mount
  useEffect(() => {
    const hidden = JSON.parse(localStorage.getItem('hiddenNeoCases') || '[]');
    setHiddenCases(hidden);
  }, []);

  const fetchMyCases = async () => {
    try {
      const res = await fetch(`${API_URL}/api/cases`, {
        headers: { Authorization: `Bearer ${user?.token}` }
      });
      if (res.ok) {
        const data = await res.json();
        setMyCases(data);
      }
    } catch (error) {
      console.error("Failed to fetch cases", error);
    }
  };

  useEffect(() => {
    if (user?.token) fetchMyCases();
  }, [user]);

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setIsSubmitting(true);
    setMessage('');

    const formData = new FormData();
    formData.append('category', category);
    formData.append('department', department);
    formData.append('location', location);
    formData.append('severity', severity);
    formData.append('description', description);
    formData.append('isAnonymous', isAnonymous.toString());
    if (file) formData.append('attachment', file);

    try {
      const res = await fetch(`${API_URL}/api/cases`, {
        method: 'POST',
        headers: { Authorization: `Bearer ${user?.token}` },
        body: formData,
      });

      if (res.ok) {
        setMessage('Case submitted successfully!');
        setDepartment('');
        setLocation('');
        setDescription('');
        setFile(null);
        fetchMyCases();
      } else {
        setMessage('Failed to submit case.');
      }
    } catch (error) {
      setMessage('Server error.');
    } finally {
      setIsSubmitting(false);
    }
  };

  // Function to hide a case locally without deleting from DB
  const handleHideCase = (caseId: string) => {
    const updatedHidden = [...hiddenCases, caseId];
    setHiddenCases(updatedHidden);
    localStorage.setItem('hiddenNeoCases', JSON.stringify(updatedHidden));
  };

  if (isLoading) return <div className="min-h-screen flex items-center justify-center text-blue-600 font-bold">Loading Dashboard...</div>;
  if (!user) return null;

  // Filter out cases the user has chosen to hide
  const visibleCases = myCases.filter(c => !hiddenCases.includes(c._id));

  return (
    // Changed to h-screen and overflow-hidden to stop the whole page from scrolling
    <div className="h-screen bg-gray-50 flex flex-col overflow-hidden">

      <TopNav />
      <div className="flex flex-1 overflow-hidden">
      <StaffSidebar />

      {/* Main content area takes up remaining height */}
      <main className="flex-grow p-6 max-w-7xl mx-auto w-full grid grid-cols-1 lg:grid-cols-2 gap-8 overflow-hidden ml-16">
        
        {/* Left Column: Form (Allows its own scrolling if screen is tiny) */}
        <div className="overflow-y-auto pr-2 h-full pb-10">
          <Card className="shadow-md">
            <CardHeader>
              <CardTitle>Submit Feedback or Complaint</CardTitle>
              <CardDescription>Your voice matters. Fill out the details below.</CardDescription>
            </CardHeader>
            <CardContent>
              {message && (
                <div className={`p-3 mb-4 text-sm rounded-md ${message.includes('success') ? 'bg-green-50 text-green-600 border border-green-200' : 'bg-red-50 text-red-600 border border-red-200'}`}>
                  {message}
                </div>
              )}
              <form onSubmit={handleSubmit} className="space-y-4">
                
                {/* Sleek Toggle Button for Anonymous */}
                <div className="flex items-center bg-gray-50 p-3 rounded-md border border-gray-200">
                  <label className="relative inline-flex items-center cursor-pointer">
                    <input 
                      type="checkbox" 
                      className="sr-only peer" 
                      checked={isAnonymous}
                      onChange={(e) => setIsAnonymous(e.target.checked)}
                    />
                    <div className="w-11 h-6 bg-gray-300 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-blue-600"></div>
                    <span className="ml-3 text-sm font-medium text-gray-700">Submit Anonymously (Hides identity from management)</span>
                  </label>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label>Category</Label>
                    <select value={category} onChange={(e) => setCategory(e.target.value)} className="w-full border rounded-md p-2 text-sm bg-white focus:ring-2 focus:ring-blue-600 outline-none">
                      <option value="Safety">Safety</option>
                      <option value="Policy">Policy</option>
                      <option value="Facilities">Facilities</option>
                      <option value="HR">HR</option>
                      <option value="Other">Other</option>
                    </select>
                  </div>
                  <div className="space-y-2">
                    <Label>Severity</Label>
                    <select value={severity} onChange={(e) => setSeverity(e.target.value)} className="w-full border rounded-md p-2 text-sm bg-white focus:ring-2 focus:ring-blue-600 outline-none">
                      <option value="Low">Low</option>
                      <option value="Medium">Medium</option>
                      <option value="High">High</option>
                    </select>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label>Department</Label>
                    <Input placeholder="e.g., Engineering" value={department} onChange={(e) => setDepartment(e.target.value)} required />
                  </div>
                  <div className="space-y-2">
                    <Label>Location</Label>
                    <Input placeholder="e.g., Floor 3" value={location} onChange={(e) => setLocation(e.target.value)} required />
                  </div>
                </div>

                <div className="space-y-2">
                  <Label>Description</Label>
                  <textarea 
                    className="w-full border rounded-md p-2 text-sm min-h-[100px] focus:ring-2 focus:ring-blue-600 outline-none" 
                    placeholder="Describe the issue in detail..." 
                    value={description} 
                    onChange={(e) => setDescription(e.target.value)} 
                    required 
                  />
                </div>

                <div className="space-y-2">
                  <Label>Attachment (Optional PDF/Image)</Label>
                  {/* Styled File Input */}
                  <Input 
                    type="file" 
                    accept=".pdf, image/*" 
                    onChange={(e) => setFile(e.target.files?.[0] || null)} 
                    className="file:bg-gray-200 file:text-gray-800 file:border-0 file:mr-4 file:px-4 file:py-1 file:rounded-md hover:file:bg-gray-300 cursor-pointer pt-1"
                  />
                </div>

                <Button type="submit" className="w-full bg-blue-600 hover:bg-blue-700 text-white" disabled={isSubmitting}>
                  {isSubmitting ? "Submitting..." : "Submit Case"}
                </Button>
              </form>
            </CardContent>
          </Card>
        </div>

        {/* Right Column: Scrollable Cases List */}
        <div className="flex flex-col h-full overflow-hidden pb-10">
          <h2 className="text-2xl font-bold text-gray-800 mb-4 shrink-0">My Recent Submissions</h2>
          {visibleCases.length === 0 ? (
            <div className="bg-white p-6 rounded-lg border border-gray-200 text-center text-gray-500 shadow-sm shrink-0">
              You haven't submitted any cases yet (or you've hidden them all).
            </div>
          ) : (
            // This is the container that will independently scroll!
            <div className="space-y-4 overflow-y-auto pr-2 flex-grow">
              {visibleCases.map((c) => (
                <Card key={c._id} className="shadow-sm border-l-4 border-l-blue-600">
                  <CardContent className="p-4 flex flex-col gap-2 relative">
                    {/* Hide Button */}
                    <button 
                      onClick={() => handleHideCase(c._id)}
                      className="absolute top-4 right-4 text-xs text-gray-400 hover:text-red-500 hover:underline"
                    >
                      Hide from History
                    </button>

                    <div className="flex justify-between items-start pr-24">
                      <span className="font-bold text-gray-800">{c.trackingId}</span>
                    </div>
                    
                    <div className="flex gap-2 mt-1">
                      <span className={`px-2 py-0.5 rounded text-xs font-bold ${
                        c.status === 'Resolved' ? 'bg-green-100 text-green-700' :
                        c.status === 'Escalated' ? 'bg-red-100 text-red-700' :
                        c.status === 'In Progress' ? 'bg-blue-100 text-blue-700' :
                        'bg-gray-100 text-gray-700'
                      }`}>
                        Status: {c.status}
                      </span>
                      {c.isAnonymous && (
                        <span className="px-2 py-0.5 rounded text-xs font-bold bg-purple-100 text-purple-700">
                          Anonymous
                        </span>
                      )}
                    </div>

                    <div className="text-sm font-semibold mt-2">{c.category} • {c.department}</div>
                    <p className="text-sm text-gray-600 line-clamp-2">{c.description}</p>
                    <div className="text-xs text-gray-400 mt-2">
                      Submitted: {new Date(c.createdAt).toLocaleDateString()}
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          )}
        </div>
        <Footer />
      </main>
      </div>
    </div>
  );
}