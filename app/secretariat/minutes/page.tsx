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
import { FileUp, FileText, Trash2, Download, Search } from 'lucide-react';
import Footer from '@/components/layout/Footer';

const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000';

export default function MinutesManagementPage() {
  const { user, isLoading } = useAuth();
  const router = useRouter();

  const [minutes, setMinutes] = useState<any[]>([]);
  const [title, setTitle] = useState('');
  const [file, setFile] = useState<File | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  
  const [formMessage, setFormMessage] = useState('');
  const [isUploading, setIsUploading] = useState(false);
  const [isDeletingId, setIsDeletingId] = useState<string | null>(null);

  useEffect(() => {
    if (!isLoading && (!user || (user.role !== 'Secretariat' && user.role !== 'Admin'))) {
      router.push('/login');
    }
  }, [user, isLoading, router]);

  const fetchMinutes = async () => {
    if (!user?.token) return;
    try {
      const res = await fetch(`${API_URL}/api/minutes`, {
        headers: { Authorization: `Bearer ${user.token}` }
      });
      if (res.ok) setMinutes(await res.json());
    } catch (error) {
      console.error("Failed to fetch minutes", error);
    }
  };

  useEffect(() => { fetchMinutes(); }, [user]);

  const handleUpload = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setFormMessage('');
    
    if (!title.trim() || !file) {
      setFormMessage('Please provide both a title and a PDF file.');
      return;
    }

    setIsUploading(true);
    
    const formData = new FormData();
    formData.append('title', title);
    formData.append('document', file); 

    try {
      const res = await fetch(`${API_URL}/api/minutes`, {
        method: 'POST',
        headers: { Authorization: `Bearer ${user?.token}` },
        body: formData 
      });

      if (res.ok) {
        setFormMessage('Document uploaded successfully! It is now visible on the Public Hub.');
        setTitle('');
        setFile(null);
        (document.getElementById('file-upload') as HTMLInputElement).value = '';
        fetchMinutes();
      } else {
        const data = await res.json();
        setFormMessage(data.message || 'Failed to upload document.');
      }
    } catch (error) {
      setFormMessage('Server error. Failed to upload.');
    } finally {
      setIsUploading(false);
    }
  };

  const handleDelete = async (id: string) => {
    if (!window.confirm("Are you sure you want to permanently delete this document? It will be removed from the Public Hub.")) return;
    
    setIsDeletingId(id);
    try {
      const res = await fetch(`${API_URL}/api/minutes/${id}`, {
        method: 'DELETE',
        headers: { Authorization: `Bearer ${user?.token}` }
      });
      if (res.ok) fetchMinutes();
    } catch (error) {
      console.error("Failed to delete minute", error);
    } finally {
      setIsDeletingId(null);
    }
  };

  if (isLoading) return <div className="min-h-screen flex items-center justify-center text-indigo-600 font-bold">Loading Workspace...</div>;
  if (!user) return null;

  const filteredMinutes = minutes.filter(m => m.title.toLowerCase().includes(searchQuery.toLowerCase()));

  return (
    <div className="h-screen bg-gray-50 flex flex-col overflow-hidden">
      <TopNav />

      <div className="flex flex-1 overflow-hidden relative">
        <SecretariatSidebar />

        <main className="flex-1 py-8 px-12 pr-24 flex flex-col gap-6 overflow-hidden">
          
          <div className="shrink-0">
            <h1 className="text-3xl font-extrabold text-gray-900 flex items-center gap-3">
              <FileUp className="text-indigo-600" size={32} /> Minutes Archive
            </h1>
            <p className="text-gray-500 mt-2">Upload official meeting minutes to make them accessible to all staff on the Public Hub.</p>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 flex-1 overflow-hidden pb-10">
            
            {/* COLUMN 1: Upload Form */}
            <Card className="shadow-sm border border-gray-100 flex flex-col h-max">
              <CardHeader className="bg-gray-50/50 border-b border-gray-100 py-4 shrink-0">
                <CardTitle className="text-lg text-gray-800 flex items-center gap-2">
                  <FileUp size={18} className="text-indigo-600"/> Upload New Document
                </CardTitle>
              </CardHeader>
              <CardContent className="p-6">
                {formMessage && (
                  <div className={`p-3 mb-4 text-sm rounded-md ${formMessage.includes('successfully') ? 'bg-green-50 text-green-600 border border-green-200' : 'bg-red-50 text-red-600 border border-red-200'}`}>
                    {formMessage}
                  </div>
                )}
                
                <form onSubmit={handleUpload} className="space-y-4">
                  <div className="space-y-2">
                    <Label htmlFor="title">Document Title</Label>
                    <Input 
                      id="title"
                      placeholder="e.g., Q3 Townhall Minutes - October" 
                      value={title} 
                      onChange={(e) => setTitle(e.target.value)} 
                      required 
                    />
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="file-upload">Upload PDF</Label>
                    {/* Fixed Centering: Added flex alignment and changed to a native <input> */}
                    <div className="border-2 border-dashed border-gray-300 rounded-lg p-6 flex flex-col items-center justify-center hover:bg-gray-50 transition-colors">
                      <input 
                        id="file-upload"
                        type="file" 
                        accept="application/pdf"
                        onChange={(e) => setFile(e.target.files ? e.target.files[0] : null)} 
                        className="block w-max text-sm text-gray-500 file:mr-4 file:py-2 file:px-4 file:rounded-full file:border-0 file:text-sm file:font-semibold file:bg-indigo-50 file:text-indigo-700 hover:file:bg-indigo-100 cursor-pointer outline-none"
                        required 
                      />
                    </div>
                  </div>

                  <Button type="submit" className="w-full bg-indigo-600 hover:bg-indigo-700 mt-4" disabled={isUploading}>
                    {isUploading ? "Uploading..." : "Publish to Public Hub"}
                  </Button>
                </form>
              </CardContent>
            </Card>

            {/* COLUMN 2 & 3: Document Library */}
            <div className="lg:col-span-2 flex flex-col h-full overflow-hidden">
              <div className="flex justify-between items-center mb-4 shrink-0">
                <h2 className="text-xl font-bold text-gray-800">Document Library</h2>
                
                <div className="relative w-64">
                  <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" size={16} />
                  <Input 
                    placeholder="Search documents..." 
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    className="pl-9 h-9 text-sm"
                  />
                </div>
              </div>
              
              {/* Enhanced Fallback Logic */}
              {minutes.length === 0 ? (
                <div className="bg-white p-8 rounded-lg border border-gray-200 text-center text-gray-500 shadow-sm shrink-0">
                  No documents have been uploaded yet.
                </div>
              ) : filteredMinutes.length === 0 ? (
                <div className="bg-white p-8 rounded-lg border border-gray-200 text-center text-gray-500 shadow-sm shrink-0">
                  No minutes are found matching your search.
                </div>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 overflow-y-auto pr-2 content-start">
                  {filteredMinutes.map((minute) => (
                    <Card key={minute._id} className="shadow-sm border border-gray-100 hover:border-indigo-200 transition-colors group">
                      <CardContent className="p-4">
                        <div className="flex items-start gap-3">
                          <div className="bg-red-50 p-2.5 rounded-lg text-red-500 shrink-0">
                            <FileText size={24} />
                          </div>
                          <div className="flex-1 min-w-0">
                            <h3 className="font-bold text-gray-900 text-sm truncate" title={minute.title}>{minute.title}</h3>
                            <p className="text-xs text-gray-500 mt-0.5">
                              Uploaded {new Date(minute.createdAt).toLocaleDateString()}
                            </p>
                            
                            <div className="flex items-center gap-3 mt-3">
                              <a 
                                href={`${API_URL}${minute.fileUrl}`} 
                                target="_blank" 
                                rel="noopener noreferrer"
                                className="inline-flex items-center gap-1 text-xs text-indigo-600 font-medium hover:underline"
                              >
                                <Download size={14} /> View PDF
                              </a>
                              
                              <button 
                                onClick={() => handleDelete(minute._id)}
                                disabled={isDeletingId === minute._id}
                                className="inline-flex items-center gap-1 text-xs text-gray-400 hover:text-red-600 transition-colors ml-auto"
                              >
                                {isDeletingId === minute._id ? "..." : <><Trash2 size={14}/> Delete</>}
                              </button>
                            </div>
                          </div>
                        </div>
                      </CardContent>
                    </Card>
                  ))}
                </div>
              )}
            </div>
            
          </div>
          <Footer />
        </main>
      </div>
    </div>
  );
}