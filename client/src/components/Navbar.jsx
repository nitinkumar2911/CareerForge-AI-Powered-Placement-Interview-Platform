import React, { useState, useEffect } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import api from '../api/axios';
import SignOutModal from './SignOutModal';
import {
  Sparkles,
  Briefcase,
  FileText,
  Bot,
  User,
  LogOut,
  LayoutDashboard,
  Shield,
  Menu,
  X,
  ChevronDown,
  Bell,
  Clock,
  Award
} from 'lucide-react';

const Navbar = () => {
  const { user, isAuthenticated, logout, removeAccount, demoLogin, isStudent, isRecruiter, isAdmin } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [demoDropdownOpen, setDemoDropdownOpen] = useState(false);
  const [notifDropdownOpen, setNotifDropdownOpen] = useState(false);
  const [signOutModalOpen, setSignOutModalOpen] = useState(false);
  const [unreadCount, setUnreadCount] = useState(0);
  const [recentNotifs, setRecentNotifs] = useState([]);

  useEffect(() => {
    if (isAuthenticated) {
      const fetchNotifs = async () => {
        try {
          const res = await api.get('/notifications?limit=4');
          setUnreadCount(res.data.unreadCount || 0);
          setRecentNotifs(res.data.notifications || []);
        } catch (err) {
          // Silent fallback
        }
      };
      fetchNotifs();
      const interval = setInterval(fetchNotifs, 30000); // Poll every 30s
      return () => clearInterval(interval);
    }
  }, [isAuthenticated, location.pathname]);

  const handleOpenSignOutModal = () => {
    setDemoDropdownOpen(false);
    setNotifDropdownOpen(false);
    setSignOutModalOpen(true);
  };

  const handleConfirmSignOut = async () => {
    logout();
    setSignOutModalOpen(false);
    navigate('/login', {
      state: { notice: 'You have signed out. Your saved account remains available below for quick sign-in.' }
    });
  };

  const handleConfirmRemoveAccount = async () => {
    await removeAccount();
    setSignOutModalOpen(false);
    navigate('/login', {
      state: { notice: 'Your account and locally stored credentials have been permanently removed.' }
    });
  };

  const handleQuickDemo = async (role) => {
    setDemoDropdownOpen(false);
    if (role === 'admin') {
      try {
        await demoLogin('admin');
        navigate('/admin/dashboard');
      } catch (err) {
        console.error('Admin login failed:', err);
      }
    } else if (role === 'student') {
      if (isAuthenticated && isStudent) {
        navigate('/student/dashboard');
      } else {
        navigate('/login?role=student');
      }
    } else if (role === 'recruiter') {
      if (isAuthenticated && isRecruiter) {
        navigate('/recruiter/dashboard');
      } else {
        navigate('/login?role=recruiter');
      }
    }
  };

  const isActive = (path) => location.pathname === path;

  return (
    <nav className="sticky top-0 z-50 w-full max-w-full bg-slate-900/90 backdrop-blur-md border-b border-slate-800">
      <div className="flex items-center justify-between w-full max-w-full h-16 px-4 gap-2">
          
          {/* Logo */}
          <Link to="/" className="flex items-center gap-2 group shrink-0 whitespace-nowrap">
            <div className="w-9 h-9 rounded-xl bg-gradient-to-tr from-brand-600 via-brand-500 to-indigo-500 flex items-center justify-center shadow-lg shadow-brand-500/20 group-hover:scale-105 transition-transform">
              <Sparkles className="w-4 h-4 text-white" />
            </div>
            <div className="flex flex-col">
              <span className="font-extrabold text-lg leading-tight tracking-tight bg-clip-text text-transparent bg-gradient-to-r from-white via-slate-100 to-brand-300">
                Career<span className="text-brand-400">Forge</span>
              </span>
              <span className="text-[9px] text-slate-400 uppercase tracking-widest font-semibold leading-none">
                AI Placement Hub
              </span>
            </div>
          </Link>

          {/* Navigation Links */}
          <div className="hidden lg:flex items-center gap-1.5 xl:gap-2">
            <Link
              to="/jobs"
              className={`flex items-center gap-1.5 px-1.5 py-1 rounded-lg text-xs xl:text-sm font-medium whitespace-nowrap transition-colors ${
                isActive('/jobs') ? 'bg-slate-800 text-brand-400' : 'text-slate-300 hover:text-white hover:bg-slate-800/60'
              }`}
            >
              <Briefcase className="w-3.5 h-3.5 xl:w-4 xl:h-4 shrink-0" />
              Jobs
            </Link>

            {isStudent && (
              <>
                <span className="h-3.5 w-[1px] bg-white/10 shrink-0" aria-hidden="true" />
                <Link
                  to="/student/resume"
                  className={`flex items-center gap-1.5 px-1.5 py-1 rounded-lg text-xs xl:text-sm font-medium whitespace-nowrap transition-colors ${
                    isActive('/student/resume') ? 'bg-slate-800 text-brand-400' : 'text-slate-300 hover:text-white hover:bg-slate-800/60'
                  }`}
                >
                  <FileText className="w-3.5 h-3.5 xl:w-4 xl:h-4 shrink-0" />
                  ATS Resume Builder
                </Link>
                <span className="h-3.5 w-[1px] bg-white/10 shrink-0" aria-hidden="true" />
                <Link
                  to="/interview/setup"
                  className={`flex items-center gap-1.5 px-1.5 py-1 rounded-lg text-xs xl:text-sm font-medium whitespace-nowrap transition-colors ${
                    isActive('/interview/setup') ? 'bg-slate-800 text-brand-400' : 'text-slate-300 hover:text-white hover:bg-slate-800/60'
                  }`}
                >
                  <Bot className="w-3.5 h-3.5 xl:w-4 xl:h-4 text-brand-400 animate-pulse shrink-0" />
                  AI Interview Room
                </Link>
                <span className="h-3.5 w-[1px] bg-white/10 shrink-0" aria-hidden="true" />
                <Link
                  to="/student/applications"
                  className={`flex items-center gap-1.5 px-1.5 py-1 rounded-lg text-xs xl:text-sm font-medium whitespace-nowrap transition-colors ${
                    isActive('/student/applications') ? 'bg-slate-800 text-brand-400' : 'text-slate-300 hover:text-white hover:bg-slate-800/60'
                  }`}
                >
                  <LayoutDashboard className="w-3.5 h-3.5 xl:w-4 xl:h-4 shrink-0" />
                  Applications
                </Link>
                <span className="h-3.5 w-[1px] bg-white/10 shrink-0" aria-hidden="true" />
                <Link
                  to="/student/interviews"
                  className={`flex items-center gap-1.5 px-1.5 py-1 rounded-lg text-xs xl:text-sm font-medium whitespace-nowrap transition-colors ${
                    isActive('/student/interviews') ? 'bg-slate-800 text-brand-400' : 'text-slate-300 hover:text-white hover:bg-slate-800/60'
                  }`}
                >
                  <Award className="w-3.5 h-3.5 xl:w-4 xl:h-4 text-purple-400 shrink-0" />
                  Mock History
                </Link>
                <span className="h-3.5 w-[1px] bg-white/10 shrink-0" aria-hidden="true" />
                <Link
                  to="/student/profile"
                  className={`flex items-center gap-1.5 px-1.5 py-1 rounded-lg text-xs xl:text-sm font-medium whitespace-nowrap transition-colors ${
                    isActive('/student/profile') ? 'bg-slate-800 text-brand-400' : 'text-slate-300 hover:text-white hover:bg-slate-800/60'
                  }`}
                >
                  <User className="w-3.5 h-3.5 xl:w-4 xl:h-4 shrink-0" />
                  Profile
                </Link>
              </>
            )}

            {isRecruiter && (
              <>
                <span className="h-3.5 w-[1px] bg-white/10 shrink-0" aria-hidden="true" />
                <Link
                  to="/recruiter/dashboard"
                  className={`flex items-center gap-1.5 px-1.5 py-1 rounded-lg text-xs xl:text-sm font-medium whitespace-nowrap transition-colors ${
                    isActive('/recruiter/dashboard') ? 'bg-slate-800 text-brand-400' : 'text-slate-300 hover:text-white hover:bg-slate-800/60'
                  }`}
                >
                  <LayoutDashboard className="w-3.5 h-3.5 xl:w-4 xl:h-4 shrink-0" />
                  Recruiter Hub
                </Link>
                <span className="h-3.5 w-[1px] bg-white/10 shrink-0" aria-hidden="true" />
                <Link
                  to="/recruiter/post-job"
                  className={`flex items-center gap-1.5 px-1.5 py-1 rounded-lg text-xs xl:text-sm font-medium whitespace-nowrap transition-colors ${
                    isActive('/recruiter/post-job') ? 'bg-slate-800 text-brand-400' : 'text-slate-300 hover:text-white hover:bg-slate-800/60'
                  }`}
                >
                  <Briefcase className="w-3.5 h-3.5 xl:w-4 xl:h-4 shrink-0" />
                  Post a Job
                </Link>
              </>
            )}

            {isAdmin && (
              <>
                <span className="h-3.5 w-[1px] bg-white/10 shrink-0" aria-hidden="true" />
                <Link
                  to="/admin/dashboard"
                  className={`flex items-center gap-1.5 px-1.5 py-1 rounded-lg text-xs xl:text-sm font-medium whitespace-nowrap transition-colors ${
                    isActive('/admin/dashboard') ? 'bg-slate-800 text-purple-400' : 'text-slate-300 hover:text-white hover:bg-slate-800/60'
                  }`}
                >
                  <Shield className="w-3.5 h-3.5 xl:w-4 xl:h-4 text-purple-400 shrink-0" />
                  Admin Console
                </Link>
              </>
            )}
          </div>

          {/* Right Action / Auth & Demo Switcher */}
          <div className="hidden lg:flex items-center gap-2 shrink-0">
            
            {/* Professional Portal Switcher */}
            <div className="relative">
              <button
                onClick={() => setDemoDropdownOpen(!demoDropdownOpen)}
                className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-xs font-semibold whitespace-nowrap bg-slate-800/90 text-slate-200 hover:text-white hover:bg-slate-700/80 border border-slate-700 transition-all shadow-sm"
                title="Switch between platform role workspaces"
              >
                <span className="w-2 h-2 rounded-full bg-brand-400 animate-pulse flex-shrink-0" />
                Switch Portal
                <ChevronDown className="w-3.5 h-3.5 text-slate-400 flex-shrink-0" />
              </button>

              {demoDropdownOpen && (
                <div className="absolute right-0 mt-2 w-52 rounded-xl bg-slate-900 border border-slate-700 shadow-2xl p-1.5 z-50 animate-in fade-in zoom-in-95">
                  <div className="px-3 py-1.5 text-[10px] font-semibold text-slate-400 border-b border-slate-800 uppercase tracking-wider">
                    Select Workspace:
                  </div>
                  <button
                    onClick={() => handleQuickDemo('student')}
                    className="w-full text-left px-3 py-2 rounded-lg text-xs font-medium text-slate-200 hover:bg-slate-800 flex items-center justify-between"
                  >
                    <span>👨‍🎓 Student Portal</span>
                    <span className="text-[10px] text-brand-400 font-semibold">Candidate</span>
                  </button>
                  <button
                    onClick={() => handleQuickDemo('recruiter')}
                    className="w-full text-left px-3 py-2 rounded-lg text-xs font-medium text-slate-200 hover:bg-slate-800 flex items-center justify-between"
                  >
                    <span>💼 Recruiter Portal</span>
                    <span className="text-[10px] text-emerald-400 font-semibold">Hiring</span>
                  </button>
                  <button
                    onClick={() => handleQuickDemo('admin')}
                    className="w-full text-left px-3 py-2 rounded-lg text-xs font-medium text-slate-200 hover:bg-slate-800 flex items-center justify-between"
                  >
                    <span>🛡️ Platform Admin</span>
                    <span className="text-[10px] text-purple-400 font-semibold">System</span>
                  </button>
                </div>
              )}
            </div>

            {isAuthenticated ? (
              <div className="flex items-center gap-2 shrink-0">
                {/* Notifications Bell Dropdown */}
                <div className="relative">
                  <button
                    onClick={() => setNotifDropdownOpen(!notifDropdownOpen)}
                    className="relative p-1.5 rounded-xl bg-slate-800/80 hover:bg-slate-700/80 border border-slate-700 text-slate-300 hover:text-white transition-all shadow-sm"
                    title="Notifications"
                  >
                    <Bell className="w-4 h-4" />
                    {unreadCount > 0 && (
                      <span className="absolute -top-1 -right-1 w-4 h-4 rounded-full bg-brand-500 text-[10px] font-bold text-white flex items-center justify-center animate-pulse shadow-md shadow-brand-500/50">
                        {unreadCount > 9 ? '9+' : unreadCount}
                      </span>
                    )}
                  </button>

                  {notifDropdownOpen && (
                    <div className="absolute right-0 mt-2 w-80 rounded-2xl bg-slate-900 border border-slate-800 shadow-2xl p-3 z-50 animate-in fade-in zoom-in-95 space-y-2">
                      <div className="flex items-center justify-between pb-2 border-b border-slate-800 px-1">
                        <span className="text-xs font-bold text-white flex items-center gap-1.5">
                          <Bell className="w-3.5 h-3.5 text-brand-400" />
                          Notifications
                        </span>
                        {unreadCount > 0 && (
                          <span className="text-[10px] bg-brand-500/10 text-brand-400 px-2 py-0.5 rounded-full font-bold">
                            {unreadCount} unread
                          </span>
                        )}
                      </div>

                      {recentNotifs.length === 0 ? (
                        <p className="text-xs text-slate-400 text-center py-4">No notifications yet</p>
                      ) : (
                        <div className="space-y-1.5 max-h-60 overflow-y-auto">
                          {recentNotifs.map(n => (
                            <Link
                              key={n._id}
                              to={n.link || '/student/notifications'}
                              onClick={() => setNotifDropdownOpen(false)}
                              className={`block p-2 rounded-xl text-xs transition-colors ${
                                n.isRead ? 'bg-slate-800/40 text-slate-400 hover:bg-slate-800' : 'bg-brand-500/10 text-slate-200 hover:bg-brand-500/20'
                              }`}
                            >
                              <div className="font-semibold text-white truncate">{n.title}</div>
                              <div className="text-[11px] text-slate-400 line-clamp-1">{n.message}</div>
                            </Link>
                          ))}
                        </div>
                      )}

                      <div className="pt-2 border-t border-slate-800">
                        <Link
                          to="/student/notifications"
                          onClick={() => setNotifDropdownOpen(false)}
                          className="block text-center text-xs font-bold text-brand-400 hover:text-brand-300 py-1"
                        >
                          View All Notifications →
                        </Link>
                      </div>
                    </div>
                  )}
                </div>

                <Link
                  to={isStudent ? '/student/dashboard' : isRecruiter ? '/recruiter/dashboard' : '/admin/dashboard'}
                  className="flex items-center gap-1.5 text-sm text-slate-200 hover:text-white shrink-0"
                >
                  <div className="w-7 h-7 rounded-full bg-brand-600 flex items-center justify-center font-bold text-xs text-white uppercase overflow-hidden border border-brand-400/50 shrink-0">
                    {user?.avatar ? (
                      <img src={user.avatar} alt={user.name} className="w-full h-full object-cover" />
                    ) : (
                      user?.name?.charAt(0) || 'U'
                    )}
                  </div>
                  <div className="flex flex-col text-left whitespace-nowrap">
                    <span className="font-semibold text-xs leading-none">{user?.name}</span>
                    <span className="text-[10px] text-slate-400 capitalize">{user?.role}</span>
                  </div>
                </Link>

                <div className="ml-1 pl-2 border-l border-white/10 flex items-center shrink-0">
                  <button
                    onClick={handleOpenSignOutModal}
                    className="p-1.5 rounded-lg text-slate-400 hover:text-red-400 hover:bg-slate-800 transition-colors"
                    title="Sign Out"
                    aria-label="Sign Out"
                  >
                    <LogOut className="w-4 h-4" />
                  </button>
                </div>
              </div>
            ) : (
              <div className="flex items-center gap-2 shrink-0">
                <Link
                  to="/login"
                  className="px-3.5 py-1.5 rounded-lg text-sm font-medium whitespace-nowrap text-slate-300 hover:text-white hover:bg-slate-800 transition-colors"
                >
                  Sign In
                </Link>
                <Link
                  to="/register"
                  className="px-3.5 py-1.5 rounded-lg text-sm font-medium whitespace-nowrap bg-brand-600 hover:bg-brand-500 text-white shadow-md shadow-brand-600/30 transition-all"
                >
                  Get Started
                </Link>
              </div>
            )}
          </div>

          {/* Mobile menu button */}
          <div className="flex lg:hidden items-center gap-2">
            <button
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="p-2 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800"
            >
              {mobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
            </button>
          </div>
      </div>

      {/* Mobile menu */}
      {mobileMenuOpen && (
        <div className="lg:hidden bg-slate-900 border-b border-slate-800 px-4 pt-2 pb-4 space-y-2">
          <Link
            to="/jobs"
            onClick={() => setMobileMenuOpen(false)}
            className="block px-3 py-2 rounded-lg text-base font-medium text-slate-300 hover:bg-slate-800"
          >
            Job Board
          </Link>
          {isStudent && (
            <>
              <Link
                to="/student/dashboard"
                onClick={() => setMobileMenuOpen(false)}
                className="block px-3 py-2 rounded-lg text-base font-medium text-slate-300 hover:bg-slate-800"
              >
                Dashboard
              </Link>
              <Link
                to="/student/resume"
                onClick={() => setMobileMenuOpen(false)}
                className="block px-3 py-2 rounded-lg text-base font-medium text-slate-300 hover:bg-slate-800"
              >
                ATS Resume Builder
              </Link>
              <Link
                to="/interview/setup"
                onClick={() => setMobileMenuOpen(false)}
                className="block px-3 py-2 rounded-lg text-base font-medium text-brand-400 hover:bg-slate-800"
              >
                AI Interview Room
              </Link>
              <Link
                to="/student/interviews"
                onClick={() => setMobileMenuOpen(false)}
                className="block px-3 py-2 rounded-lg text-base font-medium text-purple-400 hover:bg-slate-800"
              >
                Mock Interview History
              </Link>
              <Link
                to="/student/profile"
                onClick={() => setMobileMenuOpen(false)}
                className="block px-3 py-2 rounded-lg text-base font-medium text-slate-300 hover:bg-slate-800"
              >
                My Profile & Settings
              </Link>
              <Link
                to="/student/notifications"
                onClick={() => setMobileMenuOpen(false)}
                className="flex items-center justify-between px-3 py-2 rounded-lg text-base font-medium text-slate-300 hover:bg-slate-800"
              >
                <span>Notifications</span>
                {unreadCount > 0 && (
                  <span className="px-2 py-0.5 rounded-full text-xs font-bold bg-brand-500 text-white">
                    {unreadCount}
                  </span>
                )}
              </Link>
            </>
          )}
          {isRecruiter && (
            <Link
              to="/recruiter/dashboard"
              onClick={() => setMobileMenuOpen(false)}
              className="block px-3 py-2 rounded-lg text-base font-medium text-slate-300 hover:bg-slate-800"
            >
              Recruiter Hub
            </Link>
          )}
          {isAdmin && (
            <Link
              to="/admin/dashboard"
              onClick={() => setMobileMenuOpen(false)}
              className="block px-3 py-2 rounded-lg text-base font-medium text-purple-400 hover:bg-slate-800"
            >
              Admin Console
            </Link>
          )}

          <div className="pt-2 border-t border-slate-800 space-y-2">
            <div className="text-xs text-slate-400 font-semibold px-3 uppercase tracking-wider text-[10px]">Switch Workspace:</div>
            <div className="grid grid-cols-3 gap-2 px-3">
              <button
                onClick={() => { handleQuickDemo('student'); setMobileMenuOpen(false); }}
                className="px-2 py-1.5 rounded bg-slate-800 text-xs text-brand-400 border border-brand-500/30 font-semibold"
              >
                Student
              </button>
              <button
                onClick={() => { handleQuickDemo('recruiter'); setMobileMenuOpen(false); }}
                className="px-2 py-1.5 rounded bg-slate-800 text-xs text-emerald-400 border border-emerald-500/30 font-semibold"
              >
                Recruiter
              </button>
              <button
                onClick={() => { handleQuickDemo('admin'); setMobileMenuOpen(false); }}
                className="px-2 py-1.5 rounded bg-slate-800 text-xs text-purple-400 border border-purple-500/30 font-semibold"
              >
                Admin
              </button>
            </div>
            {isAuthenticated ? (
              <button
                onClick={() => { setMobileMenuOpen(false); handleOpenSignOutModal(); }}
                className="w-full mt-2 px-3 py-2 rounded-lg text-sm text-red-400 hover:bg-slate-800 text-left"
              >
                Sign Out ({user?.name})
              </button>
            ) : (
              <div className="flex gap-2 pt-2">
                <Link
                  to="/login"
                  onClick={() => setMobileMenuOpen(false)}
                  className="flex-1 text-center py-2 rounded-lg bg-slate-800 text-slate-200 text-sm"
                >
                  Sign In
                </Link>
                <Link
                  to="/register"
                  onClick={() => setMobileMenuOpen(false)}
                  className="flex-1 text-center py-2 rounded-lg bg-brand-600 text-white text-sm"
                >
                  Register
                </Link>
              </div>
            )}
          </div>
        </div>
      )}

      <SignOutModal
        isOpen={signOutModalOpen}
        onClose={() => setSignOutModalOpen(false)}
        user={user}
        onSignOut={handleConfirmSignOut}
        onRemoveAccount={handleConfirmRemoveAccount}
      />
    </nav>
  );
};

export default Navbar;
