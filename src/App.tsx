/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { 
  HashRouter, 
  Routes, 
  Route, 
  Navigate, 
  useNavigate, 
  useParams,
  Link 
} from 'react-router-dom';
import { FacultyRegistrationRequest, Faculty, Student } from './types';
import { getStudentByRegNo } from './data';
import AdminPanel from './components/AdminPanel';
import FacultyHome from './components/FacultyHome';
import StudentDashboard from './components/StudentDashboard';
import { 
  Database, 
  User, 
  Lock, 
  KeyRound, 
  UserPlus, 
  ArrowRight, 
  CheckCircle,
  AlertTriangle,
  Award,
  ChevronRight,
  Sparkles,
  ArrowLeft,
  XCircle,
  ShieldCheck
} from 'lucide-react';

const DEFAULT_REQUESTS: FacultyRegistrationRequest[] = [
  {
    id: 'req-1',
    fullName: 'Dr. Katherine Cole',
    registrationNumber: 'FAC8893',
    facultyGrade: 'Professional',
    username: 'kcole',
    passwordHash: 'password123',
    status: 'approved',
    requestDate: '2026-06-20T10:00:00Z',
    isActive: true,
  },
  {
    id: 'req-2',
    fullName: 'Prof. Marcus Vance',
    registrationNumber: 'FAC3718',
    facultyGrade: 'Senior',
    username: 'mvance',
    passwordHash: 'password123',
    status: 'approved',
    requestDate: '2026-06-20T11:30:00Z',
    isActive: true,
  },
  {
    id: 'req-3',
    fullName: 'Dr. Severus Snape',
    registrationNumber: 'FAC4002',
    facultyGrade: 'Junior',
    username: 'ssnape',
    passwordHash: 'password123',
    status: 'pending',
    requestDate: '2026-06-21T08:15:00Z',
    isActive: false,
  }
];

