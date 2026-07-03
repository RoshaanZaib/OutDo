import React, { useState } from 'react';
import { useAuth } from '../hooks/useAuth.js';
import { FolderKanban, AlertCircle } from 'lucide-react';

export default function Register({ onLoginNavigate }) {
  const { setCredentials } = useAuth();
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!name || !email || !password) {
      setError('Please fill in all register fields');
      return;
    }

    setLoading(true);
    setError('');

    try {
      const res = await fetch('/api/auth/register', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name, email, password })
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.message || 'Registration failed');
      }

      setCredentials(data, data.token);
    } catch (err) {
      setError(err.message || 'An error occurred during sign up');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div id="register-viewport" className="min-h-screen bg-nordic-dawn flex flex-col items-center justify-center p-4 select-none">
      <div className="w-full max-w-sm glass-nordic border rounded-2xl shadow-xl p-6 space-y-6">
        
        <div className="flex flex-col items-center text-center space-y-2">
          <div className="p-3 bg-[#3A5A4A]/10 text-[#3A5A4A] rounded-2xl block">
            <FolderKanban size={26} />
          </div>
          <h1 className="text-lg font-bold text-gray-900 tracking-tight">Create Account</h1>
          <p className="text-xs text-gray-400">Join OutDo and organize workspaces collaboratively</p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          
          {error && (
            <div className="flex items-start gap-2 p-3 bg-rose-50 border border-rose-100 rounded-xl text-xs text-rose-800">
              <AlertCircle size={15} className="shrink-0 mt-0.5" />
              <span>{error}</span>
            </div>
          )}

          <div className="space-y-1.5">
            <label className="text-[10px] font-bold text-gray-400 uppercase tracking-widest block">
              Full Name
            </label>
            <input
              id="input-register-name"
              type="text"
              placeholder="Alex Green"
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="w-full px-3 py-2 text-xs border border-gray-100 rounded-xl focus:outline-none focus:ring-1 focus:ring-[#3A5A4A] bg-gray-50 focus:bg-white"
              required
            />
          </div>

          <div className="space-y-1.5">
            <label className="text-[10px] font-bold text-gray-400 uppercase tracking-widest block">
              Email Address
            </label>
            <input
              id="input-register-email"
              type="email"
              placeholder="name@company.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full px-3 py-2 text-xs border border-gray-100 rounded-xl focus:outline-none focus:ring-1 focus:ring-[#3A5A4A] bg-gray-50 focus:bg-white"
              required
            />
          </div>

          <div className="space-y-1.5">
            <label className="text-[10px] font-bold text-gray-400 uppercase tracking-widest block">
              Password
            </label>
            <input
              id="input-register-password"
              type="password"
              placeholder="••••••••"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="w-full px-3 py-2 text-xs border border-gray-100 rounded-xl focus:outline-none focus:ring-1 focus:ring-[#3A5A4A] bg-gray-50 focus:bg-white"
              required
            />
          </div>

          <button
            id="btn-register-submit"
            type="submit"
            className="w-full py-2 bg-[#3A5A4A] hover:bg-opacity-90 font-semibold text-white rounded-xl text-xs transition-transform duration-100 active:scale-95 cursor-pointer flex justify-center items-center"
            disabled={loading}
          >
            {loading ? 'Creating Account...' : 'Get Started'}
          </button>
        </form>

        <div className="text-center text-[11px] text-gray-450 border-t border-gray-50 pt-4">
          <span>Already have an account? </span>
          <button 
            id="btn-navigate-login"
            onClick={onLoginNavigate}
            className="text-[#3A5A4A] hover:underline font-semibold"
          >
            Log In
          </button>
        </div>

      </div>
    </div>
  );
}
