import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { format } from 'date-fns';
import { Clock, LogOut } from 'lucide-react';

export default function WorkerDashboard() {
  const [currentTime, setCurrentTime] = useState(new Date());
  const [attendance, setAttendance] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const navigate = useNavigate();
  
  const user = JSON.parse(localStorage.getItem('user') || '{}');

  useEffect(() => {
    const timer = setInterval(() => setCurrentTime(new Date()), 1000);
    return () => clearInterval(timer);
  }, []);

  useEffect(() => {
    fetchTodayAttendance();
  }, []);

  const fetchTodayAttendance = async () => {
    try {
      const res = await fetch('/api/attendance/me', {
        headers: {
          'Authorization': `Bearer ${localStorage.getItem('token')}`
        }
      });
      if (res.ok) {
        const data = await res.json();
        setAttendance(data);
      }
    } catch (err) {
      console.error('Failed to fetch attendance', err);
    } finally {
      setLoading(false);
    }
  };

  const handlePunchIn = async () => {
    try {
      const res = await fetch('/api/attendance/punch-in', {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${localStorage.getItem('token')}`
        }
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error);
      setAttendance(data.attendance);
    } catch (err: any) {
      setError(err.message);
    }
  };

  const handlePunchOut = async () => {
    try {
      const res = await fetch('/api/attendance/punch-out', {
        method: 'PUT',
        headers: {
          'Authorization': `Bearer ${localStorage.getItem('token')}`
        }
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error);
      setAttendance(data.attendance);
    } catch (err: any) {
      setError(err.message);
    }
  };

  const handleLogout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    navigate('/login');
  };

  if (loading) return <div className="h-screen w-screen flex items-center justify-center bg-bg text-ink font-sans">Loading...</div>;

  return (
    <div className="h-screen w-screen flex flex-col overflow-hidden bg-bg text-ink font-sans">
      <header className="h-[60px] border-b border-line flex items-center justify-between px-6 bg-white shrink-0">
        <div className="font-mono font-bold text-[18px] tracking-[-0.5px]">ATTENDANCE_CORE v1.2</div>
        <div className="flex gap-6 text-[12px] font-medium items-center">
          <span>ROLE: WORKER</span>
          <span className="font-mono">SYSTEM_STATUS: ONLINE</span>
          <span>{format(new Date(), 'MMM dd, yyyy').toUpperCase()}</span>
          <button onClick={handleLogout} className="text-gray-500 hover:text-ink ml-2" title="Logout">
            <LogOut className="h-4 w-4" />
          </button>
        </div>
      </header>

      <main className="flex-1 grid grid-cols-1 md:grid-cols-[320px_1fr] overflow-hidden">
        <aside className="border-r border-line bg-[#F8F8F8] flex flex-col overflow-y-auto">
          <div className="p-5 border-b border-line">
            <span className="text-[10px] font-bold uppercase text-[#666] tracking-[1px] mb-3 block">Worker Console: {user.name}</span>
            <div className="font-mono text-[32px] font-bold mb-5 text-ink">
              {format(currentTime, 'HH:mm:ss')}
            </div>
            
            {error && (
              <div className="mb-3 text-[#991B1B] bg-[#FEE2E2] p-2 rounded-[4px] text-[11px]">
                {error}
              </div>
            )}

            <button
              onClick={handlePunchIn}
              disabled={!!attendance?.timeIn}
              className={`w-full p-3 font-semibold text-[13px] flex items-center justify-center gap-2 rounded-[4px] mb-2 border-none ${
                attendance?.timeIn 
                  ? 'bg-[#EEE] text-[#999] cursor-not-allowed' 
                  : 'bg-accent-green text-white cursor-pointer'
              }`}
            >
              {attendance?.timeIn ? `PUNCHED IN (${format(new Date(attendance.timeIn), 'HH:mm')})` : 'PUNCH IN'}
            </button>

            <button
              onClick={handlePunchOut}
              disabled={!attendance?.timeIn || !!attendance?.timeOut}
              className={`w-full p-3 font-semibold text-[13px] flex items-center justify-center gap-2 rounded-[4px] mb-2 border-none ${
                (!attendance?.timeIn || attendance?.timeOut)
                  ? 'bg-[#EEE] text-[#999] cursor-not-allowed' 
                  : 'bg-accent-red text-white cursor-pointer'
              }`}
            >
              {attendance?.timeOut ? `PUNCHED OUT (${format(new Date(attendance.timeOut), 'HH:mm')})` : 'PUNCH OUT'}
            </button>
          </div>

          <div className="p-5 flex-1 flex items-end">
            <div className="text-[10px] opacity-40 leading-[1.4] font-mono">
              WORKER_LOG_MONITOR<br/>
              SVR_CONN: MONGODB_ATLAS_PRIMARY<br/>
              ENCRYPTION: AES-256-GCM
            </div>
          </div>
        </aside>

        <section className="bg-white flex flex-col overflow-hidden">
          <div className="grid grid-cols-2 border-b border-line shrink-0">
            <div className="p-4 border-r border-line">
              <div className="font-mono text-[24px] font-bold">
                {attendance?.timeIn ? format(new Date(attendance.timeIn), 'HH:mm:ss') : '--:--:--'}
              </div>
              <div className="text-[11px] opacity-60 uppercase">TIME IN</div>
            </div>
            <div className="p-4">
              <div className="font-mono text-[24px] font-bold">
                {attendance?.timeOut ? format(new Date(attendance.timeOut), 'HH:mm:ss') : '--:--:--'}
              </div>
              <div className="text-[11px] opacity-60 uppercase">TIME OUT</div>
            </div>
          </div>

          <div className="flex-1 p-8 flex items-center justify-center text-[#666] font-mono text-[12px]">
            AWAITING_FURTHER_ACTION...
          </div>
        </section>
      </main>
    </div>
  );
}
