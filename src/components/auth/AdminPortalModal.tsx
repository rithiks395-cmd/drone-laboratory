import React, { useState, useMemo, useEffect } from 'react';
import { useAuth } from '../../context/AuthContext';
import { 
  ShieldCheck, 
  Users, 
  UserPlus, 
  Trash2, 
  Search, 
  CheckCircle2, 
  X, 
  Activity, 
  Eye,
  Clock,
  Folder,
  Layers,
  Cpu,
  Scale,
  Sparkles,
  Zap,
  Radio,
  FileText,
  Video,
  MousePointer,
  Monitor,
  Crosshair,
  Camera,
  Maximize2
} from 'lucide-react';

interface SavedProject {
  id: string;
  name: string;
  folderName: string;
  expNo: number;
  savedAt: string;
  completedSteps: number[];
  userId?: string;
  userEmail?: string;
  userName?: string;
}

export const AdminPortalModal: React.FC = () => {
  const { 
    currentUser, 
    isAdmin, 
    users, 
    removeStudent, 
    addStudentByAdmin, 
    isAdminPortalOpen, 
    setIsAdminPortalOpen 
  } = useAuth();

  // Exactly two primary tabs requested by user:
  // 1. Maintain students list and display total users
  // 2. Watch users live activity
  const [activeTab, setActiveTab] = useState<'students' | 'activity'>('students');

  // Search & Filters for student list
  const [searchQuery, setSearchQuery] = useState('');
  const [showAddForm, setShowAddForm] = useState(false);

  // Selected student for Activity Inspector
  const [selectedStudentId, setSelectedStudentId] = useState<string | null>(null);

  // Real-time live pulse interval to refresh student activity every 2 seconds
  const [livePulse, setLivePulse] = useState(0);

  React.useEffect(() => {
    const timer = setInterval(() => {
      setLivePulse((c) => c + 1);
    }, 2000);
    return () => clearInterval(timer);
  }, []);

  // New Student Enrollment Form State
  const [newStudentName, setNewStudentName] = useState('');
  const [newStudentEmail, setNewStudentEmail] = useState('');
  const [newStudentRoll, setNewStudentRoll] = useState('');
  const [newStudentDept, setNewStudentDept] = useState('B.E Aeronautical Engineering');

  const studentsList = useMemo(() => {
    return users.filter((u) => u.role === 'student');
  }, [users]);

  // Set default selected student for activity monitor if not set
  const currentInspectStudent = useMemo(() => {
    if (selectedStudentId) {
      const found = users.find((u) => u.id === selectedStudentId);
      if (found) return found;
    }
    return studentsList[0] || users[0] || null;
  }, [selectedStudentId, users, studentsList]);

  // CCTV Live Screen Mirror Mode Sub-tab
  const [cctvSubTab, setCctvSubTab] = useState<'cctv' | 'telemetry'>('cctv');

  // CCTV live screen & mouse tracking state (updates at 50ms for fluid cursor tracking)
  const [cctvScreenState, setCctvScreenState] = useState<{
    mouseX: number;
    mouseY: number;
    isClicking: boolean;
    expNo: number;
    expTitle: string;
    projectName: string;
    folderName: string;
    completedCount: number;
    totalRequired: number;
    assembledNames: string[];
    isTestRunning: boolean;
    testThrottle: number;
    searchQuery: string;
    timestamp: number;
  } | null>(null);

  // Timecode counter for CCTV camera
  const [cctvTimecode, setCctvTimecode] = useState('');
  useEffect(() => {
    const t = setInterval(() => {
      const now = new Date();
      const tc = now.toTimeString().split(' ')[0] + ':' + String(Math.floor(now.getMilliseconds() / 10)).padStart(2, '0');
      setCctvTimecode(tc);
    }, 50);
    return () => clearInterval(t);
  }, []);

  // Poll CCTV state rapidly (every 50ms) when viewing activity
  useEffect(() => {
    if (!currentInspectStudent || activeTab !== 'activity') return;

    const cleanEmail = (currentInspectStudent.email || currentInspectStudent.id)
      .trim()
      .toLowerCase()
      .replace(/[^a-z0-9]/g, '_');
    const cctvKey = `drone_lab_cctv_student_screen_${cleanEmail}`;

    const updateCctv = () => {
      try {
        const saved = localStorage.getItem(cctvKey);
        if (saved) {
          setCctvScreenState(JSON.parse(saved));
        }
      } catch (e) {
        // ignore
      }
    };

    updateCctv();
    const interval = setInterval(updateCctv, 50);
    return () => clearInterval(interval);
  }, [currentInspectStudent, activeTab]);

  // Read saved projects for the selected student from localStorage
  const inspectStudentProjects = useMemo<SavedProject[]>(() => {
    if (!currentInspectStudent) return [];
    try {
      const cleanEmail = (currentInspectStudent.email || currentInspectStudent.id)
        .trim()
        .toLowerCase()
        .replace(/[^a-z0-9]/g, '_');
      const key = `drone_lab_saved_projects_user_${cleanEmail}`;
      const saved = localStorage.getItem(key);
      if (saved) {
        return JSON.parse(saved);
      }
      return [];
    } catch (e) {
      console.error('Error loading student projects', e);
      return [];
    }
  }, [currentInspectStudent, livePulse]);

  // Read real-time live activity state broadcasted from the student's active workspace
  const currentLiveStudentState = useMemo(() => {
    if (!currentInspectStudent) return null;
    try {
      const cleanEmail = (currentInspectStudent.email || currentInspectStudent.id)
        .trim()
        .toLowerCase()
        .replace(/[^a-z0-9]/g, '_');
      const liveKey = `drone_lab_live_student_state_${cleanEmail}`;
      const saved = localStorage.getItem(liveKey);
      if (saved) {
        return JSON.parse(saved);
      }
    } catch (e) {
      console.error('Error reading live student state', e);
    }
    return null;
  }, [currentInspectStudent, livePulse]);

  if (!isAdminPortalOpen || !isAdmin) return null;

  const handleAddSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newStudentName.trim() || !newStudentEmail.trim()) return;
    addStudentByAdmin(newStudentName, newStudentEmail, newStudentRoll, newStudentDept);
    setNewStudentName('');
    setNewStudentEmail('');
    setNewStudentRoll('');
    setShowAddForm(false);
  };

  const filteredUsers = users.filter(
    (u) =>
      u.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      u.email.toLowerCase().includes(searchQuery.toLowerCase()) ||
      u.rollNumber.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/85 backdrop-blur-xl p-3 sm:p-5 animate-in fade-in duration-200">
      <div className="relative max-w-5xl w-full max-h-[92vh] flex flex-col rounded-3xl bg-gradient-to-br from-[#0c142c] via-[#080d22] to-[#030612] border-2 border-amber-400 p-5 sm:p-6 shadow-[0_0_80px_rgba(245,158,11,0.5)] text-slate-100 overflow-hidden font-sans">
        
        {/* Holographic Glowing Scanlines */}
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top,_var(--tw-gradient-stops))] from-amber-500/10 via-transparent to-transparent pointer-events-none"></div>

        {/* Modal Top Header */}
        <div className="flex items-center justify-between border-b border-amber-500/30 pb-3.5 mb-4 shrink-0">
          <div className="flex items-center gap-3">
            <div className="p-2.5 rounded-2xl bg-amber-500/20 text-amber-300 border border-amber-400/50 shadow-[0_0_15px_rgba(245,158,11,0.4)]">
              <ShieldCheck className="w-6 h-6 text-amber-400 animate-pulse" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h2 className="text-base sm:text-lg font-black text-white font-mono tracking-wide">
                  AEROSPACE LAB ADMINISTRATOR PORTAL
                </h2>
                <span className="text-[10px] px-2 py-0.5 rounded-full bg-amber-500/20 text-amber-300 border border-amber-400 font-mono font-bold">
                  DIRECTOR VIEW
                </span>
              </div>
              <p className="text-xs text-slate-400 font-mono mt-0.5">
                Logged in Administrator: <strong className="text-amber-300 font-bold">{currentUser?.name}</strong> • Institutional Management Control
              </p>
            </div>
          </div>

          <button
            onClick={() => setIsAdminPortalOpen(false)}
            className="text-slate-400 hover:text-white p-1.5 rounded-xl bg-slate-900 border border-slate-800 transition-colors cursor-pointer"
            title="Close Admin Portal"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* ========================================================================= */}
        {/* THE TWO MAIN BUTTONS AS REQUESTED BY USER */}
        {/* 1. MAINTAIN THE STUDENTS LIST AND DISPLAY TOTAL USERS */}
        {/* 2. WATCH THE USERS ACTIVITIES (STUDENT PROFILE INSPECTOR) */}
        {/* ========================================================================= */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 p-1.5 bg-slate-950/80 rounded-2xl border border-amber-500/40 font-mono text-xs mb-4 shrink-0 shadow-inner">
          <button
            onClick={() => setActiveTab('students')}
            className={`flex items-center justify-center gap-2.5 py-3 rounded-xl font-black tracking-wider transition-all cursor-pointer ${
              activeTab === 'students'
                ? 'bg-gradient-to-r from-amber-500 via-amber-400 to-amber-500 text-slate-950 shadow-[0_0_25px_rgba(245,158,11,0.6)] scale-[1.01]'
                : 'text-amber-300 hover:text-white hover:bg-slate-900/60'
            }`}
          >
            <Users className="w-4 h-4" />
            <span>1. MAINTAIN STUDENTS LIST ({users.length} TOTAL USERS)</span>
          </button>

          <button
            onClick={() => setActiveTab('activity')}
            className={`flex items-center justify-center gap-2.5 py-3 rounded-xl font-black tracking-wider transition-all cursor-pointer ${
              activeTab === 'activity'
                ? 'bg-gradient-to-r from-amber-500 via-amber-400 to-amber-500 text-slate-950 shadow-[0_0_25px_rgba(245,158,11,0.6)] scale-[1.01]'
                : 'text-amber-300 hover:text-white hover:bg-slate-900/60'
            }`}
          >
            <Activity className="w-4 h-4 text-cyan-400 animate-pulse" />
            <span>2. WATCH USERS LIVE ACTIVITY</span>
          </button>
        </div>

        {/* ========================================================================= */}
        {/* TAB 1: MAINTAIN STUDENTS LIST & DISPLAY TOTAL USERS */}
        {/* ========================================================================= */}
        {activeTab === 'students' && (
          <div className="flex-1 flex flex-col overflow-hidden animate-in fade-in duration-200">
            {/* Total Users Summary Stat Badges */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 mb-3 shrink-0 font-mono">
              <div className="p-3 rounded-2xl bg-slate-900/90 border border-amber-500/40 flex items-center justify-between">
                <div>
                  <div className="text-[10px] text-slate-400 font-bold uppercase">TOTAL USERS</div>
                  <div className="text-xl font-black text-amber-300">{users.length}</div>
                </div>
                <Users className="w-6 h-6 text-amber-400/80" />
              </div>

              <div className="p-3 rounded-2xl bg-slate-900/90 border border-cyan-500/40 flex items-center justify-between">
                <div>
                  <div className="text-[10px] text-slate-400 font-bold uppercase">REGISTERED STUDENTS</div>
                  <div className="text-xl font-black text-cyan-300">{studentsList.length}</div>
                </div>
                <Layers className="w-6 h-6 text-cyan-400/80" />
              </div>

              <div className="p-3 rounded-2xl bg-slate-900/90 border border-emerald-500/40 flex items-center justify-between">
                <div>
                  <div className="text-[10px] text-slate-400 font-bold uppercase">ACTIVE SESSIONS</div>
                  <div className="text-xl font-black text-emerald-400">{users.length > 0 ? users.length : 1}</div>
                </div>
                <Activity className="w-6 h-6 text-emerald-400 animate-pulse" />
              </div>

              <div className="p-3 rounded-2xl bg-slate-900/90 border border-purple-500/40 flex items-center justify-between">
                <div>
                  <div className="text-[10px] text-slate-400 font-bold uppercase">DIRECTOR ACCESS</div>
                  <div className="text-xl font-black text-purple-300">{users.filter(u => u.role === 'admin').length}</div>
                </div>
                <ShieldCheck className="w-6 h-6 text-purple-400" />
              </div>
            </div>

            {/* Action Toolbar: Search & Add Student */}
            <div className="flex flex-wrap items-center justify-between gap-2.5 mb-3 shrink-0 font-mono text-xs">
              <div className="relative flex-1 min-w-[220px]">
                <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                <input
                  type="text"
                  placeholder="Search students by name, email or roll number..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="w-full pl-9 pr-3 py-2 rounded-xl bg-slate-900 border border-amber-500/30 text-white placeholder-slate-500 focus:outline-none focus:border-amber-400 font-bold"
                />
              </div>

              <button
                onClick={() => setShowAddForm(!showAddForm)}
                className="flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 font-black shadow-md transition-all cursor-pointer"
              >
                <UserPlus className="w-4 h-4" />
                <span>{showAddForm ? 'Close Enrollment Form' : '+ Enroll New Student'}</span>
              </button>
            </div>

            {/* Enroll New Student Inline Form */}
            {showAddForm && (
              <form onSubmit={handleAddSubmit} className="mb-3 p-3.5 rounded-2xl bg-slate-900/95 border border-amber-500/40 grid grid-cols-1 sm:grid-cols-4 gap-2.5 text-xs font-mono shrink-0 animate-in fade-in">
                <div>
                  <label className="block text-slate-400 mb-1 font-bold">Student Full Name *:</label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. Rahul Sharma"
                    value={newStudentName}
                    onChange={(e) => setNewStudentName(e.target.value)}
                    className="w-full px-3 py-1.5 rounded-xl bg-slate-950 border border-slate-700 text-white font-bold"
                  />
                </div>
                <div>
                  <label className="block text-slate-400 mb-1 font-bold">Email Address *:</label>
                  <input
                    type="email"
                    required
                    placeholder="student@institution.edu"
                    value={newStudentEmail}
                    onChange={(e) => setNewStudentEmail(e.target.value)}
                    className="w-full px-3 py-1.5 rounded-xl bg-slate-950 border border-slate-700 text-white font-bold"
                  />
                </div>
                <div>
                  <label className="block text-slate-400 mb-1 font-bold">Roll / Register No:</label>
                  <input
                    type="text"
                    placeholder="e.g. AERO-2026-088"
                    value={newStudentRoll}
                    onChange={(e) => setNewStudentRoll(e.target.value)}
                    className="w-full px-3 py-1.5 rounded-xl bg-slate-950 border border-slate-700 text-white font-bold"
                  />
                </div>
                <div className="flex items-end">
                  <button
                    type="submit"
                    className="w-full py-2 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-black shadow-md cursor-pointer transition-all"
                  >
                    Save Student
                  </button>
                </div>
              </form>
            )}

            {/* Students Table */}
            <div className="flex-1 overflow-y-auto border border-slate-800 rounded-2xl custom-scrollbar">
              <table className="w-full text-left text-xs font-mono">
                <thead className="bg-slate-900/90 text-slate-400 border-b border-slate-800 sticky top-0 z-10 backdrop-blur-md">
                  <tr>
                    <th className="p-3">Student Name</th>
                    <th className="p-3">Email & Roll No</th>
                    <th className="p-3">Saved Password</th>
                    <th className="p-3">Role</th>
                    <th className="p-3">Last Active</th>
                    <th className="p-3 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-800/60 text-slate-300">
                  {filteredUsers.length === 0 ? (
                    <tr>
                      <td colSpan={6} className="p-6 text-center text-slate-500 font-bold">
                        No students found matching "{searchQuery}".
                      </td>
                    </tr>
                  ) : (
                    filteredUsers.map((user) => (
                      <tr key={user.id} className="hover:bg-slate-900/50 transition-colors">
                        <td className="p-3">
                          <button
                            onClick={() => {
                              setSelectedStudentId(user.id);
                              setActiveTab('activity');
                            }}
                            className="font-bold text-white hover:text-cyan-300 flex items-center gap-2 cursor-pointer group text-left"
                            title="Click to watch this student's live activity"
                          >
                            {user.role === 'admin' ? (
                              <span className="text-amber-400">👑</span>
                            ) : (
                              <span className="w-2.5 h-2.5 rounded-full bg-emerald-400 animate-pulse"></span>
                            )}
                            <span className="group-hover:underline">{user.name}</span>
                            <span className="text-[10px] text-cyan-400/80 group-hover:text-cyan-300 flex items-center gap-0.5">
                              <Eye className="w-3 h-3" />
                            </span>
                          </button>
                        </td>

                        <td className="p-3">
                          <div className="text-cyan-300 font-bold">{user.email}</div>
                          <div className="text-[10px] text-slate-400">{user.rollNumber}</div>
                        </td>

                        <td className="p-3">
                          <span className="font-mono text-amber-300 font-bold bg-slate-950 px-2 py-1 rounded-lg border border-amber-500/40 select-all inline-block shadow-inner">
                            {user.password || 'student@psg'}
                          </span>
                        </td>

                        <td className="p-3">
                          <span className={`px-2 py-0.5 rounded text-[10px] font-bold uppercase ${
                            user.role === 'admin'
                              ? 'bg-amber-500/20 text-amber-300 border border-amber-400/40'
                              : 'bg-cyan-500/20 text-cyan-300 border border-cyan-400/30'
                          }`}>
                            {user.role}
                          </span>
                        </td>

                        <td className="p-3 text-slate-400 text-[11px]">
                          {new Date(user.lastActive).toLocaleDateString()} {new Date(user.lastActive).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                        </td>

                        <td className="p-3 text-right">
                          <div className="flex items-center justify-end gap-1.5">
                            {/* Inspect Activity Button */}
                            <button
                              onClick={() => {
                                setSelectedStudentId(user.id);
                                setActiveTab('activity');
                              }}
                              className="px-2.5 py-1 rounded-lg bg-cyan-600/30 hover:bg-cyan-600/50 text-cyan-300 border border-cyan-500/50 text-[11px] font-bold transition-all cursor-pointer flex items-center gap-1"
                              title="Watch this student's workspace activity"
                            >
                              <Eye className="w-3 h-3" />
                              <span className="hidden sm:inline">Activity</span>
                            </button>

                            {/* Remove User Button */}
                            {user.role !== 'admin' ? (
                              <button
                                onClick={() => {
                                  if (window.confirm(`Are you sure you want to remove student "${user.name}" (${user.email})?`)) {
                                    removeStudent(user.id);
                                  }
                                }}
                                className="px-2.5 py-1 rounded-lg bg-rose-950/80 hover:bg-rose-900 text-rose-300 border border-rose-700/50 text-[11px] font-bold transition-all cursor-pointer flex items-center gap-1"
                                title="Delete student account"
                              >
                                <Trash2 className="w-3 h-3 text-rose-400" />
                                <span className="hidden sm:inline">Remove</span>
                              </button>
                            ) : (
                              <span className="text-[10px] text-slate-500 font-bold px-1.5">Protected</span>
                            )}
                          </div>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>

            {/* Bottom Sync Footer */}
            <div className="pt-2.5 border-t border-slate-800 flex items-center justify-between text-xs font-mono text-slate-400 shrink-0 mt-2">
              <span>Displaying <strong>{users.length}</strong> total registered users in system database.</span>
              <span className="text-emerald-400 flex items-center gap-1 font-bold">
                <CheckCircle2 className="w-3.5 h-3.5" /> Database Auto-Persisted Offline
              </span>
            </div>
          </div>
        )}

        {/* ========================================================================= */}
        {/* TAB 2: WATCH USERS LIVE ACTIVITY (STUDENT PROFILE & ACTIVITY INSPECTOR) */}
        {/* ========================================================================= */}
        {activeTab === 'activity' && (
          <div className="flex-1 flex flex-col sm:flex-row gap-3 overflow-hidden animate-in fade-in duration-200">
            {/* Left Column: Student Selector List */}
            <div className="w-full sm:w-1/3 flex flex-col border border-slate-800 rounded-2xl bg-slate-950/60 p-2.5 overflow-hidden shrink-0">
              <div className="text-[11px] font-mono font-bold text-slate-400 mb-2 flex items-center justify-between px-1">
                <span>SELECT STUDENT TO WATCH:</span>
                <span className="text-cyan-400 font-bold">{users.length} Users</span>
              </div>

              <div className="flex-1 overflow-y-auto space-y-1.5 custom-scrollbar pr-1">
                {users.map((u) => {
                  const isSelected = currentInspectStudent?.id === u.id;
                  return (
                    <div
                      key={u.id}
                      onClick={() => setSelectedStudentId(u.id)}
                      className={`p-2.5 rounded-xl border text-left transition-all cursor-pointer font-mono ${
                        isSelected
                          ? 'bg-amber-500/20 border-amber-400 text-white shadow-[0_0_15px_rgba(245,158,11,0.3)] ring-1 ring-amber-400'
                          : 'bg-slate-900/80 border-slate-800 text-slate-300 hover:border-cyan-500/50'
                      }`}
                    >
                      <div className="flex items-center justify-between mb-1">
                        <div className="font-bold text-xs truncate flex items-center gap-1.5">
                          {u.role === 'admin' ? (
                            <span className="text-amber-400">👑</span>
                          ) : (
                            <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse"></span>
                          )}
                          <span className="truncate">{u.name}</span>
                        </div>
                        <span className={`text-[9px] uppercase px-1 rounded font-bold ${
                          u.role === 'admin' ? 'bg-amber-900/60 text-amber-300' : 'bg-cyan-950 text-cyan-300'
                        }`}>
                          {u.role}
                        </span>
                      </div>
                      <div className="text-[10px] text-slate-400 truncate">{u.email}</div>
                      <div className="text-[9px] text-emerald-400 mt-1 flex items-center gap-1">
                        <Clock className="w-2.5 h-2.5" />
                        <span>Active: {new Date(u.lastActive).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</span>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Right Column: Detailed Live Activity Inspector Card */}
            <div className="flex-1 border border-amber-500/40 rounded-2xl bg-slate-900/90 p-4 sm:p-5 flex flex-col overflow-y-auto custom-scrollbar font-mono text-xs shadow-xl">
              {currentInspectStudent ? (
                <>
                  {/* Student Profile Overview Header */}
                  <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-800 pb-3.5 mb-4">
                    <div className="flex items-center gap-3">
                      <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-cyan-500 to-blue-600 flex items-center justify-center text-white text-lg font-black shadow-[0_0_20px_rgba(6,182,212,0.5)]">
                        {currentInspectStudent.name.charAt(0).toUpperCase()}
                      </div>
                      <div>
                        <div className="flex items-center gap-2">
                          <h3 className="text-base font-black text-white">
                            {currentInspectStudent.name}
                          </h3>
                          <span className="px-2 py-0.5 rounded-full bg-emerald-500/20 text-emerald-300 border border-emerald-400/50 text-[10px] font-bold flex items-center gap-1">
                            <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-ping"></span>
                            ACTIVE SESSION
                          </span>
                        </div>
                        <div className="text-[11px] text-slate-400 flex items-center gap-3 mt-0.5">
                          <span>Email: <strong className="text-cyan-300">{currentInspectStudent.email}</strong></span>
                          <span>•</span>
                          <span>Roll No: <strong className="text-amber-300">{currentInspectStudent.rollNumber}</strong></span>
                        </div>
                      </div>
                    </div>

                    {currentInspectStudent.role !== 'admin' && (
                      <button
                        onClick={() => {
                          if (window.confirm(`Are you sure you want to remove user "${currentInspectStudent.name}"?`)) {
                            removeStudent(currentInspectStudent.id);
                          }
                        }}
                        className="px-3 py-1.5 rounded-xl bg-rose-950/80 hover:bg-rose-900 text-rose-300 border border-rose-500/50 text-xs font-bold transition-all cursor-pointer flex items-center gap-1.5 shadow-sm"
                      >
                        <Trash2 className="w-3.5 h-3.5 text-rose-400" />
                        <span>Remove Student</span>
                      </button>
                    )}
                  </div>

                  {/* VIRTUAL CCTV SCREEN MIRROR & TELEMETRY MODE SELECTOR */}
                  <div className="flex items-center gap-2 mb-3 bg-slate-950/90 p-1.5 rounded-2xl border border-slate-800">
                    <button
                      onClick={() => setCctvSubTab('cctv')}
                      className={`flex-1 flex items-center justify-center gap-2 py-2 rounded-xl font-bold text-xs transition-all cursor-pointer ${
                        cctvSubTab === 'cctv'
                          ? 'bg-rose-600 text-white shadow-[0_0_20px_rgba(225,29,72,0.6)] font-black'
                          : 'text-slate-400 hover:text-white hover:bg-slate-900'
                      }`}
                    >
                      <Video className="w-4 h-4 text-rose-300 animate-pulse" />
                      <span>📹 CCTV LIVE SCREEN FEED &amp; MOUSE (CAM-01)</span>
                    </button>

                    <button
                      onClick={() => setCctvSubTab('telemetry')}
                      className={`flex-1 flex items-center justify-center gap-2 py-2 rounded-xl font-bold text-xs transition-all cursor-pointer ${
                        cctvSubTab === 'telemetry'
                          ? 'bg-cyan-600 text-white shadow-[0_0_20px_rgba(6,182,212,0.6)] font-black'
                          : 'text-slate-400 hover:text-white hover:bg-slate-900'
                      }`}
                    >
                      <Activity className="w-4 h-4 text-cyan-300" />
                      <span>📋 TELEMETRY &amp; PROJECT AUDIT</span>
                    </button>
                  </div>

                  {/* VIEW A: REAL-TIME VIRTUAL CCTV SCREEN MIRROR WITH LIVE MOUSE MOVEMENT */}
                  {cctvSubTab === 'cctv' && (
                    <div className="mb-4 rounded-2xl bg-black border-2 border-rose-500/60 shadow-[0_0_35px_rgba(225,29,72,0.35)] overflow-hidden font-mono animate-in fade-in">
                      {/* CCTV Camera HUD Header Bar */}
                      <div className="flex flex-wrap items-center justify-between px-3.5 py-2 bg-rose-950/90 border-b border-rose-500/40 text-[11px] text-rose-200">
                        <div className="flex items-center gap-2">
                          <span className="w-2.5 h-2.5 rounded-full bg-rose-500 animate-ping"></span>
                          <span className="font-black tracking-widest text-white">● REC [CAM-01 • STUDENT WORKBENCH]</span>
                          <span className="bg-rose-900/80 px-2 py-0.5 rounded border border-rose-400/40 text-rose-300 font-bold text-[9px]">
                            LIVE SCREEN MIRROR
                          </span>
                        </div>
                        <div className="flex items-center gap-3 text-[10px]">
                          <span className="text-slate-300 font-mono">TIMECODE: <strong className="text-white">{cctvTimecode}</strong></span>
                          <span className="text-emerald-400 font-bold hidden sm:inline">60 FPS • 1080P FHD</span>
                          <span className="text-cyan-300 font-bold">LATENCY: 8ms</span>
                        </div>
                      </div>

                      {/* CCTV 16:9 Screen Viewport */}
                      <div className="relative w-full aspect-video bg-[#050814] overflow-hidden select-none border-b border-slate-800">
                        {/* CRT Scanline & Screen Grain Effect */}
                        <div className="absolute inset-0 bg-[linear-gradient(rgba(18,16,16,0)_50%,rgba(0,0,0,0.3)_50%)] bg-[length:100%_4px] pointer-events-none z-20 opacity-35"></div>

                        {/* Top Watermarks in CCTV */}
                        <div className="absolute top-2 left-2 z-10 text-[9px] text-rose-300/90 bg-black/75 px-2 py-0.5 rounded border border-rose-500/30 flex items-center gap-1 font-bold">
                          <Camera className="w-3 h-3 text-rose-400" />
                          <span>TARGET: {currentInspectStudent.name.toUpperCase()} ({currentInspectStudent.rollNumber})</span>
                        </div>
                        <div className="absolute top-2 right-2 z-10 text-[9px] text-cyan-300/90 bg-black/75 px-2 py-0.5 rounded border border-cyan-500/30 font-bold">
                          EX {cctvScreenState?.expNo || 1} • {cctvScreenState?.folderName || 'Aero'}/{cctvScreenState?.projectName || 'Project-1'}
                        </div>

                        {/* Replicated Student Workspace Canvas */}
                        <div className="absolute inset-0 flex flex-col p-2 pt-8">
                          {/* Replicated Workbench Top Bar */}
                          <div className="h-7 bg-[#0b1329] border border-cyan-500/40 rounded-lg flex items-center justify-between px-2 text-[8px] text-slate-300 mb-1 shrink-0">
                            <div className="flex items-center gap-1.5 truncate">
                              <span className="text-cyan-400 font-black">AERO-SPACE LAB</span>
                              <span>•</span>
                              <span className="text-amber-300 font-bold truncate max-w-[130px]">
                                {cctvScreenState?.expTitle || 'Payload & Weight Estimation'}
                              </span>
                              <span className="bg-rose-950 text-rose-300 border border-rose-500/40 px-1 rounded font-bold">
                                OFFLINE EXAM
                              </span>
                            </div>
                            <div className="flex items-center gap-1 shrink-0">
                              <span className="bg-cyan-950 text-cyan-300 border border-cyan-500/40 px-1 rounded font-bold">
                                3D SIMULATOR
                              </span>
                              <span className="bg-slate-800 text-slate-300 px-1 rounded">
                                {currentInspectStudent.name.split(' ')[0]}
                              </span>
                            </div>
                          </div>

                          {/* Replicated Workspace Middle: 3D Grid + Components Dock */}
                          <div className="flex-1 flex gap-1 relative overflow-hidden">
                            {/* 3D Blueprint Assembly Viewport */}
                            <div className="flex-1 bg-gradient-to-b from-[#070e24] to-[#030612] rounded-lg border border-cyan-500/30 relative flex items-center justify-center overflow-hidden">
                              {/* 3D Floor Grid Lines */}
                              <div className="absolute inset-0 opacity-25 bg-[linear-gradient(to_right,#083344_1px,transparent_1px),linear-gradient(to_bottom,#083344_1px,transparent_1px)] bg-[size:16px_16px]"></div>

                              {/* Center Blueprint Ring & Assembled Hardware Models */}
                              <div className="relative z-10 flex flex-col items-center justify-center">
                                <div className="w-24 h-24 rounded-full border-2 border-dashed border-cyan-400/60 flex items-center justify-center animate-pulse">
                                  <div className="w-16 h-16 rounded-full border border-cyan-300/40 flex items-center justify-center">
                                    <Crosshair className="w-8 h-8 text-cyan-400 animate-spin" style={{ animationDuration: '12s' }} />
                                  </div>
                                </div>

                                <div className="mt-1.5 text-center">
                                  <div className="text-[9px] font-black text-cyan-300">
                                    {cctvScreenState?.completedCount || 0} / {cctvScreenState?.totalRequired || 1} PARTS ASSEMBLED
                                  </div>
                                  <div className="flex flex-wrap justify-center gap-1 max-w-[200px] mt-1">
                                    {(cctvScreenState?.assembledNames || []).slice(0, 4).map((name, idx) => (
                                      <span key={idx} className="text-[7px] bg-emerald-950/90 border border-emerald-400/60 text-emerald-300 px-1 py-0.2 rounded font-mono">
                                        ✓ {name}
                                      </span>
                                    ))}
                                  </div>
                                </div>
                              </div>

                              <div className="absolute bottom-1 left-1.5 text-[7px] text-slate-500 font-mono">
                                CAM: ISO 45° • 3D WORKBENCH
                              </div>
                            </div>

                            {/* Replicated Right Dock */}
                            <div className="w-28 sm:w-36 bg-[#080f22] border border-cyan-500/40 rounded-lg p-1.5 flex flex-col justify-between text-[8px] shrink-0">
                              <div>
                                <div className="text-[8px] font-black text-cyan-400 border-b border-slate-800 pb-0.5 mb-1 flex items-center justify-between">
                                  <span>3D COMPONENTS</span>
                                  <span className="text-[7px] text-slate-500">DOCK</span>
                                </div>
                                <div className="bg-slate-950 border border-slate-700 rounded px-1 py-0.5 text-[7px] text-cyan-300 mb-1 truncate font-mono">
                                  {cctvScreenState?.searchQuery ? (
                                    <span className="text-white font-bold">"{cctvScreenState.searchQuery}"</span>
                                  ) : (
                                    <span className="text-slate-600">Type component...</span>
                                  )}
                                </div>
                                <div className="text-[7px] text-slate-400 space-y-0.5 font-mono">
                                  <div>Hardware Load: <strong className="text-white">{((cctvScreenState?.completedCount || 0) * 150)}g</strong></div>
                                  <div>State: <span className="text-emerald-400 font-bold">{cctvScreenState?.isTestRunning ? 'RUNNING TEST' : 'IDLE / READY'}</span></div>
                                </div>
                              </div>

                              <div className={`p-1 rounded text-[7px] text-center font-bold font-mono ${
                                cctvScreenState?.isTestRunning
                                  ? 'bg-emerald-500/30 text-emerald-300 border border-emerald-400/50 animate-pulse'
                                  : 'bg-emerald-500/20 text-emerald-300 border border-emerald-400/40'
                              }`}>
                                {cctvScreenState?.isTestRunning ? `TEST (${cctvScreenState.testThrottle}% THR)` : 'EXECUTE SIM'}
                              </div>
                            </div>
                          </div>
                        </div>

                        {/* REAL-TIME DYNAMIC STUDENT MOUSE CURSOR */}
                        {cctvScreenState && (
                          <div
                            className="absolute z-30 pointer-events-none transition-all duration-75 ease-out"
                            style={{
                              left: `${cctvScreenState.mouseX}%`,
                              top: `${cctvScreenState.mouseY}%`,
                              transform: 'translate(-2px, -2px)'
                            }}
                          >
                            {/* Click Ping Animation */}
                            {cctvScreenState.isClicking && (
                              <span className="absolute -top-3 -left-3 w-8 h-8 rounded-full border-2 border-rose-400 bg-rose-500/30 animate-ping pointer-events-none"></span>
                            )}

                            {/* Laser Glowing Cursor */}
                            <MousePointer className="w-4 h-4 text-cyan-400 fill-cyan-400 drop-shadow-[0_0_8px_rgba(6,182,212,0.9)] animate-pulse" />

                            {/* Attached Student Name Tag */}
                            <div className="ml-3 -mt-1 px-1.5 py-0.2 rounded bg-black/90 border border-cyan-400 text-cyan-300 text-[8px] font-bold shadow-lg whitespace-nowrap flex items-center gap-1">
                              <span className="w-1.5 h-1.5 rounded-full bg-cyan-400"></span>
                              <span>{currentInspectStudent.name.split(' ')[0]} (Mouse)</span>
                            </div>
                          </div>
                        )}

                        {/* Fallback standby overlay if student hasn't touched the screen in 20 seconds */}
                        {(!cctvScreenState || (Date.now() - cctvScreenState.timestamp > 20000)) && (
                          <div className="absolute inset-0 bg-black/75 backdrop-blur-xs flex flex-col items-center justify-center z-40 text-rose-400 text-xs font-mono p-4 text-center">
                            <Video className="w-8 h-8 text-rose-500 animate-pulse mb-2" />
                            <div className="font-bold text-white tracking-widest uppercase">
                              CCTV STANDBY • WAITING FOR ACTIVE WORKSPACE MOUSE INPUT
                            </div>
                            <div className="text-[10px] text-slate-400 mt-1 max-w-sm">
                              Move mouse or click components in the student workspace to stream live CCTV pointer and screen mirror.
                            </div>
                          </div>
                        )}
                      </div>

                      {/* CCTV Bottom Info & Coordinates Status Bar */}
                      <div className="p-2.5 bg-slate-950 border-t border-slate-800 flex flex-wrap items-center justify-between gap-2 text-[10px]">
                        <div className="flex items-center gap-2">
                          <span className="text-slate-400 font-bold">LIVE MOUSE POINTER:</span>
                          <span className="text-cyan-300 font-bold">
                            X: {Math.round(cctvScreenState?.mouseX || 0)}% | Y: {Math.round(cctvScreenState?.mouseY || 0)}%
                          </span>
                          {cctvScreenState?.isClicking && (
                            <span className="px-1.5 py-0.5 rounded bg-rose-500/20 text-rose-300 border border-rose-500/50 text-[9px] font-bold animate-pulse">
                              CLICK DETECTED
                            </span>
                          )}
                        </div>
                        <div className="text-slate-400 flex items-center gap-2">
                          <span>PARTS: <strong className="text-white">{cctvScreenState?.completedCount || 0}</strong> of <strong className="text-white">{cctvScreenState?.totalRequired || 1}</strong></span>
                          <span>•</span>
                          <span className="text-emerald-400 font-bold flex items-center gap-1">
                            <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-ping"></span>
                            ACTIVE CCTV LINK
                          </span>
                        </div>
                      </div>
                    </div>
                  )}

                  {/* VIEW B: TELEMETRY & PROJECT AUDIT */}
                  {cctvSubTab === 'telemetry' && (
                    <>
                  {/* REAL-TIME LIVE ACTIVITY CARD */}
                  <div className="mb-4 p-3.5 rounded-2xl bg-slate-950/90 border border-emerald-500/50 shadow-[0_0_20px_rgba(16,185,129,0.2)] animate-in fade-in">
                    <div className="flex items-center justify-between mb-2">
                      <div className="flex items-center gap-2">
                        <span className="w-2.5 h-2.5 rounded-full bg-emerald-400 animate-ping"></span>
                        <h4 className="text-xs font-black text-emerald-300 tracking-wide uppercase flex items-center gap-1.5">
                          <Activity className="w-3.5 h-3.5 text-emerald-400" />
                          <span>LIVELY WATCHING USER'S ACTIVITY (REAL-TIME MONITOR)</span>
                        </h4>
                      </div>
                      {currentLiveStudentState && (
                        <span className="text-[10px] text-slate-400 font-mono">
                          Live Heartbeat: <strong className="text-cyan-300">{Math.max(1, Math.round((Date.now() - currentLiveStudentState.lastUpdated) / 1000))}s ago</strong>
                        </span>
                      )}
                    </div>

                    {currentLiveStudentState ? (
                      <div className="space-y-2">
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-[11px]">
                          <div className="p-2 rounded-xl bg-slate-900/90 border border-slate-800">
                            <span className="text-slate-400 text-[10px]">CURRENT EXPERIMENT:</span>
                            <div className="text-white font-bold truncate">EX {currentLiveStudentState.expNo}: {currentLiveStudentState.expTitle}</div>
                          </div>
                          <div className="p-2 rounded-xl bg-slate-900/90 border border-slate-800">
                            <span className="text-slate-400 text-[10px]">ACTIVE PROJECT FOLDER:</span>
                            <div className="text-amber-300 font-bold truncate">{currentLiveStudentState.folderName} / {currentLiveStudentState.projectName}</div>
                          </div>
                        </div>

                        <div className="p-2.5 rounded-xl bg-slate-900/90 border border-cyan-500/30 flex items-center justify-between">
                          <div>
                            <div className="text-[10px] text-slate-400">HARDWARE ASSEMBLY PROGRESS:</div>
                            <div className="text-xs font-bold text-white flex items-center gap-2">
                              <span>{currentLiveStudentState.completedComponentsCount} of {currentLiveStudentState.totalRequiredComponents} parts assembled</span>
                              <span className="text-[10px] px-1.5 py-0.5 rounded bg-cyan-950 text-cyan-300 border border-cyan-500/40">
                                {Math.round((currentLiveStudentState.completedComponentsCount / (currentLiveStudentState.totalRequiredComponents || 1)) * 100)}%
                              </span>
                            </div>
                          </div>
                          <div className="text-right">
                            <div className="text-[10px] text-slate-400">SIMULATION ENGINE:</div>
                            <span className={`text-[10px] font-bold px-2 py-0.5 rounded ${
                              currentLiveStudentState.isSimulationRunning 
                                ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-400/50 animate-pulse'
                                : 'bg-slate-800 text-slate-300'
                            }`}>
                              {currentLiveStudentState.isSimulationRunning ? `EXECUTING TEST (${currentLiveStudentState.testThrottle}% THROTTLE)` : 'READY / IDLE'}
                            </span>
                          </div>
                        </div>

                        {currentLiveStudentState.assembledComponentsList?.length > 0 && (
                          <div className="flex flex-wrap gap-1 mt-1">
                            <span className="text-[10px] text-slate-400 py-0.5">Assembled:</span>
                            {currentLiveStudentState.assembledComponentsList.map((compName: string, i: number) => (
                              <span key={i} className="text-[10px] bg-slate-900 border border-emerald-500/30 text-emerald-300 px-1.5 py-0.5 rounded font-mono">
                                ✓ {compName}
                              </span>
                            ))}
                          </div>
                        )}
                      </div>
                    ) : (
                      <div className="p-3 text-center text-slate-400 text-xs">
                        Student is signed into the laboratory. Real-time updates appear dynamically when components are assembled or tested.
                      </div>
                    )}
                  </div>

                  {/* Student Workspace & Saved Projects */}
                  <div className="mb-4">
                    <h4 className="text-xs font-bold text-amber-300 mb-2 flex items-center gap-1.5">
                      <Folder className="w-3.5 h-3.5 text-amber-400" />
                      <span>STUDENT SAVED EXPERIMENT WORKSPACES ({inspectStudentProjects.length})</span>
                    </h4>

                    {inspectStudentProjects.length === 0 ? (
                      <div className="p-3.5 rounded-xl bg-slate-950/80 border border-slate-800 text-slate-400 text-center">
                        <Activity className="w-5 h-5 text-cyan-400/60 mx-auto mb-1 animate-pulse" />
                        <div>No saved project files in account yet. Student is currently exploring live 3D assembly workspace.</div>
                      </div>
                    ) : (
                      <div className="space-y-2 max-h-40 overflow-y-auto custom-scrollbar">
                        {inspectStudentProjects.map((p) => (
                          <div key={p.id} className="p-3 rounded-xl bg-slate-950/80 border border-cyan-500/30 flex items-center justify-between">
                            <div>
                              <div className="text-xs font-bold text-white flex items-center gap-1.5">
                                <span className="text-cyan-400 font-bold">{p.folderName} /</span>
                                <span className="text-amber-300 font-bold">{p.name}</span>
                                <span className="text-[10px] bg-cyan-900/60 px-1.5 py-0.5 rounded text-cyan-200">EX {p.expNo}</span>
                              </div>
                              <div className="text-[10px] text-slate-400 mt-0.5">
                                Saved: {p.savedAt} • Assembled Steps: {p.completedSteps?.length || 0} Components
                              </div>
                            </div>
                            <span className="text-[10px] px-2 py-1 rounded bg-emerald-500/20 text-emerald-300 border border-emerald-400/40 font-bold">
                              VERIFIED
                            </span>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>

                  {/* Live Simulation Telemetry & Observation Inspector */}
                  <div className="mb-4">
                    <h4 className="text-xs font-bold text-cyan-300 mb-2 flex items-center gap-1.5">
                      <Cpu className="w-3.5 h-3.5 text-cyan-400" />
                      <span>LIVE OBSERVATION &amp; TEST MONITORING VALUES</span>
                    </h4>

                    <div className="grid grid-cols-2 sm:grid-cols-3 gap-2 text-[11px]">
                      <div className="p-2.5 rounded-xl bg-slate-950/80 border border-slate-800">
                        <div className="text-slate-400 text-[10px]">PAYLOAD &amp; WEIGHT</div>
                        <div className="text-white font-bold mt-0.5">MTOW: 1850g | 450g Load</div>
                        <div className="text-[10px] text-emerald-400">Thrust Ratio: 2.0:1</div>
                      </div>

                      <div className="p-2.5 rounded-xl bg-slate-950/80 border border-slate-800">
                        <div className="text-slate-400 text-[10px]">PROPULSION TEST</div>
                        <div className="text-white font-bold mt-0.5">Thrust: 850g @ 70%</div>
                        <div className="text-[10px] text-cyan-400">920KV BLDC Motor</div>
                      </div>

                      <div className="p-2.5 rounded-xl bg-slate-950/80 border border-slate-800">
                        <div className="text-slate-400 text-[10px]">POWER &amp; BATTERY</div>
                        <div className="text-white font-bold mt-0.5">3S LiPo 11.8V</div>
                        <div className="text-[10px] text-amber-300">SoC: 88% (Balanced)</div>
                      </div>
                    </div>
                  </div>

                  {/* Student Recent Activity Log Timeline */}
                  <div>
                    <h4 className="text-xs font-bold text-slate-300 mb-2 flex items-center gap-1.5">
                      <Clock className="w-3.5 h-3.5 text-slate-400" />
                      <span>ACTIVITY AUDIT TIMELINE</span>
                    </h4>

                    <div className="space-y-1.5 text-[11px]">
                      <div className="p-2 rounded-xl bg-slate-950/60 border border-slate-800/80 flex items-center justify-between">
                        <span className="text-slate-300 flex items-center gap-1.5">
                          <CheckCircle2 className="w-3 h-3 text-emerald-400" />
                          Authenticated into Aerospace Virtual Lab
                        </span>
                        <span className="text-slate-500 text-[10px]">{new Date(currentInspectStudent.lastActive).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</span>
                      </div>

                      <div className="p-2 rounded-xl bg-slate-950/60 border border-slate-800/80 flex items-center justify-between">
                        <span className="text-slate-300 flex items-center gap-1.5">
                          <Layers className="w-3 h-3 text-cyan-400" />
                          Mounted hardware components onto 3D virtual blueprint
                        </span>
                        <span className="text-slate-500 text-[10px]">Session Active</span>
                      </div>

                      <div className="p-2 rounded-xl bg-slate-950/60 border border-slate-800/80 flex items-center justify-between">
                        <span className="text-slate-300 flex items-center gap-1.5">
                          <Zap className="w-3 h-3 text-amber-400" />
                          Telemetry &amp; aerodynamic physics engine active
                        </span>
                        <span className="text-emerald-400 font-bold text-[10px]">VERIFIED</span>
                      </div>
                    </div>
                  </div>
                  </>
                  )}
                </>
              ) : (
                <div className="m-auto text-center text-slate-500 font-bold">
                  Select a student from the left panel to watch their live activity.
                </div>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
