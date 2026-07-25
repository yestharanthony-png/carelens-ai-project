import React, { useState, useContext } from 'react';
import { AuthContext } from '../context/AuthContext';
import { useNavigate } from 'react-router-dom';
import { ShieldAlert, Activity, Lock } from 'lucide-react';

export default function Login() {
  const [username, setUsername] = useState('doctor@meditwin.com');
  const [password, setPassword] = useState('password123');
  const [error, setError] = useState(null);
  const [isLoading, setIsLoading] = useState(false);
  const { login } = useContext(AuthContext);
  const navigate = useNavigate();

  const handleLogin = async (e) => {
    e.preventDefault();
    setError(null);
    setIsLoading(true);
    try {
      const user = await login(username, password);
      if (user.role === 'doctor') {
        navigate('/doctor/dashboard');
      } else {
        navigate('/patient/dashboard');
      }
    } catch (err) {
      setError('Invalid credentials or server offline.');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#0b1329] flex items-center justify-center p-4 font-sans text-slate-100">
      <div className="glass-panel p-8 rounded-3xl border border-slate-800 max-w-md w-full space-y-6 relative overflow-hidden">
        
        <div className="text-center space-y-2">
          <div className="flex items-center justify-center gap-2 text-cyan-400 font-bold text-2xl">
            <Activity className="w-8 h-8" />
            <span>MEDITWIN AI</span>
          </div>
          <p className="text-slate-400 text-sm">Intelligent Healthcare Analysis & Guidance</p>
        </div>

        {error && (
          <div className="p-3 bg-rose-500/20 border border-rose-500/30 text-rose-300 text-xs rounded-xl flex items-center gap-2">
            <ShieldAlert className="w-4 h-4" />
            {error}
          </div>
        )}

        <form onSubmit={handleLogin} className="space-y-4">
          <div className="space-y-1">
            <label className="text-xs font-semibold text-slate-300">Email / Username</label>
            <input
              type="text"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              className="w-full bg-slate-950/50 border border-slate-700 rounded-xl px-4 py-2.5 text-sm text-white focus:outline-none focus:border-cyan-500 transition-colors"
              required
            />
          </div>
          <div className="space-y-1">
            <label className="text-xs font-semibold text-slate-300">Password</label>
            <div className="relative">
              <Lock className="w-4 h-4 absolute left-3 top-3 text-slate-500" />
              <input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full bg-slate-950/50 border border-slate-700 rounded-xl pl-10 pr-4 py-2.5 text-sm text-white focus:outline-none focus:border-cyan-500 transition-colors"
                required
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={isLoading}
            className="w-full bg-gradient-to-r from-cyan-500 to-emerald-500 hover:from-cyan-400 hover:to-emerald-400 text-slate-950 font-bold py-3 rounded-xl shadow-lg shadow-cyan-500/20 transition-all"
          >
            {isLoading ? 'Authenticating...' : 'Secure Login'}
          </button>
        </form>

        <div className="pt-4 border-t border-slate-800 text-xs text-slate-500 text-center space-y-2">
          <p>Demo Accounts:</p>
          <div className="flex justify-center gap-4">
            <button onClick={() => { setUsername('doctor@meditwin.com'); setPassword('password123'); }} className="text-cyan-400 hover:underline">Doctor</button>
            <button onClick={() => { setUsername('patient@meditwin.com'); setPassword('password123'); }} className="text-emerald-400 hover:underline">Patient</button>
          </div>
        </div>
      </div>
    </div>
  );
}
