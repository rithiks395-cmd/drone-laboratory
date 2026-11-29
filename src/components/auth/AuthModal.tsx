import React, { useState, useEffect } from 'react';
import { useAuth } from '../../context/AuthContext';
import { 
  User, 
  Lock, 
  Mail, 
  ShieldCheck, 
  GraduationCap, 
  ArrowRight, 
  X, 
  Sparkles, 
  AlertCircle,
  KeyRound,
  CheckCircle2
} from 'lucide-react';

interface AuthModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSuccess?: () => void;
  initialTab?: 'login' | 'register' | 'admin';
}

export const AuthModal: React.FC<AuthModalProps> = ({
  isOpen,
  onClose,
  onSuccess,
  initialTab = 'login',
}) => {
  const { loginStudent, loginAdmin, registerStudent } = useAuth();
  const [tab, setTab] = useState<'login' | 'register' | 'admin'>(initialTab);

  // Sync tab whenever modal opens with a specific requested initialTab
  useEffect(() => {
    if (isOpen) {
      setTab(initialTab);
      setErrorMessage(null);
      setSuccessMessage(null);
      setLoginEmail('');
      setLoginPassword('');
      setRegName('');
      setRegEmail('');
      setRegPassword('');
      setAdminUser('');
      setAdminPassword('');
    }
  }, [isOpen, initialTab]);

  // Student Login state
  const [loginEmail, setLoginEmail] = useState('');
  const [loginPassword, setLoginPassword] = useState('');

  // Register state (only username, email id, password as requested!)
  const [regName, setRegName] = useState('');
  const [regEmail, setRegEmail] = useState('');
  const [regPassword, setRegPassword] = useState('');

  // Admin Login state (admin types their username and password directly)
  const [adminUser, setAdminUser] = useState('');
  const [adminPassword, setAdminPassword] = useState('');

  // Error/Success messages
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);

  if (!isOpen) return null;

  const handleStudentLoginSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage(null);

    const cleanInput = loginEmail.trim();
    if (!cleanInput) {
      setErrorMessage('Please enter your valid Email ID or Username.');
      return;
    }
    if (!loginPassword || loginPassword.length < 6) {
      setErrorMessage('Password must be at least 6 characters long.');
      return;
    }

    const res = loginStudent(cleanInput, loginPassword);
    if (res.success) {
      setSuccessMessage('Login successful! Entering lab workspace...');
      setTimeout(() => {
        setSuccessMessage(null);
        onClose();
        if (onSuccess) onSuccess();
      }, 500);
    } else {
      setErrorMessage(res.message || 'Login failed. Please verify credentials.');
    }
  };

  const handleRegisterSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage(null);

    const cleanName = regName.trim();
    const cleanEmail = regEmail.trim().toLowerCase();
    const cleanPassword = regPassword.trim();

    if (!cleanName || cleanName.length < 3) {
      setErrorMessage('Username must be at least 3 characters long.');
      return;
    }

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(cleanEmail)) {
      setErrorMessage('Please enter a valid email address (e.g. user@example.com).');
      return;
    }

    if (!cleanPassword || cleanPassword.length < 6) {
      setErrorMessage('Password must be at least 6 characters long.');
      return;
    }

    const res = registerStudent(cleanName, cleanEmail, cleanPassword);
    if (res.success) {
      setSuccessMessage('Account created successfully! Credentials saved in Admin Portal. Please sign in now:');
      setLoginEmail(cleanEmail);
      setLoginPassword('');
      setTimeout(() => {
        setTab('login');
      }, 1000);
    } else {
      setErrorMessage(res.message || 'Registration failed.');
    }
  };

  const handleAdminLoginSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage(null);

    if (!adminUser.trim()) {
      setErrorMessage('Please enter the administrator username.');
      return;
    }
    if (!adminPassword || adminPassword.length < 6) {
      setErrorMessage('Password must be at least 6 characters long.');
      return;
    }

    const res = loginAdmin(adminUser, adminPassword);
    if (res.success) {
      setSuccessMessage(`Welcome Administrator ${adminUser}! Access granted.`);
      setTimeout(() => {
        setSuccessMessage(null);
        onClose();
        if (onSuccess) onSuccess();
      }, 500);
    } else {
      setErrorMessage(res.message || 'Admin authentication failed.');
    }
  };

  const isAdminMode = initialTab === 'admin' || tab === 'admin';

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/85 backdrop-blur-xl p-4 animate-in fade-in duration-200">
      <div className={`relative max-w-md w-full rounded-2xl bg-gradient-to-br from-[#0c142c] via-[#080e22] to-[#040816] border-2 ${
        isAdminMode 
          ? 'border-amber-400 shadow-[0_0_60px_rgba(245,158,11,0.6)]' 
          : 'border-cyan-400 shadow-[0_0_60px_rgba(6,182,212,0.6)]'
      } p-6 sm:p-7 text-slate-100 overflow-hidden`}>
        
        {/* Holographic animated scanline */}
        <div className={`absolute inset-0 bg-[radial-gradient(ellipse_at_top,_var(--tw-gradient-stops))] ${
          isAdminMode ? 'from-amber-500/10' : 'from-cyan-500/10'
        } via-transparent to-transparent pointer-events-none`}></div>

        {/* Close Button */}
        <button
          onClick={onClose}
          className="absolute top-4 right-4 text-slate-400 hover:text-white p-1 rounded-lg bg-slate-900 border border-slate-800 transition-colors cursor-pointer"
        >
          <X className="w-4 h-4" />
        </button>

        {/* Modal Header */}
        <div className="text-center mb-5">
          <div className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full ${
            isAdminMode 
              ? 'bg-amber-500/20 text-amber-300 border-amber-400/40' 
              : 'bg-cyan-500/20 text-cyan-300 border-cyan-400/40'
          } text-xs font-mono font-bold border mb-2`}>
            {isAdminMode ? <ShieldCheck className="w-3.5 h-3.5 text-amber-400" /> : <Sparkles className="w-3.5 h-3.5 text-amber-300" />}
            <span>{isAdminMode ? 'INSTITUTIONAL ADMINISTRATOR PORTAL' : 'STUDENT AUTHENTICATION PORTAL'}</span>
          </div>
          <h2 className="text-xl sm:text-2xl font-black text-white tracking-wide">
            {tab === 'admin' ? 'Admin Portal Sign In' : (tab === 'login' ? 'Student Account Login' : 'Create Student Account')}
          </h2>
          <p className="text-xs text-slate-400 font-mono mt-1">
            {tab === 'admin'
              ? 'Director Level Clearance: RITHIK & LAKSHMI NARASIMMAN alone'
              : 'Access your individualized flight experiments and saved project folders'}
          </p>
        </div>

        {/* Tab Selection: STRICTLY HIDDEN IN ADMIN MODE (Only login alone, no sign up!) */}
        {!isAdminMode && (
          <div className="grid grid-cols-2 gap-1 p-1 bg-slate-900/90 rounded-xl border border-slate-800 text-xs font-mono mb-5">
            <button
              onClick={() => {
                setTab('login');
                setErrorMessage(null);
              }}
              className={`py-1.5 rounded-lg font-bold transition-all cursor-pointer ${
                tab === 'login'
                  ? 'bg-cyan-500 text-slate-950 shadow-glow-cyan'
                  : 'text-slate-400 hover:text-white'
              }`}
            >
              Student Sign In
            </button>
            <button
              onClick={() => {
                setTab('register');
                setErrorMessage(null);
              }}
              className={`py-1.5 rounded-lg font-bold transition-all cursor-pointer ${
                tab === 'register'
                  ? 'bg-cyan-500 text-slate-950 shadow-glow-cyan'
                  : 'text-slate-400 hover:text-white'
              }`}
            >
              Create Account
            </button>
          </div>
        )}

        {/* Error / Success Messages */}
        {errorMessage && (
          <div className="mb-4 p-2.5 rounded-xl bg-rose-950/80 border border-rose-500/60 text-rose-300 text-xs font-mono flex items-center gap-2 animate-in fade-in">
            <AlertCircle className="w-4 h-4 text-rose-400 shrink-0" />
            <span>{errorMessage}</span>
          </div>
        )}

        {successMessage && (
          <div className="mb-4 p-2.5 rounded-xl bg-emerald-950/80 border border-emerald-500/60 text-emerald-300 text-xs font-mono flex items-center gap-2 animate-in fade-in">
            <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
            <span>{successMessage}</span>
          </div>
        )}

        {/* TAB 1: STUDENT LOGIN */}
        {tab === 'login' && (
          <form onSubmit={handleStudentLoginSubmit} autoComplete="off" className="space-y-3.5 text-xs font-mono">
            <div>
              <label className="block text-slate-300 mb-1 font-bold">Email ID or Username / Roll No:</label>
              <div className="relative">
                <Mail className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                <input
                  type="text"
                  required
                  autoComplete="off"
                  autoCorrect="off"
                  spellCheck={false}
                  placeholder="e.g. vasanth@psg.edu or PSG-AERO-042"
                  value={loginEmail}
                  onChange={(e) => setLoginEmail(e.target.value)}
                  className="w-full pl-9 pr-3 py-2 rounded-xl bg-slate-900/90 border border-cyan-500/30 text-white placeholder-slate-500 focus:outline-none focus:border-cyan-400"
                />
              </div>
            </div>

            <div>
              <label className="block text-slate-300 mb-1 font-bold">Account Password:</label>
              <div className="relative">
                <Lock className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                <input
                  type="password"
                  required
                  autoComplete="new-password"
                  autoCorrect="off"
                  spellCheck={false}
                  placeholder="Enter your password (min 6 chars)"
                  value={loginPassword}
                  onChange={(e) => setLoginPassword(e.target.value)}
                  className="w-full pl-9 pr-3 py-2 rounded-xl bg-slate-900/90 border border-cyan-500/30 text-white placeholder-slate-500 focus:outline-none focus:border-cyan-400"
                />
              </div>
            </div>

            <button
              type="submit"
              className="w-full py-3 rounded-xl bg-gradient-to-r from-cyan-400 to-blue-500 hover:from-cyan-300 hover:to-blue-400 text-slate-950 font-black tracking-wider shadow-glow-cyan transition-all flex items-center justify-center gap-2 cursor-pointer mt-2"
            >
              <span>SIGN IN TO LABORATORY</span>
              <ArrowRight className="w-4 h-4 text-slate-950" />
            </button>
          </form>
        )}

        {/* TAB 2: REGISTER (CREATE ACCOUNT - ONLY USERNAME, EMAIL, PASSWORD) */}
        {tab === 'register' && (
          <form onSubmit={handleRegisterSubmit} autoComplete="off" className="space-y-3.5 text-xs font-mono">
            <div>
              <label className="block text-slate-300 mb-1 font-bold">Username *:</label>
              <div className="relative">
                <User className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                <input
                  type="text"
                  required
                  autoComplete="off"
                  autoCorrect="off"
                  spellCheck={false}
                  placeholder="Enter chosen username (min 3 chars)"
                  value={regName}
                  onChange={(e) => setRegName(e.target.value)}
                  className="w-full pl-9 pr-3 py-2 rounded-xl bg-slate-900/90 border border-cyan-500/30 text-white placeholder-slate-500 focus:outline-none focus:border-cyan-400"
                />
              </div>
            </div>

            <div>
              <label className="block text-slate-300 mb-1 font-bold">Email ID *:</label>
              <div className="relative">
                <Mail className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                <input
                  type="email"
                  required
                  autoComplete="off"
                  autoCorrect="off"
                  spellCheck={false}
                  placeholder="e.g. name@example.com"
                  value={regEmail}
                  onChange={(e) => setRegEmail(e.target.value)}
                  className="w-full pl-9 pr-3 py-2 rounded-xl bg-slate-900/90 border border-cyan-500/30 text-white placeholder-slate-500 focus:outline-none focus:border-cyan-400"
                />
              </div>
            </div>

            <div>
              <label className="block text-slate-300 mb-1 font-bold">Password * (Min 6 Characters):</label>
              <div className="relative">
                <Lock className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                <input
                  type="password"
                  required
                  autoComplete="new-password"
                  autoCorrect="off"
                  spellCheck={false}
                  placeholder="Create a password (min 6 characters)"
                  value={regPassword}
                  onChange={(e) => setRegPassword(e.target.value)}
                  className="w-full pl-9 pr-3 py-2 rounded-xl bg-slate-900/90 border border-cyan-500/30 text-white placeholder-slate-500 focus:outline-none focus:border-cyan-400"
                />
              </div>
            </div>

            <button
              type="submit"
              className="w-full py-3 rounded-xl bg-gradient-to-r from-emerald-400 to-cyan-500 hover:from-emerald-300 hover:to-cyan-400 text-slate-950 font-black tracking-wider shadow-md transition-all flex items-center justify-center gap-2 cursor-pointer mt-2"
            >
              <span>CREATE ACCOUNT</span>
              <ArrowRight className="w-4 h-4 text-slate-950" />
            </button>
          </form>
        )}

        {/* TAB 3: ADMIN ACCESS (STRICTLY LOGIN ALONE: ONLY RITHIK & LAKSHMI NARASIMMAN) */}
        {tab === 'admin' && (
          <form onSubmit={handleAdminLoginSubmit} autoComplete="off" className="space-y-4 text-xs font-mono">
            {/* Dedicated Clearance Badge */}
            <div className="p-3 rounded-xl bg-amber-500/10 border border-amber-500/30 text-amber-200/90 text-[11px] leading-relaxed">
              <div className="font-bold text-amber-300 mb-1 flex items-center gap-1.5">
                <ShieldCheck className="w-3.5 h-3.5 text-amber-400" />
                <span>DIRECTOR CLEARANCE REQUIRED</span>
              </div>
              Only authorized administrators (<strong>RITHIK</strong> or <strong>LAKSHMI NARASIMMAN</strong>) are permitted to sign in. Admin accounts cannot be self-registered.
            </div>

            <div>
              <label className="block text-slate-300 mb-1 font-bold">
                Administrator Username (RITHIK or LAKSHMI NARASIMMAN):
              </label>
              <div className="relative">
                <User className="w-4 h-4 text-amber-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                <input
                  type="text"
                  required
                  autoComplete="off"
                  autoCorrect="off"
                  spellCheck={false}
                  placeholder="Enter RITHIK or LAKSHMI NARASIMMAN"
                  value={adminUser}
                  onChange={(e) => setAdminUser(e.target.value)}
                  className="w-full pl-9 pr-3 py-2 rounded-xl bg-slate-900/90 border border-amber-500/40 text-amber-300 font-bold placeholder-slate-500 focus:outline-none focus:border-amber-400"
                />
              </div>
            </div>

            <div>
              <label className="block text-slate-300 mb-1 font-bold">Admin Password:</label>
              <div className="relative">
                <KeyRound className="w-4 h-4 text-amber-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                <input
                  type="password"
                  required
                  autoComplete="new-password"
                  autoCorrect="off"
                  spellCheck={false}
                  placeholder="Enter administrator password"
                  value={adminPassword}
                  onChange={(e) => setAdminPassword(e.target.value)}
                  className="w-full pl-9 pr-3 py-2 rounded-xl bg-slate-900/90 border border-amber-500/40 text-white placeholder-slate-500 focus:outline-none focus:border-amber-400"
                />
              </div>
            </div>

            <button
              type="submit"
              className="w-full py-3 rounded-xl bg-gradient-to-r from-amber-500 to-amber-400 hover:from-amber-400 hover:to-amber-300 text-slate-950 font-black tracking-wider shadow-[0_0_20px_rgba(245,158,11,0.6)] transition-all flex items-center justify-center gap-2 cursor-pointer"
            >
              <ShieldCheck className="w-4 h-4 text-slate-950" />
              <span>SIGN IN TO ADMIN PORTAL</span>
            </button>
          </form>
        )}
      </div>
    </div>
  );
};