export default function App() {
  const [requests, setRequests] = useState<FacultyRegistrationRequest[]>(() => {
    try {
      const stored = localStorage.getItem('eduTrack_faculties');
      return stored ? JSON.parse(stored) : DEFAULT_REQUESTS;
    } catch {
      return DEFAULT_REQUESTS;
    }
  });

  const [currentFaculty, setCurrentFaculty] = useState<Faculty | null>(() => {
    try {
      const stored = localStorage.getItem('eduTrack_current_faculty');
      return stored ? JSON.parse(stored) : null;
    } catch {
      return null;
    }
  });

  const [isAdminLoggedIn, setIsAdminLoggedIn] = useState<boolean>(() => {
    return localStorage.getItem('eduTrack_admin_logged') === 'true';
  });

  // Persist registrations to localStorage
  useEffect(() => {
    try {
      localStorage.setItem('eduTrack_faculties', JSON.stringify(requests));
    } catch (err) {
      console.error('LocalStorage write error', err);
    }
  }, [requests]);

  // Persist current faculty session to localStorage
  useEffect(() => {
    try {
      if (currentFaculty) {
        localStorage.setItem('eduTrack_current_faculty', JSON.stringify(currentFaculty));
      } else {
        localStorage.removeItem('eduTrack_current_faculty');
      }
    } catch (err) {
      console.error(err);
    }
  }, [currentFaculty]);

  // Persist admin session
  useEffect(() => {
    try {
      localStorage.setItem('eduTrack_admin_logged', String(isAdminLoggedIn));
    } catch (err) {
      console.error(err);
    }
  }, [isAdminLoggedIn]);

  // Auth Functions for faculties
  const handleRegisterFaculty = (newRequest: FacultyRegistrationRequest) => {
    setRequests(prev => [...prev, newRequest]);
  };

  const handleApproveRequest = (id: string) => {
    setRequests(prev => 
      prev.map(r => r.id === id ? { ...r, status: 'approved', isActive: true } : r)
    );
  };

  const handleRejectRequest = (id: string) => {
    setRequests(prev => 
      prev.map(r => r.id === id ? { ...r, status: 'rejected', isActive: false } : r)
    );
  };

  const handleDeactivateFaculty = (id: string) => {
    setRequests(prev => 
      prev.map(r => r.id === id ? { ...r, isActive: false } : r)
    );
  };

  const handleFacultyLogout = () => {
    setCurrentFaculty(null);
  };

  const handleAdminLogout = () => {
    setIsAdminLoggedIn(false);
  };

  return (
    <HashRouter>
      <Routes>
        {/* Guest View: Homepage / Login */}
        <Route 
          path="/" 
          element={
            currentFaculty 
              ? <Navigate to="/home" replace /> 
              : <FacultyLogin requests={requests} onLoginSuccess={setCurrentFaculty} />
          } 
        />
        <Route 
          path="/login" 
          element={
            currentFaculty 
              ? <Navigate to="/home" replace /> 
              : <FacultyLogin requests={requests} onLoginSuccess={setCurrentFaculty} />
          } 
        />

        {/* Self-register page */}
        <Route 
          path="/register" 
          element={
            currentFaculty 
              ? <Navigate to="/home" replace /> 
              : <FacultyRegister onRegister={handleRegisterFaculty} requests={requests} />
          } 
        />

        {/* Admin Login page */}
        <Route 
          path="/admin-login" 
          element={
            isAdminLoggedIn 
              ? <Navigate to="/admin-panel" replace /> 
              : <AdminLogin onLoginSuccess={() => setIsAdminLoggedIn(true)} />
          } 
        />

        {/* Admin Panel (Protected) */}
        <Route 
          path="/admin-panel" 
          element={
            isAdminLoggedIn 
              ? <AdminPanel 
                  requests={requests}
                  onApprove={handleApproveRequest}
                  onReject={handleRejectRequest}
                  onDeactivate={handleDeactivateFaculty}
                  onLogout={handleAdminLogout}
                />
              : <Navigate to="/admin-login" replace />
          } 
        />

        {/* Faculty Home layout (Protected) */}
        <Route 
          path="/home" 
          element={
            currentFaculty 
              ? <FacultyHomeWrapper 
                  currentFaculty={currentFaculty} 
                  onLogout={handleFacultyLogout} 
                />
              : <Navigate to="/login" replace />
          } 
        />

        {/* Student Performance Dashboard (Protected) */}
        <Route 
          path="/student/:regNo" 
          element={
            currentFaculty 
              ? <StudentDashboardWrapper onLogout={handleFacultyLogout} />
              : <Navigate to="/login" replace />
          } 
        />

        {/* Fallback routing */}
        <Route path="*" element={<Navigate to="/login" replace />} />
      </Routes>
    </HashRouter>
  );
}

/* =========================================
   SUB-WRAPPER COMPONENTS FOR CLEAN ROUTING
   ========================================= */

interface FacultyHomeWrapperProps {
  currentFaculty: Faculty;
  onLogout: () => void;
}

function FacultyHomeWrapper({ currentFaculty, onLogout }: FacultyHomeWrapperProps) {
  const navigate = useNavigate();
  return (
    <FacultyHome
      faculty={currentFaculty}
      onLogout={onLogout}
      onSearchStudent={(regNo) => navigate(`/student/${regNo}`)}
    />
  );
}

interface StudentDashboardWrapperProps {
  onLogout: () => void;
}

