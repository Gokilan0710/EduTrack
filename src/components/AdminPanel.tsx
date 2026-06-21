/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { FacultyRegistrationRequest, FacultyGrade } from '../types';
import { 
  Users, 
  CheckCircle, 
  XCircle, 
  Trash2, 
  UserX, 
  Clock, 
  Shield, 
  LogOut,
  Sliders,
  Award,
  Search,
  Check,
  UserCheck
} from 'lucide-react';

interface AdminPanelProps {
  requests: FacultyRegistrationRequest[];
  onApprove: (id: string) => void;
  onReject: (id: string) => void;
  onDeactivate: (id: string) => void;
  onLogout: () => void;
}

export default function AdminPanel({ 
  requests, 
  onApprove, 
  onReject, 
  onDeactivate, 
  onLogout 
}: AdminPanelProps) {
  const [searchTerm, setSearchTerm] = useState('');

  const pendingRequests = requests.filter(r => r.status === 'pending');
  const approvedFaculties = requests.filter(r => r.status === 'approved');

  const filteredApproved = approvedFaculties.filter(f => 
    f.fullName.toLowerCase().includes(searchTerm.toLowerCase()) || 
    f.registrationNumber.toLowerCase().includes(searchTerm.toLowerCase()) ||
    f.username.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="min-h-screen bg-slate-50 text-slate-800">
      
      {/* Top Admin Navigation Header */}
      <nav className="bg-[#0f172a] text-white py-4 px-6 sticky top-0 z-50 shadow-md">
        <div className="max-w-7xl mx-auto flex justify-between items-center">
          <div className="flex items-center gap-3">
            <div className="bg-indigo-600 p-2 rounded-xl text-white">
              <Shield size={20} />
            </div>
            <div>
              <span className="font-bold tracking-tight text-lg block leading-none">EduTrack</span>
              <span className="text-[10px] text-indigo-300 font-mono tracking-wider uppercase font-semibold">Superuser Console</span>
            </div>
          </div>
          
          <button
            onClick={onLogout}
            className="flex items-center gap-2 px-3.5 py-1.5 bg-slate-800 hover:bg-slate-700 hover:text-red-300 transition-all rounded-lg text-xs font-semibold text-slate-300"
            id="admin-logout-btn"
          >
            <LogOut size={14} />
            Logout
          </button>
        </div>
      </nav>

      {/* Main Admin Content Workspace */}
      <main className="max-w-7xl mx-auto px-4 md:px-6 py-8">
        
        {/* Statistics Widgets */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-6 mb-8">
          <div className="bg-white border border-slate-200 rounded-2xl p-5 shadow-sm relative overflow-hidden">
            <div className="absolute right-[-10px] bottom-[-10px] text-slate-100 font-bold z-0">
              <Users size={110} />
            </div>
            <div className="relative z-10">
              <span className="text-xs text-slate-400 font-semibold uppercase tracking-wider">Total Registered Faculty</span>
              <p className="text-4xl font-extrabold text-slate-950 mt-1 font-mono">{approvedFaculties.length}</p>
              <div className="h-1 bg-indigo-600 rounded mt-3 w-1/4"></div>
            </div>
          </div>

          <div className="bg-white border border-slate-200 rounded-2xl p-5 shadow-sm relative overflow-hidden">
            <div className="absolute right-[-10px] bottom-[-10px] text-amber-50 z-0">
              <Clock size={110} />
            </div>
            <div className="relative z-10">
              <span className="text-xs text-amber-600 font-semibold uppercase tracking-wider">Pending Registrations</span>
              <p className="text-4xl font-extrabold text-amber-600 mt-1 font-mono">{pendingRequests.length}</p>
              {pendingRequests.length > 0 ? (
                <div className="h-1 bg-amber-500 rounded mt-3 w-1/4 animate-pulse"></div>
              ) : (
                <p className="text-[10px] text-emerald-600 mt-1.5 flex items-center gap-1">
                  <Check size={12} /> Box is clear
                </p>
              )}
            </div>
          </div>

          <div className="bg-white border border-indigo-100 rounded-2xl p-5 shadow-sm relative overflow-hidden">
            <div className="absolute right-[-10px] bottom-[-10px] text-indigo-50 z-0">
              <Sliders size={110} />
            </div>
            <div className="relative z-10">
              <span className="text-xs text-slate-400 font-semibold uppercase tracking-wider">Application Access</span>
              <p className="text-4xl font-extrabold text-slate-900 mt-1 font-mono">100%</p>
              <p className="text-[10px] text-indigo-600 mt-1.5 font-semibold">Active & online</p>
            </div>
          </div>
        </div>

        {/* Dynamic Split Action Panels */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          
          {/* Action Pending Requests Container: 5 columns */}
          <div className="lg:col-span-5 bg-white border border-slate-200 rounded-2xl p-5 shadow-sm">
            <div className="flex justify-between items-center mb-4 pb-3 border-b border-slate-100">
              <div className="flex items-center gap-2">
                <Clock size={18} className="text-amber-500" />
                <h2 className="font-bold text-slate-900 text-sm tracking-tight">Pending Approval Queue</h2>
              </div>
              <span className="font-bold text-xs bg-amber-50 text-amber-800 border border-amber-100 rounded-full px-2.5 py-0.5">
                {pendingRequests.length} pending
              </span>
            </div>

            {pendingRequests.length === 0 ? (
              <div className="text-center py-12 px-4 border-2 border-dashed border-slate-100 rounded-xl">
                <UserCheck size={36} className="mx-auto text-slate-300 mb-2" />
                <p className="text-slate-500 font-semibold text-xs">No Pending Registration Requests</p>
                <p className="text-[10px] text-slate-400 mt-1">Pending self-registrations will show up here immediately.</p>
              </div>
            ) : (
              <div className="space-y-4 max-h-[500px] overflow-y-auto pr-1">
                {pendingRequests.map(req => (
                  <div key={req.id} className="border border-slate-100 rounded-xl p-4 bg-slate-50/50 hover:bg-slate-50 transition-all">
                    <div className="flex justify-between items-start gap-2">
                      <div>
                        <h3 className="font-bold text-slate-900 text-sm">{req.fullName}</h3>
                        <p className="text-[11px] text-slate-500 mt-0.5 font-mono">Reg: {req.registrationNumber}</p>
                      </div>
                      <span className={`inline-flex px-1.5 py-0.5 rounded text-[10px] font-bold ${
                        req.facultyGrade === 'Professional' ? 'bg-orange-100 text-orange-800' :
                        req.facultyGrade === 'Senior' ? 'bg-indigo-100 text-indigo-800' :
                        'bg-slate-200 text-slate-800'
                      }`}>
                        {req.facultyGrade}
                      </span>
                    </div>

                    <div className="mt-3 bg-white p-2 border border-slate-100 rounded text-xs space-y-1">
                      <p className="text-slate-500"><span className="text-slate-400">Username:</span> {req.username}</p>
                      <p className="text-slate-400 text-[10px]">Applied: {new Date(req.requestDate).toLocaleString()}</p>
                    </div>

                    <div className="flex gap-2.5 mt-4 pt-3 border-t border-slate-100">
                      <button
                        onClick={() => onApprove(req.id)}
                        className="flex-1 inline-flex items-center justify-center gap-1.5 px-3 py-1.5 bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg text-xs font-bold transition-all shadow-sm"
                        id={`btn-approve-${req.id}`}
                      >
                        <CheckCircle size={14} />
                        Approve Faculty
                      </button>
                      <button
                        onClick={() => onReject(req.id)}
                        className="inline-flex items-center justify-center gap-1.5 px-2.5 py-1.5 bg-white hover:bg-rose-50 text-rose-600 border border-slate-200 hover:border-rose-100 rounded-lg text-xs font-bold transition-all"
                        id={`btn-reject-${req.id}`}
                      >
                        <XCircle size={14} />
                        Reject
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Active Faculty Accounts: 7 columns */}
          <div className="lg:col-span-7 bg-white border border-slate-200 rounded-2xl p-5 shadow-sm flex flex-col">
            <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3 mb-4 pb-3 border-b border-slate-100">
              <div className="flex items-center gap-2">
                <Users size={18} className="text-indigo-600" />
                <h2 className="font-bold text-slate-900 text-sm tracking-tight">Active Faculty Roster</h2>
              </div>
              <div className="relative w-full sm:w-48 text-xs">
                <Search size={14} className="absolute left-2.5 top-2.5 text-slate-400" />
                <input
                  type="text"
                  placeholder="Filter by name / reg..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="w-full pl-8 pr-3 py-1.5 border border-slate-200 rounded-xl focus:outline-none focus:ring-1 focus:ring-indigo-500 focus:border-indigo-500 text-xs"
                />
              </div>
            </div>

            {filteredApproved.length === 0 ? (
              <div className="text-center py-20 px-4 border-2 border-dashed border-slate-100 rounded-xl flex-1 flex flex-col justify-center">
                <Users size={40} className="mx-auto text-slate-300 mb-2" />
                <p className="text-slate-500 font-semibold text-xs">No Approved Faculty Accounts Found</p>
                <p className="text-[10px] text-slate-400 mt-1">
                  {searchTerm ? 'Try stripping search filters' : 'Approved faculty registrations will reside here.'}
                </p>
              </div>
            ) : (
              <div className="overflow-x-auto flex-1">
                <table className="w-full text-left text-xs border-collapse">
                  <thead>
                    <tr className="border-b border-slate-100 text-slate-400 uppercase font-semibold text-[9px] tracking-wider">
                      <th className="py-2.5 px-2">Lecturer</th>
                      <th className="py-2.5 px-2 font-mono">Reg ID</th>
                      <th className="py-2.5 px-2">Grade</th>
                      <th className="py-2.5 px-2 text-center">Status</th>
                      <th className="py-2.5 px-2 text-right">Action</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-50">
                    {filteredApproved.map(fac => (
                      <tr key={fac.id} className="hover:bg-slate-50/50">
                        <td className="py-3 px-2">
                          <p className="font-bold text-slate-900 leading-tight">{fac.fullName}</p>
                          <p className="text-[10px] text-slate-400 mt-0.5">@{fac.username}</p>
                        </td>
                        <td className="py-3 px-2 font-mono text-slate-600">
                          {fac.registrationNumber}
                        </td>
                        <td className="py-3 px-2">
                          <span className={`inline-block px-1.5 py-0.5 rounded text-[9px] font-bold ${
                            fac.facultyGrade === 'Professional' ? 'bg-orange-50 text-orange-700 border border-orange-100' :
                            fac.facultyGrade === 'Senior' ? 'bg-indigo-50 text-indigo-700 border border-indigo-100' :
                            'bg-slate-100 text-slate-700'
                          }`}>
                            {fac.facultyGrade}
                          </span>
                        </td>
                        <td className="py-3 px-2 text-center">
                          <span className={`inline-flex px-1.5 py-0.5 rounded text-[10px] font-bold ${
                            fac.isActive ? 'bg-emerald-100 text-emerald-800' : 'bg-rose-100 text-rose-800'
                          }`}>
                            {fac.isActive ? 'Active' : 'Disabled'}
                          </span>
                        </td>
                        <td className="py-3 px-2 text-right">
                          <button
                            onClick={() => onDeactivate(fac.id)}
                            className="inline-flex items-center gap-1 px-2 py-1 text-[10px] font-bold text-rose-600 hover:text-rose-700 bg-rose-50 hover:bg-rose-100 rounded transition-all"
                            title="Deactivate Account access"
                            id={`btn-deactivate-${fac.id}`}
                          >
                            <UserX size={12} />
                            Deactivate
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>

        </div>

      </main>

    </div>
  );
}
