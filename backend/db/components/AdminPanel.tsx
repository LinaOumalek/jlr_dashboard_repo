
import React, { useState, useRef, useEffect } from 'react';
import { Upload, CheckCircle, AlertCircle, FileText, Database, RefreshCw, X, Users, Plus, Trash2, Shield } from 'lucide-react';

// ─── Data Upload Config ───
const TABLES = [
  { id: 'programmes_timing', label: 'Programmes & Timing', description: 'Vehicle programmes, milestones, PM owners', file: 'programmes_timing.csv' },
  { id: 'feature_readiness', label: 'Feature Readiness', description: 'Domain assessments, milestone statuses', file: 'feature_readiness.csv' },
  { id: 'supplier_readiness', label: 'Supplier Readiness', description: 'PSW statuses, approvers, variance', file: 'supplier_readiness.csv' },
  { id: 'quality_wcpa', label: 'Quality WCPA', description: 'Concerns, scores, assignees', file: 'quality_wcpa.csv' },
  { id: 'waiting_list', label: 'Waiting List (Monthly)', description: 'Regional customer counts by month', file: 'waiting_list.csv' },
  { id: 'weekly_waiting_list', label: 'Weekly Waiting List', description: 'Weekly intake and cumulative totals', file: 'weekly_waiting_list.csv' },
  { id: 'weekly_data', label: 'Weekly Forecast', description: 'Actual vs forecast percentages', file: 'weekly_forecast.csv' },
  { id: 'build_phase_data', label: 'Build Phase', description: 'Build phase targets and actuals', file: 'build_phase.csv' },
  { id: 'targets_vs_actuals', label: 'Targets vs Actuals', description: 'Weekly performance targets', file: 'targets_vs_actuals.csv' },
];

const ROLES = ['EXECUTIVE', 'MANAGER', 'ENGINEER', 'ADMIN'];

interface UploadResult {
  table: string;
  success: boolean;
  message: string;
}

interface UserData {
  id: number;
  name: string;
  email: string;
  password: string;
  role: string;
  programmes: string[];
}

