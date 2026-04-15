import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { UserPlus } from 'lucide-react';

export default function Register() {
  const [name, setName] = useState('');
  const [workerId, setWorkerId] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const navigate = useNavigate();

  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    
    try {
      const res = await fetch('/api/auth/register', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name, workerId, password })
      });
      
      const data = await res.json();
      
      if (!res.ok) {
        throw new Error(data.error || 'Registration failed');
      }
      
      localStorage.setItem('token', data.token);
      localStorage.setItem('user', JSON.stringify(data.user));
      
      navigate('/dashboard');
    } catch (err: any) {
      setError(err.message);
    }
  };

  return (
    <div className="h-screen w-screen flex flex-col overflow-hidden bg-bg text-ink font-sans items-center justify-center">
      <div className="w-full max-w-[320px] bg-white border border-line rounded-[4px] overflow-hidden shadow-sm">
        <div className="p-5 border-b border-line bg-[#F8F8F8]">
          <div className="font-mono font-bold text-[18px] tracking-[-0.5px] text-center">ATTENDANCE_CORE</div>
          <div className="text-[10px] font-bold uppercase text-[#666] tracking-[1px] text-center mt-1">New Worker Registration</div>
        </div>
        
        <div className="p-5">
          <form onSubmit={handleRegister}>
            {error && (
              <div className="mb-4 text-[#991B1B] bg-[#FEE2E2] p-2 rounded-[4px] text-[11px]">
                {error}
              </div>
            )}
            
            <div className="mb-3">
              <label className="text-[9px] font-bold uppercase text-[#666] tracking-[1px] mb-1 block">Full Name</label>
              <input
                type="text"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="w-full p-2 border border-line rounded-[4px] text-[13px] bg-white"
                placeholder="e.g. John Doe"
              />
            </div>

            <div className="mb-3">
              <label className="text-[9px] font-bold uppercase text-[#666] tracking-[1px] mb-1 block">Worker ID</label>
              <input
                type="text"
                required
                value={workerId}
                onChange={(e) => setWorkerId(e.target.value)}
                className="w-full p-2 border border-line rounded-[4px] text-[13px] bg-white"
                placeholder="Choose an ID"
              />
            </div>

            <div className="mb-4">
              <label className="text-[9px] font-bold uppercase text-[#666] tracking-[1px] mb-1 block">Password</label>
              <input
                type="password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full p-2 border border-line rounded-[4px] text-[13px] bg-white"
                placeholder="••••••••"
              />
            </div>

            <button
              type="submit"
              className="w-full p-3 border-none font-semibold text-[13px] flex items-center justify-center gap-2 rounded-[4px] bg-ink text-white cursor-pointer hover:bg-black mb-3"
            >
              <UserPlus className="h-4 w-4" />
              CREATE ACCOUNT
            </button>
            
            <div className="text-center">
              <Link to="/login" className="text-[11px] text-[#666] hover:text-ink underline">
                Already have an account? Login
              </Link>
            </div>
          </form>
        </div>
      </div>
      <div className="mt-4 text-[10px] opacity-40 leading-[1.4] font-mono text-center">
        SECURE_LOGIN_GATEWAY<br/>
        ENCRYPTION: AES-256-GCM
      </div>
    </div>
  );
}
