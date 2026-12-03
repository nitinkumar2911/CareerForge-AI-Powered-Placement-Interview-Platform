import React, { useState, useEffect } from 'react';
import { createPortal } from 'react-dom';
import { LogOut, Trash2, AlertTriangle, AlertCircle, X, ShieldAlert, ArrowLeft } from 'lucide-react';

/**
 * Confirmation modal shown when clicking Sign Out, offering:
 * 1. Sign Out (ends session, preserves saved account/profile for quick re-login)
 * 2. Remove Account (irreversible permanent account & local storage removal)
 */
const SignOutModal = ({ isOpen, onClose, user, onSignOut, onRemoveAccount }) => {
  const [mode, setMode] = useState('choose'); // 'choose' | 'confirm-remove'
  const [loadingAction, setLoadingAction] = useState(null); // null | 'signout' | 'remove'
  const [error, setError] = useState('');

  useEffect(() => {
    if (isOpen) {
      setMode('choose');
      setLoadingAction(null);
      setError('');
    }
  }, [isOpen]);

  useEffect(() => {
    if (!isOpen) return;
    const handleKeyDown = (e) => {
      if (e.key === 'Escape' && !loadingAction) {
        onClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, loadingAction, onClose]);

  if (!isOpen) return null;

  const handleBackdropClick = (e) => {
    if (e.target === e.currentTarget && !loadingAction) {
      onClose();
    }
  };

  const handleSignOutClick = async () => {
    setError('');
    setLoadingAction('signout');
    try {
      await onSignOut();
    } catch (err) {
      setError(err?.response?.data?.message || err?.message || 'Failed to sign out. Please try again.');
      setLoadingAction(null);
    }
  };

  const handleConfirmRemoveClick = async () => {
    setError('');
    setLoadingAction('remove');
    try {
      await onRemoveAccount();
    } catch (err) {
      setError(
        err?.response?.data?.message ||
          err?.message ||
          'Unable to remove account right now. Please try again.'
      );
      setLoadingAction(null);
    }
  };

  return createPortal(
    <div
      onClick={handleBackdropClick}
      className="fixed inset-0 z-50 flex items-center justify-center p-4 overflow-y-auto bg-black/60 backdrop-blur-md animate-in fade-in"
      role="dialog"
      aria-modal="true"
      aria-labelledby="signout-modal-title"
    >
      <div className="w-full max-w-md my-auto max-h-[90vh] overflow-y-auto rounded-3xl bg-slate-900 border border-slate-800 shadow-2xl relative animate-in zoom-in-95">
        {/* Close button */}
        <button
          type="button"
          onClick={onClose}
          disabled={!!loadingAction}
          aria-label="Close sign out dialog"
          className="absolute top-4 right-4 p-1.5 rounded-xl text-slate-400 hover:text-white hover:bg-slate-800 transition-colors disabled:opacity-40"
        >
          <X className="w-4 h-4" />
        </button>

        {/* Header */}
        <div className="p-6 pb-4 border-b border-slate-800">
          <div className="flex items-center gap-3 pr-8">
            <div className="w-11 h-11 rounded-2xl bg-brand-600/20 border border-brand-500/30 flex items-center justify-center font-bold text-sm text-brand-300 uppercase overflow-hidden flex-shrink-0">
              {user?.avatar ? (
                <img src={user.avatar} alt={user.name || 'User'} className="w-full h-full object-cover" />
              ) : (
                user?.name?.charAt(0) || 'U'
              )}
            </div>
            <div className="min-w-0">
              <h2 id="signout-modal-title" className="text-base font-bold text-white truncate">
                {mode === 'choose' ? 'Account Session Options' : 'Confirm Account Removal'}
              </h2>
              <p className="text-xs text-slate-400 truncate">
                {user?.name} • {user?.email}
              </p>
            </div>
          </div>
        </div>

        {/* Body */}
        <div className="p-6 space-y-4">
          {error && (
            <div className="p-3 rounded-xl bg-red-500/10 border border-red-500/30 text-red-400 text-xs flex items-start gap-2">
              <AlertCircle className="w-4 h-4 flex-shrink-0 mt-0.5" />
              <span>{error}</span>
            </div>
          )}

          {mode === 'choose' ? (
            <div className="space-y-3">
              {/* Option 1: Sign Out */}
              <button
                type="button"
                onClick={handleSignOutClick}
                disabled={!!loadingAction}
                className="w-full p-4 rounded-2xl bg-slate-800/70 hover:bg-slate-800 border border-slate-700 hover:border-brand-500/60 text-left transition-all flex items-start gap-3.5 group disabled:opacity-50"
              >
                <div className="w-10 h-10 rounded-xl bg-brand-500/10 border border-brand-500/20 flex items-center justify-center text-brand-400 flex-shrink-0 group-hover:scale-105 transition-transform">
                  {loadingAction === 'signout' ? (
                    <div className="w-4 h-4 border-2 border-brand-400 border-t-transparent rounded-full animate-spin" />
                  ) : (
                    <LogOut className="w-5 h-5" />
                  )}
                </div>
                <div className="space-y-1">
                  <div className="text-sm font-bold text-white group-hover:text-brand-300 transition-colors">
                    {loadingAction === 'signout' ? 'Signing Out...' : 'Sign Out'}
                  </div>
                  <p className="text-xs text-slate-400 leading-relaxed">
                    End your active session and keep your saved profile details on this device for quick sign-in later.
                  </p>
                </div>
              </button>

              {/* Option 2: Remove Account */}
              <button
                type="button"
                onClick={() => {
                  setError('');
                  setMode('confirm-remove');
                }}
                disabled={!!loadingAction}
                className="w-full p-4 rounded-2xl bg-red-500/5 hover:bg-red-500/10 border border-red-500/20 hover:border-red-500/50 text-left transition-all flex items-start gap-3.5 group disabled:opacity-50"
              >
                <div className="w-10 h-10 rounded-xl bg-red-500/10 border border-red-500/20 flex items-center justify-center text-red-400 flex-shrink-0 group-hover:scale-105 transition-transform">
                  <Trash2 className="w-5 h-5" />
                </div>
                <div className="space-y-1">
                  <div className="text-sm font-bold text-red-400 group-hover:text-red-300 transition-colors">
                    Remove Account
                  </div>
                  <p className="text-xs text-slate-400 leading-relaxed">
                    Permanently delete your account, credentials, session tokens, and all locally cached profile data.
                  </p>
                </div>
              </button>
            </div>
          ) : (
            <div className="space-y-4">
              <div className="p-4 rounded-2xl bg-red-500/10 border border-red-500/30 space-y-2">
                <div className="flex items-center gap-2 text-red-400 text-xs font-bold uppercase tracking-wider">
                  <ShieldAlert className="w-4 h-4 flex-shrink-0" />
                  Permanent Action — Cannot Be Undone
                </div>
                <p className="text-xs text-slate-300 leading-relaxed">
                  You are about to permanently remove <strong className="text-white">{user?.email}</strong>. This will delete your account from CareerForge along with your resumes, applications, interview history, session tokens, and locally stored profile data.
                </p>
              </div>

              <div className="flex items-center gap-2 text-[11px] text-amber-400/90 px-1">
                <AlertTriangle className="w-3.5 h-3.5 flex-shrink-0" />
                <span>You will need to register a new account if you wish to return later.</span>
              </div>
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="px-6 py-4 bg-slate-950/60 border-t border-slate-800 flex items-center justify-end gap-3">
          {mode === 'confirm-remove' ? (
            <>
              <button
                type="button"
                onClick={() => {
                  setError('');
                  setMode('choose');
                }}
                disabled={!!loadingAction}
                className="px-4 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-semibold transition-colors inline-flex items-center gap-1.5 disabled:opacity-50"
              >
                <ArrowLeft className="w-3.5 h-3.5" />
                Back
              </button>
              <button
                type="button"
                onClick={handleConfirmRemoveClick}
                disabled={!!loadingAction}
                className="px-4 py-2 rounded-xl bg-red-600 hover:bg-red-500 text-white text-xs font-bold shadow-lg shadow-red-600/20 transition-all inline-flex items-center gap-1.5 disabled:opacity-50"
              >
                {loadingAction === 'remove' ? (
                  <>
                    <div className="w-3.5 h-3.5 border-2 border-white border-t-transparent rounded-full animate-spin" />
                    Removing Account...
                  </>
                ) : (
                  <>
                    <Trash2 className="w-3.5 h-3.5" />
                    Yes, Remove Account
                  </>
                )}
              </button>
            </>
          ) : (
            <button
              type="button"
              onClick={onClose}
              disabled={!!loadingAction}
              className="px-4 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-semibold transition-colors disabled:opacity-50"
            >
              Cancel
            </button>
          )}
        </div>
      </div>
    </div>,
    document.body
  );
};

export default SignOutModal;