// ─── Data Upload Tab ───
function DataUploadTab() {
  const [selectedTable, setSelectedTable] = useState('');
  const [dragOver, setDragOver] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [results, setResults] = useState<UploadResult[]>([]);
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setDragOver(false);
    const file = e.dataTransfer.files[0];
    if (file && file.name.endsWith('.csv')) setSelectedFile(file);
  };

  const handleUpload = async () => {
    if (!selectedFile || !selectedTable) return;
    setUploading(true);
    try {
      const formData = new FormData();
      formData.append('file', selectedFile);
      formData.append('table', selectedTable);
      const res = await fetch('/api/admin/upload', { method: 'POST', body: formData });
      const data = await res.json();
      setResults(prev => [{
        table: selectedTable,
        success: res.ok && data.success,
        message: data.success ? `${data.rowsInserted} rows loaded into ${selectedTable}` : (data.error || 'Upload failed'),
      }, ...prev]);
      if (data.success) { setSelectedFile(null); setSelectedTable(''); if (fileInputRef.current) fileInputRef.current.value = ''; }
    } catch (err: any) {
      setResults(prev => [{ table: selectedTable, success: false, message: err.message || 'Connection error' }, ...prev]);
    }
    setUploading(false);
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-12">
      <div className="space-y-8">
        <div className="space-y-4">
          <div className="flex items-center space-x-3">
            <Database size={16} className="text-[#c5a368]" />
            <h3 className="text-[11px] font-bold uppercase tracking-[0.3em] text-[#c5a368]">Select Target Table</h3>
          </div>
          <div className="grid grid-cols-1 gap-2 max-h-[400px] overflow-y-auto">
            {TABLES.map(table => (
              <button key={table.id} onClick={() => setSelectedTable(table.id)}
                className={`w-full text-left p-4 border transition-all ${selectedTable === table.id ? 'border-[#c5a368] bg-[#c5a368]/10' : 'border-white/5 bg-[#111214] hover:border-white/20'}`}>
                <div className="flex items-center justify-between">
                  <div>
                    <span className="text-[10px] font-bold uppercase tracking-widest text-white">{table.label}</span>
                    <p className="text-[9px] text-white/30 mt-1">{table.description}</p>
                  </div>
                  <span className="text-[8px] text-white/20 font-mono">{table.file}</span>
                </div>
              </button>
            ))}
          </div>
        </div>

        <div className="space-y-4">
          <div className="flex items-center space-x-3">
            <FileText size={16} className="text-[#c5a368]" />
            <h3 className="text-[11px] font-bold uppercase tracking-[0.3em] text-[#c5a368]">Upload CSV File</h3>
          </div>
          <div onDragOver={(e) => { e.preventDefault(); setDragOver(true); }} onDragLeave={() => setDragOver(false)} onDrop={handleDrop}
            onClick={() => fileInputRef.current?.click()}
            className={`border-2 border-dashed p-12 text-center cursor-pointer transition-all ${dragOver ? 'border-[#c5a368] bg-[#c5a368]/5' : selectedFile ? 'border-green-500/30 bg-green-500/5' : 'border-white/10 hover:border-white/30'}`}>
            <input ref={fileInputRef} type="file" accept=".csv" onChange={(e) => { if (e.target.files?.[0]) setSelectedFile(e.target.files[0]); }} className="hidden" />
            {selectedFile ? (
              <div className="space-y-3">
                <CheckCircle size={32} className="mx-auto text-green-500" />
                <p className="text-[11px] text-white font-bold uppercase tracking-widest">{selectedFile.name}</p>
                <p className="text-[9px] text-white/30">{(selectedFile.size / 1024).toFixed(1)} KB — Click to change</p>
              </div>
            ) : (
              <div className="space-y-3">
                <Upload size={32} className="mx-auto text-white/20" />
                <p className="text-[11px] text-white/40 uppercase tracking-widest">Drag & drop CSV file here</p>
                <p className="text-[9px] text-white/20">or click to browse</p>
              </div>
            )}
          </div>
        </div>

        <button onClick={handleUpload} disabled={!selectedFile || !selectedTable || uploading}
          className={`w-full py-4 text-[10px] font-bold uppercase tracking-[0.4em] flex items-center justify-center space-x-3 transition-all ${!selectedFile || !selectedTable || uploading ? 'bg-white/5 text-white/20 cursor-not-allowed' : 'bg-[#c5a368] text-black hover:bg-[#d4b985] shadow-[0_15px_30px_-10px_rgba(197,163,104,0.4)]'}`}>
          {uploading ? <RefreshCw size={16} className="animate-spin" /> : <Upload size={16} />}
          <span>{uploading ? 'Uploading...' : 'Upload & Replace Data'}</span>
        </button>
      </div>

      <div className="space-y-4">
        <div className="flex items-center space-x-3">
          <RefreshCw size={16} className="text-[#c5a368]" />
          <h3 className="text-[11px] font-bold uppercase tracking-[0.3em] text-[#c5a368]">Upload History</h3>
        </div>
        <div className="bg-[#111214] border border-white/5 min-h-[400px]">
          {results.length === 0 ? (
            <div className="flex flex-col items-center justify-center p-16 text-center space-y-4">
              <Database size={40} className="text-white/5" />
              <p className="text-[10px] text-white/20 uppercase tracking-widest">No uploads yet this session</p>
            </div>
          ) : (
            <div className="divide-y divide-white/5">
              {results.map((r, i) => (
                <div key={i} className={`p-6 flex items-start space-x-4 ${r.success ? 'bg-green-500/5' : 'bg-red-500/5'}`}>
                  {r.success ? <CheckCircle size={18} className="text-green-500 mt-0.5 flex-shrink-0" /> : <AlertCircle size={18} className="text-red-500 mt-0.5 flex-shrink-0" />}
                  <div>
                    <p className="text-[10px] font-bold uppercase tracking-widest text-white">{r.table}</p>
                    <p className="text-[9px] text-white/40 mt-1">{r.message}</p>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

// ─── User Management Tab ───
function UserManagementTab() {
  const [users, setUsers] = useState<UserData[]>([]);
  const [allProgrammes, setAllProgrammes] = useState<string[]>([]);
  const [loading, setLoading] = useState(true);
  const [showAddForm, setShowAddForm] = useState(false);
  const [editingProgrammes, setEditingProgrammes] = useState<string | null>(null);
  const [message, setMessage] = useState<{ text: string; type: 'success' | 'error' } | null>(null);

  // New user form
  const [newName, setNewName] = useState('');
  const [newEmail, setNewEmail] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [newRole, setNewRole] = useState('MANAGER');
  const [newProgrammes, setNewProgrammes] = useState<string[]>([]);

  const fetchUsers = async () => {
    try {
      const res = await fetch('/api/admin/users');
      const data = await res.json();
      if (data.users) setUsers(data.users);
      if (data.allProgrammes) setAllProgrammes(data.allProgrammes);
    } catch {}
    setLoading(false);
  };

  useEffect(() => { fetchUsers(); }, []);

  const showMsg = (text: string, type: 'success' | 'error') => {
    setMessage({ text, type });
    setTimeout(() => setMessage(null), 4000);
  };

  const handleAddUser = async () => {
    if (!newName || !newEmail || !newPassword || !newRole) { showMsg('All fields required', 'error'); return; }
    try {
      const res = await fetch('/api/admin/users', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name: newName, email: newEmail, password: newPassword, role: newRole, programmes: newProgrammes }),
      });
      const data = await res.json();
      if (res.ok) {
        showMsg(data.message, 'success');
        setShowAddForm(false);
        setNewName(''); setNewEmail(''); setNewPassword(''); setNewRole('MANAGER'); setNewProgrammes([]);
        fetchUsers();
      } else {
        showMsg(data.error, 'error');
      }
    } catch (err: any) { showMsg(err.message, 'error'); }
  };

  const handleDelete = async (email: string, name: string) => {
    if (!confirm(`Delete user "${name}" (${email})?`)) return;
    try {
      const res = await fetch('/api/admin/users', {
        method: 'DELETE',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email }),
      });
      const data = await res.json();
      if (res.ok) { showMsg(data.message, 'success'); fetchUsers(); }
      else showMsg(data.error, 'error');
    } catch (err: any) { showMsg(err.message, 'error'); }
  };

  const handleUpdateProgrammes = async (email: string, programmes: string[]) => {
    try {
      const res = await fetch('/api/admin/users', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, programmes }),
      });
      const data = await res.json();
      if (res.ok) { showMsg(data.message, 'success'); setEditingProgrammes(null); fetchUsers(); }
      else showMsg(data.error, 'error');
    } catch (err: any) { showMsg(err.message, 'error'); }
  };

  const toggleProgramme = (prog: string, current: string[], setter: (p: string[]) => void) => {
    setter(current.includes(prog) ? current.filter(p => p !== prog) : [...current, prog]);
  };

  if (loading) return <div className="text-center py-20 text-white/30 text-[10px] uppercase tracking-widest animate-pulse">Loading users...</div>;

  const roleColor = (role: string) => {
    if (role === 'ADMIN') return 'text-red-400 bg-red-500/10 border-red-500/20';
    if (role === 'EXECUTIVE') return 'text-[#c5a368] bg-[#c5a368]/10 border-[#c5a368]/20';
    if (role === 'MANAGER') return 'text-blue-400 bg-blue-500/10 border-blue-500/20';
    return 'text-green-400 bg-green-500/10 border-green-500/20';
  };

  return (
    <div className="space-y-8">
      {/* Status message */}
      {message && (
        <div className={`p-4 border ${message.type === 'success' ? 'bg-green-500/10 border-green-500/20' : 'bg-red-500/10 border-red-500/20'}`}>
          <p className={`text-[10px] uppercase tracking-widest ${message.type === 'success' ? 'text-green-400' : 'text-red-400'}`}>{message.text}</p>
        </div>
      )}

      {/* Add User Button */}
      <div className="flex items-center justify-between">
        <div className="flex items-center space-x-3">
          <Users size={16} className="text-[#c5a368]" />
          <h3 className="text-[11px] font-bold uppercase tracking-[0.3em] text-[#c5a368]">{users.length} Registered Users</h3>
        </div>
        <button onClick={() => setShowAddForm(!showAddForm)}
          className="flex items-center space-x-2 px-4 py-2 bg-[#c5a368] text-black text-[9px] font-bold uppercase tracking-widest hover:bg-[#d4b985] transition-all">
          <Plus size={14} />
          <span>Add User</span>
        </button>
      </div>

      {/* Add User Form */}
      {showAddForm && (
        <div className="bg-[#111214] border border-[#c5a368]/30 p-8 space-y-6">
          <h4 className="text-[10px] font-bold uppercase tracking-[0.3em] text-[#c5a368]">New User</h4>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-2">
              <label className="text-[9px] uppercase tracking-widest text-white/40">Full Name</label>
              <input value={newName} onChange={e => setNewName(e.target.value)} placeholder="John Smith"
                className="w-full bg-black/30 border border-white/10 px-4 py-3 text-sm text-white focus:outline-none focus:border-[#c5a368]" />
            </div>
            <div className="space-y-2">
              <label className="text-[9px] uppercase tracking-widest text-white/40">Email</label>
              <input value={newEmail} onChange={e => setNewEmail(e.target.value)} placeholder="john.smith@jlr.com"
                className="w-full bg-black/30 border border-white/10 px-4 py-3 text-sm text-white focus:outline-none focus:border-[#c5a368]" />
            </div>
            <div className="space-y-2">
              <label className="text-[9px] uppercase tracking-widest text-white/40">Password</label>
              <input value={newPassword} onChange={e => setNewPassword(e.target.value)} placeholder="Password"
                className="w-full bg-black/30 border border-white/10 px-4 py-3 text-sm text-white focus:outline-none focus:border-[#c5a368]" />
            </div>
            <div className="space-y-2">
              <label className="text-[9px] uppercase tracking-widest text-white/40">Role</label>
              <select value={newRole} onChange={e => setNewRole(e.target.value)}
                className="w-full bg-black/30 border border-white/10 px-4 py-3 text-sm text-white focus:outline-none focus:border-[#c5a368]">
                {ROLES.map(r => <option key={r} value={r}>{r}</option>)}
              </select>
            </div>
          </div>

          {newRole === 'MANAGER' && (
            <div className="space-y-3">
              <label className="text-[9px] uppercase tracking-widest text-white/40">Assign Programmes</label>
              <div className="flex flex-wrap gap-2">
                {allProgrammes.map(prog => (
                  <button key={prog} onClick={() => toggleProgramme(prog, newProgrammes, setNewProgrammes)}
                    className={`px-3 py-1.5 text-[9px] uppercase tracking-widest border transition-all ${newProgrammes.includes(prog) ? 'border-[#c5a368] bg-[#c5a368]/20 text-[#c5a368]' : 'border-white/10 text-white/30 hover:border-white/30'}`}>
                    {prog.replace('PRG_', '')}
                  </button>
                ))}
              </div>
            </div>
          )}

          <div className="flex space-x-4">
            <button onClick={handleAddUser} className="px-6 py-3 bg-[#c5a368] text-black text-[9px] font-bold uppercase tracking-widest hover:bg-[#d4b985]">Create User</button>
            <button onClick={() => setShowAddForm(false)} className="px-6 py-3 border border-white/10 text-white/40 text-[9px] uppercase tracking-widest hover:text-white">Cancel</button>
          </div>
        </div>
      )}

      {/* Users Table */}
      <div className="bg-[#111214] border border-white/5 overflow-hidden">
        <table className="w-full text-left">
          <thead>
            <tr className="border-b border-white/5 bg-white/[0.01]">
              <th className="px-6 py-4 text-[9px] uppercase tracking-[0.2em] text-white/40 font-bold">Name</th>
              <th className="px-6 py-4 text-[9px] uppercase tracking-[0.2em] text-white/40 font-bold">Email</th>
              <th className="px-6 py-4 text-[9px] uppercase tracking-[0.2em] text-white/40 font-bold">Password</th>
              <th className="px-6 py-4 text-[9px] uppercase tracking-[0.2em] text-white/40 font-bold">Role</th>
              <th className="px-6 py-4 text-[9px] uppercase tracking-[0.2em] text-white/40 font-bold">Programmes</th>
              <th className="px-6 py-4"></th>
            </tr>
          </thead>
          <tbody className="divide-y divide-white/5">
            {users.map(user => (
              <tr key={user.id} className="hover:bg-white/[0.02] transition-colors">
                <td className="px-6 py-4 text-[11px] text-white font-medium">{user.name}</td>
                <td className="px-6 py-4 text-[10px] text-white/60 font-mono">{user.email}</td>
                <td className="px-6 py-4 text-[10px] text-white/30 font-mono">{user.password}</td>
                <td className="px-6 py-4">
                  <span className={`px-2 py-1 text-[8px] font-bold uppercase tracking-widest border ${roleColor(user.role)}`}>{user.role}</span>
                </td>
                <td className="px-6 py-4">
                  {user.role === 'MANAGER' ? (
                    editingProgrammes === user.email ? (
                      <div className="space-y-2">
                        <div className="flex flex-wrap gap-1">
                          {allProgrammes.map(prog => {
                            const userProgs = users.find(u => u.email === user.email)?.programmes || [];
                            return (
                              <button key={prog}
                                onClick={() => {
                                  const current = users.find(u => u.email === user.email)?.programmes || [];
                                  const updated = current.includes(prog) ? current.filter(p => p !== prog) : [...current, prog];
                                  setUsers(users.map(u => u.email === user.email ? { ...u, programmes: updated } : u));
                                }}
                                className={`px-2 py-0.5 text-[8px] uppercase border transition-all ${userProgs.includes(prog) ? 'border-[#c5a368] bg-[#c5a368]/20 text-[#c5a368]' : 'border-white/10 text-white/20'}`}>
                                {prog.replace('PRG_', '')}
                              </button>
                            );
                          })}
                        </div>
                        <div className="flex space-x-2">
                          <button onClick={() => handleUpdateProgrammes(user.email, user.programmes)}
                            className="text-[8px] text-green-400 uppercase tracking-widest hover:text-green-300">Save</button>
                          <button onClick={() => { setEditingProgrammes(null); fetchUsers(); }}
                            className="text-[8px] text-white/30 uppercase tracking-widest hover:text-white">Cancel</button>
                        </div>
                      </div>
                    ) : (
                      <button onClick={() => setEditingProgrammes(user.email)}
                        className="text-[9px] text-white/40 hover:text-[#c5a368] transition-colors">
                        {user.programmes.length > 0 ? user.programmes.map(p => p.replace('PRG_', '')).join(', ') : 'No programmes — click to assign'}
                      </button>
                    )
                  ) : (
                    <span className="text-[9px] text-white/20">—</span>
                  )}
                </td>
                <td className="px-6 py-4 text-right">
                  <button onClick={() => handleDelete(user.email, user.name)}
                    className="p-1.5 text-white/10 hover:text-red-400 transition-colors" title="Delete user">
                    <Trash2 size={14} />
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

// ─── Main Admin Panel ───
export default function AdminPanel({ userEmail, onLogout }: { userEmail: string; onLogout: () => void }) {
  const [activeTab, setActiveTab] = useState<'data' | 'users'>('data');

  return (
    <div className="min-h-screen bg-[#0a0b0d] text-white">
      {/* Header */}
      <header className="fixed top-0 left-0 right-0 z-[9999] bg-[#0a0a0a] border-b border-white/5 h-20 px-6 md:px-12 flex items-center justify-between">
        <div className="flex items-center space-x-8">
          <span className="text-xl font-light tracking-[0.3em] text-white">J L R</span>
          <div className="h-6 w-[1px] bg-white/10"></div>
          <h1 className="text-xs font-light tracking-[0.3em] uppercase text-white">Data Administration Console</h1>
        </div>
        <div className="flex items-center space-x-6">
          <div className="flex items-center space-x-4 bg-white/5 px-4 py-2 border border-white/10">
            <div className="flex flex-col items-end">
              <span className="text-[9px] text-red-400 uppercase tracking-[0.2em] font-bold">ADMIN</span>
              <span className="text-[11px] text-white/80">{userEmail}</span>
            </div>
            <div className="w-8 h-8 bg-red-500 flex items-center justify-center text-white font-bold text-xs rounded-sm">
              <Shield size={14} />
            </div>
          </div>
          <button onClick={onLogout} className="p-2 text-white/40 hover:text-red-400 transition-colors" title="Logout">
            <X size={18} />
          </button>
        </div>
      </header>

      {/* Content */}
      <div className="pt-32 px-6 md:px-12 max-w-[1400px] mx-auto space-y-8 pb-20">
        {/* Title */}
        <div className="border-b border-white/5 pb-8">
          <h2 className="text-4xl font-extralight tracking-tight text-white/95">System Administration</h2>
          <p className="text-[10px] text-white/30 uppercase tracking-[0.3em] mt-3">Manage dashboard data and user access</p>
        </div>

        {/* Tabs */}
        <div className="flex space-x-1 bg-white/5 border border-white/10 p-1 w-fit">
          <button onClick={() => setActiveTab('data')}
            className={`px-6 py-3 text-[9px] font-bold uppercase tracking-widest transition-all flex items-center space-x-2 ${activeTab === 'data' ? 'bg-[#c5a368] text-black' : 'text-white/40 hover:text-white'}`}>
            <Database size={14} />
            <span>Data Upload</span>
          </button>
          <button onClick={() => setActiveTab('users')}
            className={`px-6 py-3 text-[9px] font-bold uppercase tracking-widest transition-all flex items-center space-x-2 ${activeTab === 'users' ? 'bg-[#c5a368] text-black' : 'text-white/40 hover:text-white'}`}>
            <Users size={14} />
            <span>User Management</span>
          </button>
        </div>

        {/* Tab Content */}
        {activeTab === 'data' ? <DataUploadTab /> : <UserManagementTab />}
      </div>
    </div>
  );
}
