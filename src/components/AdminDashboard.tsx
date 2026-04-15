import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { format } from 'date-fns';
import { Users, LogOut, Plus, RefreshCw } from 'lucide-react';

export default function AdminDashboard() {
  const [records, setRecords] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();
  
  // New worker form state
  const [name, setName] = useState('');
  const [workerId, setWorkerId] = useState('');
  const [password, setPassword] = useState('');
  const [role, setRole] = useState('Worker');
  const [message, setMessage] = useState({ type: '', text: '' });

  const user = JSON.parse(localStorage.getItem('user') || '{}');

  useEffect(() => {
    fetchRecords();
  }, []);

  const fetchRecords = async () => {
    setLoading(true);
    try {
      const res = await fetch('/api/attendance/today', {
        headers: {
          'Authorization': `Bearer ${localStorage.getItem('token')}`
        }
      });
      if (res.ok) {
        const data = await res.json();
        setRecords(data);
      }
    } catch (err) {
      console.error('Failed to fetch records', err);
    } finally {
      setLoading(false);
    }
  };

  const handleAddWorker = async (e: React.FormEvent) => {
    e.preventDefault();
    setMessage({ type: '', text: '' });
    
    try {
      const res = await fetch('/api/admin/add-worker', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${localStorage.getItem('token')}`
        },
        body: JSON.stringify({ name, workerId, password, role })
      });
      
      const data = await res.json();
      if (!res.ok) throw new Error(data.error);
      
      setMessage({ type: 'success', text: 'Worker added successfully!' });
      setName('');
      setWorkerId('');
      setPassword('');
      setRole('Worker');
    } catch (err: any) {
      setMessage({ type: 'error', text: err.message });
    }
  };

  const handleLogout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    navigate('/login');
  };

  return (
    <div className="h-screen w-screen flex flex-col overflow-hidden bg-bg text-ink font-sans">
      <header className="h-[60px] border-b border-line flex items-center justify-between px-6 bg-white shrink-0">
        <div className="font-mono font-bold text-[18px] tracking-[-0.5px]">ATTENDANCE_CORE v1.2</div>
        <div className="flex gap-6 text-[12px] font-medium items-center">
          <span>ROLE: ADMIN</span>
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
            <span className="text-[10px] font-bold uppercase text-[#666] tracking-[1px] mb-3 block">Register New Worker</span>
            
            {message.text && (
              <div className={`mb-3 p-2 rounded-[4px] text-[11px] ${message.type === 'success' ? 'bg-[#DCFCE7] text-[#166534]' : 'bg-[#FEE2E2] text-[#991B1B]'}`}>
                {message.text}
              </div>
            )}

            <form onSubmit={handleAddWorker}>
              <div className="mb-3">
                <label className="text-[9px] font-bold uppercase text-[#666] tracking-[1px] mb-1 block">Worker Name</label>
                <input
                  type="text"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="w-full p-2 border border-line rounded-[4px] text-[13px] bg-white"
                  placeholder="e.g. Sarah Jenkins"
                />
              </div>
              <div className="mb-3">
                <label className="text-[9px] font-bold uppercase text-[#666] tracking-[1px] mb-1 block">Worker ID (Unique)</label>
                <input
                  type="text"
                  required
                  value={workerId}
                  onChange={(e) => setWorkerId(e.target.value)}
                  className="w-full p-2 border border-line rounded-[4px] text-[13px] bg-white"
                  placeholder="W-8829"
                />
              </div>
              <div className="mb-3">
                <label className="text-[9px] font-bold uppercase text-[#666] tracking-[1px] mb-1 block">Password</label>
                <input
                  type="password"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="w-full p-2 border border-line rounded-[4px] text-[13px] bg-white"
                />
              </div>
              <div className="mb-3">
                <label className="text-[9px] font-bold uppercase text-[#666] tracking-[1px] mb-1 block">Role</label>
                <select
                  value={role}
                  onChange={(e) => setRole(e.target.value)}
                  className="w-full p-2 border border-line rounded-[4px] text-[13px] bg-white"
                >
                  <option value="Worker">Worker</option>
                  <option value="Admin">Admin</option>
                </select>
              </div>
              <button
                type="submit"
                className="w-full p-3 border-none font-semibold text-[13px] flex items-center justify-center gap-2 rounded-[4px] mb-2 bg-accent-blue text-white cursor-pointer"
              >
                ADD TO ROSTER
              </button>
            </form>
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
          <div className="grid grid-cols-4 border-b border-line shrink-0">
            <div className="p-4 border-r border-line">
              <div className="font-mono text-[24px] font-bold">{records.length}</div>
              <div className="text-[11px] opacity-60 uppercase">TOTAL STAFF</div>
            </div>
            <div className="p-4 border-r border-line">
              <div className="font-mono text-[24px] font-bold">{records.filter(r => r.status === 'Present').length}</div>
              <div className="text-[11px] opacity-60 uppercase">PRESENT TODAY</div>
            </div>
            <div className="p-4 border-r border-line">
              <div className="font-mono text-[24px] font-bold">{records.filter(r => r.status === 'Absent').length}</div>
              <div className="text-[11px] opacity-60 uppercase">ABSENT</div>
            </div>
            <div className="p-4">
              <div className="font-mono text-[24px] font-bold">
                {records.length > 0 ? Math.round((records.filter(r => r.status === 'Present').length / records.length) * 100) : 0}%
              </div>
              <div className="text-[11px] opacity-60 uppercase">ATTENDANCE RATE</div>
            </div>
          </div>

          <div className="flex-1 overflow-auto">
            <table className="w-full border-collapse text-[13px]">
              <thead>
                <tr>
                  <th className="text-left bg-[#F9FAFB] py-3 px-4 border-b border-line font-semibold text-[11px] uppercase text-[#666] sticky top-0">Worker Name</th>
                  <th className="text-left bg-[#F9FAFB] py-3 px-4 border-b border-line font-semibold text-[11px] uppercase text-[#666] sticky top-0">Worker ID</th>
                  <th className="text-left bg-[#F9FAFB] py-3 px-4 border-b border-line font-semibold text-[11px] uppercase text-[#666] sticky top-0">Time In</th>
                  <th className="text-left bg-[#F9FAFB] py-3 px-4 border-b border-line font-semibold text-[11px] uppercase text-[#666] sticky top-0">Time Out</th>
                  <th className="text-left bg-[#F9FAFB] py-3 px-4 border-b border-line font-semibold text-[11px] uppercase text-[#666] sticky top-0">Status</th>
                </tr>
              </thead>
              <tbody>
                {loading ? (
                  <tr>
                    <td colSpan={5} className="py-3 px-4 border-b border-line text-center text-[#666]">Loading records...</td>
                  </tr>
                ) : records.length === 0 ? (
                  <tr>
                    <td colSpan={5} className="py-3 px-4 border-b border-line text-center text-[#666]">No attendance records found for today.</td>
                  </tr>
                ) : (
                  records.map((record) => (
                    <tr key={record._id}>
                      <td className="py-3 px-4 border-b border-line font-sans">{record.workerId?.name || 'Unknown'}</td>
                      <td className="py-3 px-4 border-b border-line font-mono text-[12px]">{record.workerId?.workerId || 'N/A'}</td>
                      <td className="py-3 px-4 border-b border-line font-mono text-[12px]">{record.timeIn ? format(new Date(record.timeIn), 'HH:mm:ss') : '--:--:--'}</td>
                      <td className="py-3 px-4 border-b border-line font-mono text-[12px]">{record.timeOut ? format(new Date(record.timeOut), 'HH:mm:ss') : '--:--:--'}</td>
                      <td className="py-3 px-4 border-b border-line">
                        <span className={`py-1 px-2 rounded-full text-[10px] font-bold uppercase ${
                          record.status === 'Present' ? 'bg-[#DCFCE7] text-[#166534]' : 'bg-[#FEE2E2] text-[#991B1B]'
                        }`}>
                          {record.status}
                        </span>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </section>
      </main>
    </div>
  );
}
