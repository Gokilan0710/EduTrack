/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { Faculty } from '../types';
import { getSampleStudents, getStudentByRegNo } from '../data';
import { 
  LogOut, 
  Search, 
  User, 
  Award, 
  Hash, 
  CheckCircle,
  Clock, 
  BookOpen, 
  Compass, 
  Database,
  ArrowRight,
  TrendingUp,
  AlertCircle
} from 'lucide-react';

interface FacultyHomeProps {
  faculty: Faculty;
  onSearchStudent: (regNo: string) => void;
  onLogout: () => void;
}

export default function FacultyHome({ faculty, onSearchStudent, onLogout }: FacultyHomeProps) {
  const [searchVal, setSearchVal] = useState('');
  const [errorMsg, setErrorMsg] = useState('');
  const [recentSearches, setRecentSearches] = useState<string[]>(() => {
    // Load from localStorage
    try {
      const val = localStorage.getItem('eduTrack_recent_searches');
      return val ? JSON.parse(val) : [];
    } catch {
      return [];
    }
  });

  const samples = getSampleStudents(6);

  const handleSearch = (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    const formatted = searchVal.toUpperCase().trim();
    
    if (!formatted) {
      setErrorMsg('Please enter a standard 22MIDxxxx student registration number.');
      return;
    }

    if (!formatted.startsWith('22MID')) {
      setErrorMsg('Invalid pattern format. Registration number must start with "22MID" (e.g., 22MID0042)');
      return;
    }

    const match = getStudentByRegNo(formatted);
    if (!match) {
      setErrorMsg(`No matching record discovered for "${formatted}". Please query an ID from 22MID0001 to 22MID1000.`);
      return;
    }

    // Success! Update recents
    setErrorMsg('');
    const updated = [formatted, ...recentSearches.filter(s => s !== formatted)].slice(0, 5);
    setRecentSearches(updated);
    try {
      localStorage.setItem('eduTrack_recent_searches', JSON.stringify(updated));
    } catch (err) {
      console.error(err);
    }

    onSearchStudent(formatted);
  };

  const selectSuggested = (regNo: string) => {
    setSearchVal(regNo);
    setErrorMsg('');
    // Auto submit
    const updated = [regNo, ...recentSearches.filter(s => s !== regNo)].slice(0, 5);
    setRecentSearches(updated);
    try {
      localStorage.setItem('eduTrack_recent_searches', JSON.stringify(updated));
    } catch (err) {
      console.error(err);
    }
    onSearchStudent(regNo);
  };

  const getGradeBadgeStyles = (grade: string) => {
    switch (grade) {
      case 'Professional':
        return 'bg-amber-500 text-amber-950 border-amber-400';
      case 'Senior':
        return 'bg-indigo-600 text-indigo-50 border-indigo-500';
      default:
        return 'bg-emerald-600 text-emerald-50 border-emerald-500';
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col md:flex-row">
      
      {/* LEFT SIDEBAR: Faculty Profile Area */}
      <aside className="w-full md:w-80 bg-slate-900 text-white flex flex-col justify-between shrink-0 md:sticky md:top-0 md:h-screen">
        <div className="p-6">
          {/* Logo Brand */}
          <div className="flex items-center gap-3 mb-8">
            <div className="bg-indigo-600 p-2 rounded-xl text-white">
              <Database size={18} />
            </div>
            <div>
              <span className="font-extrabold tracking-tight text-white block leading-none">EduTrack</span>
              <span className="text-[10px] text-slate-400 font-mono tracking-wider uppercase font-semibold">Faculty Ledger Portal</span>
            </div>
          </div>

          {/* Profile Card details */}
          <div className="bg-slate-800/80 border border-slate-700/60 rounded-2xl p-5 shadow-sm relative overflow-hidden">
            <div className="absolute right-[-15px] top-[-15px] opacity-10 text-slate-400">
              <User size={80} />
            </div>

            <div className="flex items-center gap-2 mb-3">
              <div className="w-2.5 h-2.5 rounded-full bg-emerald-500 animate-pulse"></div>
              <span className="text-[10px] tracking-wider uppercase font-extrabold text-emerald-400">Approved Access</span>
            </div>

            <h2 className="font-bold text-base text-slate-100" id="faculty-profile-fullname">
              {faculty.fullName}
            </h2>
            
            <p className="font-mono text-xs text-slate-400 mt-1 flex items-center gap-1 font-bold">
              <Hash size={12} className="text-slate-500" />
              {faculty.registrationNumber}
            </p>

            <div className="mt-4 pt-4 border-t border-slate-700 flex justify-between items-center">
              <span className="text-[10px] text-slate-500 font-semibold uppercase">Grade Standing</span>
              <span className={`px-2 py-0.5 rounded text-[10px] font-bold border ${getGradeBadgeStyles(faculty.facultyGrade)}`}>
                {faculty.facultyGrade}
              </span>
            </div>
          </div>

          {/* Guidelines Mini Panel */}
          <div className="mt-8 space-y-4 text-xs text-slate-400 leading-relaxed bg-slate-800/30 p-4 rounded-xl border border-slate-800">
            <p className="font-bold text-slate-200 uppercase tracking-wide text-[10px] flex items-center gap-1">
              <BookOpen size={12} className="text-indigo-400" />
              Ledger Guidelines
            </p>
            <p>1. Target student records are indexed deterministically using matriculation hashes.</p>
            <p>2. Search query supports automatic padding. (e.g. <span className="font-mono text-indigo-400">22MID0042</span>)</p>
            <p>3. PDFs downloaded from Student Dashboards contain authenticated audit signatures.</p>
          </div>
        </div>

        {/* Sidebar Footer Controls */}
        <div className="p-6 border-t border-slate-800 bg-slate-950/40">
          <button
            onClick={onLogout}
            className="w-full flex items-center justify-center gap-2 py-2 px-4 bg-slate-800 hover:bg-slate-750 border border-slate-700/60 hover:border-rose-500/20 text-xs font-semibold text-slate-300 hover:text-red-300 transition-all rounded-xl shadow-sm"
            id="faculty-logout-btn"
          >
            <LogOut size={14} />
            Sign Out of Ledger
          </button>
        </div>
      </aside>

      {/* CENTER WORKSPACE: Student Query Dashboard */}
      <main className="flex-1 px-4 md:px-10 py-10 flex flex-col justify-start">
        
        {/* Workspace Title Header */}
        <div className="max-w-3xl w-full mb-10 select-none">
          <span className="text-xs font-bold text-indigo-600 bg-indigo-50 border border-indigo-100 rounded-full px-3 py-1 uppercase tracking-wider inline-flex items-center gap-1.5 mb-3">
            <Compass size={12} />
            Academic Ledger Index
          </span>
          <h1 className="text-3xl font-extrabold text-slate-950 tracking-tight">
            Query Student Performance Analytics
          </h1>
          <p className="text-slate-500 mt-2 text-sm leading-relaxed">
            Search student matriculation files to produce GPA trendlines, attendance compliance reports, and semester grade worksheets. PDF report ledger is compiled on demand.
          </p>
        </div>

        {/* Central Search Card */}
        <div className="max-w-3xl w-full bg-white border border-slate-200 rounded-3xl p-6 md:p-8 shadow-sm">
          <h2 className="font-bold text-slate-900 text-sm tracking-tight mb-4 uppercase">Academic Database Lookup</h2>
          
          <form onSubmit={handleSearch} className="flex flex-col sm:flex-row gap-3">
            <div className="relative flex-1">
              <Search size={18} className="absolute left-3.5 top-3.5 text-slate-400" />
              <input
                type="text"
                value={searchVal}
                onChange={(e) => {
                  setSearchVal(e.target.value);
                  setErrorMsg('');
                }}
                placeholder="Enter Student Registration Number (e.g. 22MID0042)"
                className="w-full pl-11 pr-4 py-3 bg-slate-50 border border-slate-200 rounded-2xl focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 focus:bg-white text-sm font-semibold tracking-wide placeholder:text-slate-400 placeholder:font-normal"
                id="student-search-input"
              />
            </div>
            
            <button
              type="submit"
              className="px-6 py-3 bg-indigo-600 hover:bg-indigo-700 text-white rounded-2xl font-semibold text-sm shadow-sm hover:shadow shadow-indigo-100 transition-all flex items-center justify-center gap-2"
              id="student-search-btn"
            >
              Search Student
              <ArrowRight size={16} />
            </button>
          </form>

          {/* Validation Feedback Warning */}
          {errorMsg && (
            <div className="mt-4 flex items-start gap-2 p-3 bg-rose-50 border border-rose-100 rounded-xl text-rose-700 text-xs font-semibold leading-relaxed">
              <AlertCircle size={14} className="mt-0.5 shrink-0" />
              <span>{errorMsg}</span>
            </div>
          )}

          {/* Sample Student Recommendations Grid */}
          <div className="mt-8 border-t border-slate-100 pt-6">
            <p className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-3">
              Recommended Ledger Samples (1 to 1000 range)
            </p>
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-2">
              {samples.map(sample => (
                <button
                  type="button"
                  key={sample.registrationNumber}
                  onClick={() => selectSuggested(sample.registrationNumber)}
                  className="flex flex-col items-start p-3 text-left border border-slate-100 hover:border-indigo-200 rounded-xl bg-slate-50/50 hover:bg-indigo-50/20 transition-all group"
                  id={`btn-sample-student-${sample.registrationNumber}`}
                >
                  <span className="font-mono text-xs font-bold text-slate-900 group-hover:text-indigo-600 transition-colors">
                    {sample.registrationNumber}
                  </span>
                  <span className="text-[10px] text-slate-500 truncate w-full mt-0.5">
                    {sample.name} · {sample.cgpa.toFixed(2)} CGPA
                  </span>
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* History / Recent Queries Column Grid */}
        {recentSearches.length > 0 && (
          <div className="max-w-3xl w-full mt-8 bg-white border border-slate-200 rounded-3xl p-6 shadow-sm select-none">
            <div className="flex justify-between items-center mb-3">
              <span className="text-xs font-bold text-slate-400 uppercase tracking-wider">
                Your Recent Queries
              </span>
              <button 
                onClick={() => {
                  setRecentSearches([]);
                  localStorage.removeItem('eduTrack_recent_searches');
                }}
                className="text-[10px] text-slate-400 hover:text-red-500 transition-colors"
              >
                Clear History
              </button>
            </div>
            
            <div className="flex flex-wrap gap-2">
              {recentSearches.map(reg => (
                <button
                  key={reg}
                  onClick={() => selectSuggested(reg)}
                  className="flex items-center gap-1.5 px-3 py-1.5 bg-slate-100 hover:bg-indigo-50 border border-slate-200/40 hover:border-indigo-200 text-xs font-mono font-bold text-slate-700 hover:text-indigo-700 rounded-xl transition-all"
                >
                  <Clock size={12} className="text-slate-400" />
                  {reg}
                </button>
              ))}
            </div>
          </div>
        )}

      </main>

    </div>
  );
}