function StudentDashboardWrapper({ onLogout }: StudentDashboardWrapperProps) {
  const { regNo } = useParams<{ regNo: string }>();
  const navigate = useNavigate();
  const student = regNo ? getStudentByRegNo(regNo) : null;

  if (!student) {
    return (
      <div className="min-h-screen bg-slate-50 flex flex-col justify-center items-center p-6 text-center select-none">
        <div className="bg-white border border-rose-100 rounded-3xl p-8 max-w-md shadow-sm">
          <XCircle size={48} className="mx-auto text-rose-500 mb-4 animate-bounce" />
          <h2 className="text-xl font-bold text-slate-900">Student Record Missing</h2>
          <p className="text-slate-500 text-sm mt-2">
            No active student file matches the registration number <span className="font-mono text-rose-600 font-bold">{regNo}</span>.
          </p>
          <button
            onClick={() => navigate('/home')}
            className="mt-6 w-full py-2.5 px-4 bg-indigo-600 hover:bg-slate-900 text-white rounded-xl text-sm font-semibold transition-all font-sans"
          >
            Return to Query Console
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col">
      {/* Mini top profile ribbon to keep the user context clear */}
      <header className="bg-[#0f172a] text-slate-300 py-3 px-6 text-xs flex justify-between items-center select-none shadow">
        <div className="flex items-center gap-2">
          <span className="font-bold text-white tracking-wide font-display">EduTrack Portal</span>
          <span className="text-slate-600">|</span>
          <span>Faculty Search Ledger</span>
        </div>
        <div className="flex items-center gap-3">
          <span className="text-indigo-400 font-semibold flex items-center gap-1">
            <ShieldCheck size={13} /> Secure Verification Certified
          </span>
        </div>
      </header>

      <StudentDashboard 
        student={student} 
        onBack={() => navigate('/home')} 
      />
    </div>
  );
}

/* =========================================
   LOGIN & SELF-REGISTER PAGE COMPONENTS
   ========================================= */

interface FacultyLoginProps {
  requests: FacultyRegistrationRequest[];
  onLoginSuccess: (fac: Faculty) => void;
}

function FacultyLogin({ requests, onLoginSuccess }: FacultyLoginProps) {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const navigate = useNavigate();

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    const trimmedUser = username.trim().toLowerCase();
    const trimmedPass = password.trim();

    if (!trimmedUser || !trimmedPass) {
      setError('Please provide your login credentials.');
      return;
    }

    // Find the faculty request matching username
    const match = requests.find(r => r.username.toLowerCase() === trimmedUser);

    if (!match) {
      setError('Username not recognized. Please self-register or sign in with correct credentials.');
      return;
    }

    // Check credentials (plain text password comparison for local simulation)
    if (match.passwordHash !== trimmedPass) {
      setError('Incorrect password. Please verify the credentials and re-enter.');
      return;
    }

    // Check application status
    if (match.status === 'pending') {
      setError('This account is currently pending administrator approval. Please wait for an administrator to review your request.');
      return;
    }

    if (match.status === 'rejected') {
      setError('Your registration request was declined by system administrators. Please contact IT for support.');
      return;
    }

    if (!match.isActive) {
      setError('This faculty account has been locked or deactivated. Contact root admin of EduTrack.');
      return;
    }

    // Login success!
    onLoginSuccess({
      fullName: match.fullName,
      registrationNumber: match.registrationNumber,
      facultyGrade: match.facultyGrade,
      username: match.username,
      isActive: match.isActive
    });
    navigate('/home');
  };

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col justify-between items-center py-10 px-4 select-none">
      
      {/* Decorative top spacer */}
      <div className="w-full max-w-sm"></div>

      {/* Main card panel */}
      <div className="w-full max-w-[420px] bg-white border border-slate-200 rounded-3xl p-8 shadow-sm transition-all relative overflow-hidden">
        
        {/* Portal brand details */}
        <div className="text-center mb-8">
          <div className="bg-indigo-600 p-3 rounded-2xl text-white inline-block shadow-sm shadow-indigo-100">
            <Database size={24} />
          </div>
          <h1 className="text-2xl font-black text-slate-950 mt-4 tracking-tight">EduTrack</h1>
          <p className="text-xs text-slate-400 mt-1">Faculty Academic Ledger & Performance Audit Platform</p>
        </div>

        {error && (
          <div className="mb-5 flex items-start gap-2 p-3 bg-rose-50 border border-rose-100 rounded-xl text-rose-700 text-xs font-semibold leading-relaxed">
            <AlertTriangle size={15} className="mt-0.5 shrink-0 text-rose-500" />
            <span>{error}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-xs font-bold text-slate-400 uppercase tracking-wider mb-1">
              Account Username
            </label>
            <div className="relative">
              <User size={16} className="absolute left-3.5 top-3.5 text-slate-400" />
              <input
                type="text"
                placeholder="e.g. kcole"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                className="w-full pl-10 pr-3 py-2.5 bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:ring-1 focus:ring-indigo-505 text-sm font-semibold text-slate-800"
                id="login-username"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-400 uppercase tracking-wider mb-1">
              Password
            </label>
            <div className="relative">
              <Lock size={16} className="absolute left-3.5 top-3.5 text-slate-400" />
              <input
                type="password"
                placeholder="Enter password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full pl-10 pr-3 py-2.5 bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:ring-1 focus:ring-indigo-505 text-sm font-semibold text-slate-800"
                id="login-password"
              />
            </div>
          </div>

          <button
            type="submit"
            className="w-full mt-2 py-3 px-4 bg-indigo-600 hover:bg-slate-900 border border-transparent rounded-xl text-sm font-bold text-white transition-all shadow-sm flex items-center justify-center gap-2 cursor-pointer"
            id="login-submit-btn"
          >
            Sign Into Ledger
            <ArrowRight size={16} />
          </button>
        </form>

        <div className="mt-6 pt-5 border-t border-slate-100 text-center space-y-3">
          <p className="text-xs text-slate-500">
            Authorized educator access only.{' '}
            <Link to="/register" className="text-indigo-600 hover:underline font-bold" id="link-register">
              Self-Register
            </Link>
          </p>

          <p className="text-[10px] bg-slate-50 text-slate-400 p-2.5 rounded-lg leading-relaxed text-left border border-slate-100">
            💡 <span className="font-semibold text-slate-500">Quick Test Drive Credentials:</span><br />
            • Faculty: <span className="font-mono text-indigo-700 font-bold">kcole</span> / <span className="font-mono text-indigo-700 font-bold">password123</span><br />
            • Faculty (Pending): <span className="font-mono text-indigo-705 font-semibold">ssnape</span> / <span className="font-mono text-indigo-705">password123</span>
          </p>
        </div>

      </div>

      {/* Footer Administration portal toggle */}
      <div className="text-center">
        <Link 
          to="/admin-login" 
          className="inline-flex items-center gap-1.5 text-xs text-slate-400 hover:text-indigo-600 font-semibold transition-colors py-2 px-3 bg-slate-100 hover:bg-white rounded-lg border border-slate-200/50"
          id="link-admin-portal"
        >
          <KeyRound size={13} />
          Superuser System Configuration Console
        </Link>
      </div>

    </div>
  );
}

interface FacultyRegisterProps {
  onRegister: (req: FacultyRegistrationRequest) => void;
  requests: FacultyRegistrationRequest[];
}

function FacultyRegister({ onRegister, requests }: FacultyRegisterProps) {
  const [fullName, setFullName] = useState('');
  const [regNo, setRegNo] = useState('');
  const [facultyGrade, setFacultyGrade] = useState<'Junior' | 'Senior' | 'Professional'>('Junior');
  const [regUsername, setRegUsername] = useState('');
  const [regPassword, setRegPassword] = useState('');
  
  const [isSuccess, setIsSuccess] = useState(false);
  const [error, setError] = useState('');

  const handleRegisterSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    if (!fullName.trim() || !regNo.trim() || !regUsername.trim() || !regPassword.trim()) {
      setError('Please fill in all the core fields.');
      return;
    }

    const normUser = regUsername.trim().toLowerCase();
    
    // Check if the username already exists
    if (requests.some(r => r.username.toLowerCase() === normUser)) {
      setError('This username is already taken. Try picking another username.');
      return;
    }

    // Build request
    const newRequest: FacultyRegistrationRequest = {
      id: `req-${Date.now()}`,
      fullName: fullName.trim(),
      registrationNumber: regNo.trim().toUpperCase(),
      facultyGrade,
      username: normUser,
      passwordHash: regPassword,
      status: 'pending',
      requestDate: new Date().toISOString(),
      isActive: false
    };

    onRegister(newRequest);
    setIsSuccess(true);
  };

  if (isSuccess) {
    return (
      <div className="min-h-screen bg-slate-50 flex justify-center items-center py-10 px-4 select-none">
        <div className="w-full max-w-md bg-white border border-slate-200 rounded-3xl p-8 text-center shadow-sm">
          <div className="bg-amber-50 text-amber-600 p-4 rounded-full inline-block border border-amber-100 mb-4 animate-pulse">
            <Award size={36} />
          </div>
          <h1 className="text-2xl font-black text-slate-900 tracking-tight">Registration Submitted</h1>
          <p className="text-slate-500 text-sm mt-3 leading-relaxed">
            Your self-registration request for <span className="font-bold text-slate-800">{fullName}</span> has been securely submitted to the EduTrack ledger.
          </p>
          <div className="my-5 p-4 bg-amber-50/50 border border-amber-100 rounded-2xl text-left space-y-1 text-xs">
            <p className="text-slate-600"><span className="font-bold text-amber-800">Status:</span> Pending Admin Review</p>
            <p className="text-slate-500">Sign in will remain locked until access is evaluated by the root administrator.</p>
          </div>
          <p className="text-xs text-indigo-600 font-bold mb-4 bg-indigo-50 border border-indigo-100 p-2 rounded-lg">
            💡 Tip: Go to the "Superuser Admin Console" from the footer of the login screen to approve this account! Admin password is "admin123".
          </p>
          <Link
            to="/login"
            className="w-full block py-3 bg-slate-900 hover:bg-slate-800 text-white font-bold text-sm rounded-xl transition-all shadow-sm"
            id="btn-back-to-login"
          >
            Return to Login Panel
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-50 flex justify-center items-center py-12 px-4 select-none">
      <div className="w-full max-w-[460px] bg-white border border-slate-200 rounded-3xl p-8 shadow-sm">
        
        <div className="text-center mb-6">
          <span className="text-xs font-bold text-indigo-600 bg-indigo-50 border border-indigo-100 rounded-full px-3 py-1 uppercase tracking-wider inline-block">
            Self-Registration
          </span>
          <h1 className="text-xl font-bold text-slate-900 tracking-tight mt-3">Request Portal Clearance</h1>
          <p className="text-xs text-slate-400 mt-1">Submit your academic details below for evaluation</p>
        </div>

        {error && (
          <div className="mb-4 flex items-start gap-2 p-3 bg-rose-50 border border-rose-100 rounded-xl text-rose-700 text-xs font-semibold leading-relaxed">
            <AlertTriangle size={15} className="mt-0.5 shrink-0 text-rose-500" />
            <span>{error}</span>
          </div>
        )}

        <form onSubmit={handleRegisterSubmit} className="space-y-4 text-xs">
          <div>
            <label className="block font-bold text-slate-400 uppercase tracking-wider mb-1">
              Full Lecturer Name
            </label>
            <input
              type="text"
              placeholder="e.g. Dr. Severus Snape"
              value={fullName}
              onChange={(e) => setFullName(e.target.value)}
              className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:ring-1 focus:ring-indigo-500 text-sm font-semibold text-slate-850"
              id="reg-fullname"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block font-bold text-slate-400 uppercase tracking-wider mb-1">
                Faculty Reg. ID
              </label>
              <input
                type="text"
                placeholder="e.g. FAC4002"
                value={regNo}
                onChange={(e) => setRegNo(e.target.value)}
                className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:ring-1 focus:ring-indigo-500 text-sm font-semibold text-slate-850"
                id="reg-regno"
              />
            </div>

            <div>
              <label className="block font-bold text-slate-400 uppercase tracking-wider mb-1">
                Faculty Grade
              </label>
              <select
                value={facultyGrade}
                onChange={(e: any) => setFacultyGrade(e.target.value)}
                className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:ring-1 focus:ring-indigo-500 text-sm font-semibold text-slate-850"
                id="reg-grade"
              >
                <option value="Junior">Junior</option>
                <option value="Senior">Senior</option>
                <option value="Professional">Professional</option>
              </select>
            </div>
          </div>

          <div>
            <label className="block font-bold text-slate-400 uppercase tracking-wider mb-1">
              Clearance Username
            </label>
            <input
              type="text"
              placeholder="Pick a login username"
              value={regUsername}
              onChange={(e) => setRegUsername(e.target.value)}
              className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:ring-1 focus:ring-indigo-500 text-sm font-semibold text-slate-850"
              id="reg-username"
            />
          </div>

          <div>
            <label className="block font-bold text-slate-400 uppercase tracking-wider mb-1">
              Clearance Password
            </label>
            <input
              type="password"
              placeholder="Create a strong password"
              value={regPassword}
              onChange={(e) => setRegPassword(e.target.value)}
              className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:ring-1 focus:ring-indigo-500 text-sm font-semibold text-slate-850"
              id="reg-password"
            />
          </div>

          <button
            type="submit"
            className="w-full py-3 bg-indigo-600 hover:bg-slate-900 border border-transparent rounded-xl text-sm font-bold text-white transition-all shadow-sm flex items-center justify-center gap-2 cursor-pointer mt-2"
            id="reg-submit-btn"
          >
            Submit Access Request
            <ArrowRight size={16} />
          </button>
        </form>

        <div className="mt-5 text-center text-xs">
          <Link to="/login" className="text-slate-500 hover:text-indigo-600 font-semibold" id="link-back-to-login">
            Cancel and Return to Login
          </Link>
        </div>

      </div>
    </div>
  );
}

interface AdminLoginProps {
  onLoginSuccess: () => void;
}

function AdminLogin({ onLoginSuccess }: AdminLoginProps) {
  const [adminUser, setAdminUser] = useState('');
  const [adminPass, setAdminPass] = useState('');
  const [error, setError] = useState('');
  const navigate = useNavigate();

  const handleAdminSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    if (adminUser === 'admin' && adminPass === 'admin123') {
      onLoginSuccess();
      navigate('/admin-panel');
    } else {
      setError('Invalid system administration credentials.');
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 flex justify-center items-center py-10 px-4 select-none">
      <div className="w-full max-w-[400px] bg-white border border-slate-200 rounded-3xl p-8 shadow-sm">
        
        <div className="text-center mb-6">
          <span className="text-[10px] font-bold text-slate-500 bg-slate-100 border border-slate-200 rounded-full px-2.5 py-1 uppercase tracking-wider inline-flex items-center gap-1">
            Root Authority
          </span>
          <h1 className="text-xl font-bold text-slate-900 tracking-tight mt-2 flex items-center justify-center gap-1.5">
            Admin console login
          </h1>
          <p className="text-xs text-slate-400 mt-1">Superuser system ledger access</p>
        </div>

        {error && (
          <div className="mb-4 flex items-start gap-2 p-3 bg-rose-50 border border-rose-100 rounded-xl text-rose-700 text-xs font-semibold leading-relaxed">
            <AlertTriangle size={15} className="mt-0.5 shrink-0 text-rose-500" />
            <span>{error}</span>
          </div>
        )}

        <form onSubmit={handleAdminSubmit} className="space-y-4 text-xs">
          <div>
            <label className="block font-bold text-slate-400 uppercase tracking-wider mb-1">
              Admin Login ID
            </label>
            <input
              type="text"
              placeholder="e.g. admin"
              value={adminUser}
              onChange={(e) => setAdminUser(e.target.value)}
              className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:ring-1 focus:ring-indigo-500 text-sm font-semibold text-slate-850"
              id="admin-user-input"
            />
          </div>

          <div>
            <label className="block font-bold text-slate-400 uppercase tracking-wider mb-1">
              Admin Key Code
            </label>
            <input
              type="password"
              placeholder="••••••••"
              value={adminPass}
              onChange={(e) => setAdminPass(e.target.value)}
              className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:ring-1 focus:ring-indigo-500 text-sm font-semibold text-slate-850"
              id="admin-pass-input"
            />
          </div>

          <button
            type="submit"
            className="w-full py-3 bg-indigo-900 hover:bg-[#0f172a] text-white font-bold text-sm rounded-xl transition-all shadow-sm flex items-center justify-center gap-2 cursor-pointer mt-2"
            id="admin-login-submit"
          >
            Authenticate Admin Space
            <ArrowRight size={16} />
          </button>
        </form>

        <div className="mt-5 text-center text-xs">
          <Link to="/login" className="text-slate-500 hover:text-indigo-600 font-semibold" id="link-cancel-admin">
            Cancel and Return
          </Link>
          <p className="text-[10px] text-slate-400 mt-4 leading-relaxed bg-slate-50 p-2.5 rounded border border-slate-100 text-left">
            🔑 <span className="font-semibold text-slate-500">Root Admin Keys:</span><br />
            • Admin: <span className="font-mono text-indigo-800 font-bold">admin</span> / <span className="font-mono text-indigo-800 font-bold">admin123</span>
          </p>
        </div>

      </div>
    </div>
  );
}
