'use client';

import React, { useState, useEffect } from 'react';
import { useAuth } from '@/context/AuthContext';
import { useRouter } from 'next/navigation';
import TopNav from '@/components/layout/TopNav';
import AdminSidebar from '@/components/layout/AdminSidebar';
import Footer from '@/components/layout/Footer';
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Users, UserPlus, Shield, ShieldCheck, Briefcase, UserCog, Mail, Lock, User } from 'lucide-react';

export default function UserManagementPage() {
  const { user, isLoading } = useAuth();
  const router = useRouter();

  const [allUsers, setAllUsers] = useState<any[]>([]);
  const [formData, setFormData] = useState({ name: '', email: '', password: '', role: 'Staff' });
  const [formMessage, setFormMessage] = useState<{ text: string, type: 'success' | 'error' } | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    if (!isLoading && (!user || user.role !== 'Admin')) {
      router.push('/login');
    }
  }, [user, isLoading, router]);

  const fetchUsers = async () => {
    if (!user?.token) return;
    try {
      const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000';
      const res = await fetch(`${API_URL}/api/users`, {
        headers: { Authorization: `Bearer ${user.token}` }
      });
      if (res.ok) setAllUsers(await res.json());
    } catch (error) {
      console.error(error);
    }
  };

  useEffect(() => { fetchUsers(); }, [user]);

  const handleCreateUser = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormMessage(null);
    setIsSubmitting(true);

    try {
      const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000';
      const res = await fetch(`${API_URL}/api/users`, {
        method: 'POST',
        headers: { 
          'Content-Type': 'application/json',
          Authorization: `Bearer ${user?.token}` 
        },
        body: JSON.stringify(formData)
      });

      if (res.ok) {
        setFormMessage({ text: 'User provisioned successfully!', type: 'success' });
        setFormData({ name: '', email: '', password: '', role: 'Staff' });
        fetchUsers(); 
        
        setTimeout(() => setFormMessage(null), 3000);
      } else {
        const data = await res.json();
        setFormMessage({ text: data.message || 'Failed to create user.', type: 'error' });
      }
    } catch (error) {
      setFormMessage({ text: 'Server error. Failed to create user.', type: 'error' });
    } finally {
      setIsSubmitting(false);
    }
  };

  if (isLoading) return <div className="min-h-screen flex items-center justify-center text-purple-600 font-bold">Loading Directory...</div>;
  if (!user) return null;

  return (
    <div className="h-screen bg-gray-50 flex flex-col overflow-hidden">
      <TopNav />

      <div className="flex flex-1 overflow-hidden relative">
        <AdminSidebar />

        <main className="flex-1 flex flex-col overflow-hidden">
          <div className="flex-1 py-8 px-12 pr-24 flex flex-col gap-6 overflow-hidden">
            <div className="shrink-0 flex items-center justify-between">
              <div>
                <h1 className="text-3xl font-extrabold text-gray-900 flex items-center gap-3">
                  <Users className="text-purple-600" size={32} /> User Directory
                </h1>
                <p className="text-gray-500 mt-2">Manage identities, assign access roles, and provision new accounts.</p>
              </div>
              <div className="bg-purple-100 text-purple-800 px-4 py-2 rounded-lg font-bold flex items-center gap-2 shadow-sm">
                <ShieldCheck size={18} /> {allUsers.length} Total Active Users
              </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 flex-1 min-h-0 pb-4">
              
              <Card className="shadow-sm border border-gray-100 flex flex-col shrink-0 h-max">
                <CardHeader className="bg-gradient-to-r from-purple-50 to-white border-b border-gray-100 py-4">
                  <CardTitle className="text-lg text-purple-900 flex items-center gap-2">
                    <UserPlus size={18} className="text-purple-600"/> Provision New Account
                  </CardTitle>
                </CardHeader>
                <CardContent className="p-6">
                  {formMessage && (
                    <div className={`p-3 mb-6 text-sm font-medium rounded-lg flex items-center gap-2 ${
                      formMessage.type === 'success' ? 'bg-green-50 text-green-700 border border-green-200' : 'bg-red-50 text-red-700 border border-red-200'
                    }`}>
                      {formMessage.type === 'success' ? <ShieldCheck size={16}/> : <Shield size={16}/>}
                      {formMessage.text}
                    </div>
                  )}
                  
                  <form onSubmit={handleCreateUser} className="space-y-5">
                    <div className="space-y-1.5">
                      <label className="text-xs font-bold text-gray-600 uppercase tracking-wider flex items-center gap-1.5"><User size={14}/> Full Name</label>
                      <Input required value={formData.name} onChange={(e) => setFormData({...formData, name: e.target.value})} placeholder="e.g., Jane Doe" className="bg-gray-50/50" />
                    </div>
                    
                    <div className="space-y-1.5">
                      <label className="text-xs font-bold text-gray-600 uppercase tracking-wider flex items-center gap-1.5"><Mail size={14}/> Email Address</label>
                      <Input type="email" required value={formData.email} onChange={(e) => setFormData({...formData, email: e.target.value})} placeholder="jane@neoconnect.com" className="bg-gray-50/50" />
                    </div>
                    
                    <div className="space-y-1.5">
                      <label className="text-xs font-bold text-gray-600 uppercase tracking-wider flex items-center gap-1.5"><Lock size={14}/> Temporary Password</label>
                      <Input type="password" required minLength={6} value={formData.password} onChange={(e) => setFormData({...formData, password: e.target.value})} placeholder="******" className="bg-gray-50/50" />
                      <p className="text-[10px] text-gray-400 mt-1">Must be at least 6 characters long.</p>
                    </div>
                    
                    <div className="space-y-1.5">
                      <label className="text-xs font-bold text-gray-600 uppercase tracking-wider flex items-center gap-1.5"><Shield size={14}/> System Role</label>
                      <select 
                        className="w-full h-10 px-3 py-2 rounded-md border border-gray-200 text-sm focus:outline-none focus:border-purple-500 focus:ring-1 focus:ring-purple-500 bg-gray-50/50"
                        value={formData.role}
                        onChange={(e) => setFormData({...formData, role: e.target.value})}
                      >
                        <option value="Staff">General Staff</option>
                        <option value="Case Manager">Case Manager</option>
                        <option value="Secretariat">Secretariat</option>
                        <option value="Admin">Admin (IT)</option>
                      </select>
                    </div>

                    <Button type="submit" className="w-full bg-purple-600 hover:bg-purple-700 text-white mt-2 shadow-sm transition-all" disabled={isSubmitting}>
                      {isSubmitting ? "Provisioning..." : "Create Account"}
                    </Button>
                  </form>
                </CardContent>
              </Card>

              <Card className="shadow-sm border border-gray-100 lg:col-span-2 flex flex-col overflow-hidden">
                <CardHeader className="bg-gray-50/50 border-b border-gray-100 py-4 shrink-0">
                  <CardTitle className="text-lg text-gray-800">Identity Master List</CardTitle>
                </CardHeader>
                <CardContent className="p-0 overflow-y-auto flex-1">
                  <table className="w-full text-left border-collapse">
                    <thead className="bg-gray-100 border-b border-gray-200 sticky top-0 z-10">
                      <tr>
                        <th className="py-3 px-6 text-xs font-semibold text-gray-500 uppercase tracking-wider">User Details</th>
                        <th className="py-3 px-6 text-xs font-semibold text-gray-500 uppercase tracking-wider">Access Role</th>
                        <th className="py-3 px-6 text-xs font-semibold text-gray-500 uppercase tracking-wider">Join Date</th>
                      </tr>
                    </thead>
                    <tbody>
                      {allUsers.map((u) => {
                        let roleBadge = 'bg-gray-100 text-gray-700';
                        let RoleIcon = Users;
                        
                        if (u.role === 'Admin') { roleBadge = 'bg-purple-100 text-purple-700 border border-purple-200'; RoleIcon = ShieldCheck; }
                        else if (u.role === 'Secretariat') { roleBadge = 'bg-blue-100 text-blue-700'; RoleIcon = UserCog; }
                        else if (u.role === 'Case Manager') { roleBadge = 'bg-orange-100 text-orange-700'; RoleIcon = Briefcase; }

                        return (
                          <tr key={u._id} className="border-b border-gray-100 hover:bg-purple-50/30 transition-colors">
                            <td className="py-4 px-6">
                              <div className="font-bold text-gray-900 text-sm">{u.name}</div>
                              <div className="text-xs text-gray-500 mt-0.5">{u.email}</div>
                            </td>
                            <td className="py-4 px-6">
                              <span className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md text-[11px] font-bold uppercase tracking-wider ${roleBadge}`}>
                                <RoleIcon size={12} /> {u.role}
                              </span>
                            </td>
                            <td className="py-4 px-6 text-sm text-gray-500 font-medium">
                              {new Date(u.createdAt).toLocaleDateString()}
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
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