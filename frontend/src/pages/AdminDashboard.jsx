import { useEffect, useState } from 'react';
import axios from 'axios';
import { useAuth } from '../context/AuthContext';
import { Shield, UserPlus, CheckCircle, Clock, Users, UserX, AlertTriangle, PlayCircle, PauseCircle } from 'lucide-react';
import ChangePasswordModal from '../components/ChangePasswordModal';

export default function AdminDashboard() {
    const { user, API_URL } = useAuth();
    const [pending, setPending] = useState([]);
    const [showPasswordModal, setShowPasswordModal] = useState(false);
    const [allUsers, setAllUsers] = useState([]);
    const [auditLogs, setAuditLogs] = useState([]);
    const [chatLogs, setChatLogs] = useState([]);
    const [activeTab, setActiveTab] = useState('pending'); // 'pending' | 'users' | 'logs'
    const [logType, setLogType] = useState('audit'); // 'audit' | 'chat'

    // Create Authority Form State
    const [authEmail, setAuthEmail] = useState('');
    const [authPass, setAuthPass] = useState('');

    useEffect(() => {
        if (activeTab === 'pending') fetchPending();
        if (activeTab === 'users') fetchUsers();
        if (activeTab === 'logs') fetchLogs();
    }, [activeTab, logType]);

    const fetchPending = async () => {
        try {
            const res = await axios.get(`${API_URL}/auth/pending-approvals`, {
                headers: { Authorization: `Bearer ${user.token}` }
            });
            setPending(res.data);
        } catch (err) { console.error(err); }
    };

    const fetchUsers = async () => {
        try {
            const res = await axios.get(`${API_URL}/admin/users`, {
                headers: { Authorization: `Bearer ${user.token}` }
            });
            setAllUsers(res.data);
        } catch (err) { console.error(err); }
    };

    const fetchLogs = async () => {
        try {
            const endpoint = logType === 'audit' ? 'logs/audit' : 'logs/chat';
            const res = await axios.get(`${API_URL}/admin/${endpoint}`, {
                headers: { Authorization: `Bearer ${user.token}` }
            });
            if (logType === 'audit') setAuditLogs(res.data);
            else setChatLogs(res.data);
        } catch (err) { console.error(err); }
    };

    const handleApprove = async (id) => {
        try {
            await axios.post(`${API_URL}/auth/approve/${id}`, {}, {
                headers: { Authorization: `Bearer ${user.token}` }
            });
            fetchPending();
        } catch (err) { alert("Approval failed"); }
    };

    const handleStatusUpdate = async (id, isActive) => {
        try {
            await axios.put(`${API_URL}/admin/users/${id}/status`,
                { is_active: isActive },
                { headers: { Authorization: `Bearer ${user.token}` } }
            );
            fetchUsers();
        } catch (err) { alert("Status Update failed"); }
    };

    const handleDelete = async (id) => {
        if (!window.confirm("Are you sure you want to DELETE this user? They will not be able to login.")) return;
        try {
            await axios.delete(`${API_URL}/admin/users/${id}`, {
                headers: { Authorization: `Bearer ${user.token}` }
            });
            fetchUsers();
        } catch (err) { alert("Delete failed"); }
    };

    const handleCreateAuthority = async (e) => {
        e.preventDefault();
        try {
            await axios.post(`${API_URL}/auth/create-authority`, null, {
                params: { email: authEmail, password: authPass },
                headers: { Authorization: `Bearer ${user.token}` }
            });
            alert("Authority Created Successfully");
            setAuthEmail('');
            setAuthPass('');
        } catch (err) { alert(err.response?.data?.detail || "Failed"); }
    };

    return (
        <div className="min-h-screen bg-slate-950 text-slate-200 p-8">
            <header className="max-w-6xl mx-auto mb-12 flex flex-col md:flex-row items-center gap-6 border-b border-slate-800 pb-6">
                <div className="flex items-center gap-4">
                    <div className="bg-purple-600 p-3 rounded-lg text-white">
                        <Shield size={32} />
                    </div>
                    <div>
                        <h1 className="text-3xl font-bold text-white">System Administrator</h1>
                        <p className="text-slate-400">User Management & Security</p>
                    </div>
                </div>

                <div className="ml-auto flex gap-2 bg-slate-900 p-1 rounded-lg">
                    <button
                        onClick={() => setShowPasswordModal(true)}
                        className="px-4 py-2 rounded-md text-slate-400 hover:text-white transition-colors text-sm"
                    >
                        Reset Password
                    </button>
                    <button
                        onClick={() => setActiveTab('pending')}
                        className={`px-4 py-2 rounded-md flex items-center gap-2 ${activeTab === 'pending' ? 'bg-slate-800 text-white' : 'text-slate-400 hover:text-white'}`}
                    >
                        <Clock size={16} /> Pending
                    </button>
                    <button
                        onClick={() => setActiveTab('users')}
                        className={`px-4 py-2 rounded-md flex items-center gap-2 ${activeTab === 'users' ? 'bg-slate-800 text-white' : 'text-slate-400 hover:text-white'}`}
                    >
                        <Users size={16} /> All Users
                    </button>
                    <button
                        onClick={() => setActiveTab('logs')}
                        className={`px-4 py-2 rounded-md flex items-center gap-2 ${activeTab === 'logs' ? 'bg-slate-800 text-white' : 'text-slate-400 hover:text-white'}`}
                    >
                        <Shield size={16} /> Logs
                    </button>
                </div>
            </header>

            <main className="max-w-6xl mx-auto grid grid-cols-1 gap-8">

                {/* Onboard Section */}
                <div className="bg-slate-900 border border-slate-800 p-6 rounded-xl">
                    <h2 className="text-xl font-semibold text-white mb-6 flex items-center gap-2">
                        <UserPlus size={20} className="text-purple-400" /> Onboard Authority
                    </h2>
                    <form onSubmit={handleCreateAuthority} className="flex flex-col md:flex-row gap-4">
                        <input
                            type="email"
                            placeholder="Authority Email"
                            required
                            value={authEmail}
                            onChange={e => setAuthEmail(e.target.value)}
                            className="flex-1 bg-slate-950 border border-slate-700 rounded p-3"
                        />
                        <input
                            type="password"
                            placeholder="Set Password"
                            required
                            value={authPass}
                            onChange={e => setAuthPass(e.target.value)}
                            className="flex-1 bg-slate-950 border border-slate-700 rounded p-3"
                        />
                        <button className="bg-purple-600 hover:bg-purple-500 text-white px-6 py-2 rounded font-medium whitespace-nowrap">
                            Create Authority
                        </button>
                    </form>
                </div>

                {activeTab === 'pending' && (
                    <div className="bg-slate-900 border border-slate-800 p-6 rounded-xl">
                        <h2 className="text-xl font-semibold text-white mb-6 flex items-center gap-2">
                            <Clock size={20} className="text-amber-400" /> Pending Registrations
                        </h2>
                        {pending.length === 0 ? (
                            <p className="text-slate-500 text-center py-8">No pending approvals.</p>
                        ) : (
                            <div className="space-y-4">
                                {pending.map(u => (
                                    <div key={u.id} className="bg-slate-950 p-4 rounded border border-slate-700 flex justify-between items-center">
                                        <div>
                                            <div className="font-semibold text-white">{u.institution_id || "N/A"}</div>
                                            <div className="text-xs text-slate-400">{u.email}</div>
                                        </div>
                                        <button
                                            onClick={() => handleApprove(u.id)}
                                            className="bg-emerald-600/20 text-emerald-400 hover:bg-emerald-600/30 px-3 py-1.5 rounded text-sm flex items-center gap-1 transition-colors"
                                        >
                                            <CheckCircle size={14} /> Approve
                                        </button>
                                    </div>
                                ))}
                            </div>
                        )}
                    </div>
                )}

                {activeTab === 'users' && (
                    <div className="bg-slate-900 border border-slate-800 p-6 rounded-xl overflow-x-auto">
                        <h2 className="text-xl font-semibold text-white mb-6 flex items-center gap-2">
                            <Users size={20} className="text-blue-400" /> User Directory
                        </h2>
                        <table className="w-full text-left border-collapse">
                            <thead>
                                <tr className="text-slate-400 border-b border-slate-800">
                                    <th className="p-3">ID</th>
                                    <th className="p-3">Email</th>
                                    <th className="p-3">Role</th>
                                    <th className="p-3">Status</th>
                                    <th className="p-3">Actions</th>
                                </tr>
                            </thead>
                            <tbody>
                                {allUsers.map(u => (
                                    <tr key={u.id} className="border-b border-slate-800 text-slate-300 hover:bg-slate-950/50">
                                        <td className="p-3 text-slate-500">#{u.id}</td>
                                        <td className="p-3">
                                            <div>{u.email}</div>
                                            <div className="text-xs text-slate-500">{u.institution_id}</div>
                                        </td>
                                        <td className="p-3">
                                            <span className={`px-2 py-0.5 rounded text-xs font-medium 
                                                ${u.role === 'ADMIN' ? 'bg-purple-900 text-purple-200' :
                                                    u.role === 'AUTHORITY' ? 'bg-blue-900 text-blue-200' : 'bg-slate-800 text-slate-300'}`}>
                                                {u.role}
                                            </span>
                                        </td>
                                        <td className="p-3">
                                            {u.is_active ? (
                                                <span className="text-emerald-400 flex items-center gap-1 text-xs"><CheckCircle size={12} /> Active</span>
                                            ) : (
                                                <span className="text-amber-500 flex items-center gap-1 text-xs"><AlertTriangle size={12} /> Disabled</span>
                                            )}
                                        </td>
                                        <td className="p-3 flex items-center gap-2">
                                            {u.role !== 'ADMIN' && (
                                                <>
                                                    {u.is_active ? (
                                                        <button
                                                            onClick={() => handleStatusUpdate(u.id, false)}
                                                            className="text-amber-400 hover:text-amber-300 p-1" title="Disable Account"
                                                        >
                                                            <PauseCircle size={18} />
                                                        </button>
                                                    ) : (
                                                        <button
                                                            onClick={() => handleStatusUpdate(u.id, true)}
                                                            className="text-emerald-400 hover:text-emerald-300 p-1" title="Enable Account"
                                                        >
                                                            <PlayCircle size={18} />
                                                        </button>
                                                    )}

                                                    <button
                                                        onClick={() => handleDelete(u.id)}
                                                        className="text-red-400 hover:text-red-300 p-1" title="Delete Account"
                                                    >
                                                        <UserX size={18} />
                                                    </button>
                                                </>
                                            )}
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                )}

                {activeTab === 'logs' && (
                    <div className="bg-slate-900 border border-slate-800 p-6 rounded-xl overflow-x-auto">
                        <div className="flex items-center justify-between mb-6">
                            <h2 className="text-xl font-semibold text-white flex items-center gap-2">
                                <Shield size={20} className="text-cyan-400" /> System Activity Logs
                            </h2>
                            <div className="flex gap-2 bg-slate-950 p-1 rounded">
                                <button
                                    onClick={() => setLogType('audit')}
                                    className={`px-3 py-1 text-sm rounded ${logType === 'audit' ? 'bg-slate-800 text-white' : 'text-slate-400'}`}
                                >Audit Trail</button>
                                <button
                                    onClick={() => setLogType('chat')}
                                    className={`px-3 py-1 text-sm rounded ${logType === 'chat' ? 'bg-slate-800 text-white' : 'text-slate-400'}`}
                                >Chat History</button>
                            </div>
                        </div>

                        {logType === 'audit' ? (
                            <table className="w-full text-left border-collapse text-sm">
                                <thead>
                                    <tr className="text-slate-400 border-b border-slate-800">
                                        <th className="p-3">Time</th>
                                        <th className="p-3">User</th>
                                        <th className="p-3">Action</th>
                                        <th className="p-3">Target</th>
                                        <th className="p-3">Details</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {auditLogs.map(log => (
                                        <tr key={log.id} className="border-b border-slate-800 text-slate-300">
                                            <td className="p-3 text-slate-500">{new Date(log.timestamp).toLocaleString()}</td>
                                            <td className="p-3">{log.user_email}</td>
                                            <td className="p-3"><span className="text-amber-400">{log.action}</span></td>
                                            <td className="p-3">{log.target}</td>
                                            <td className="p-3 text-slate-400 max-w-xs truncate" title={log.details}>{log.details}</td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        ) : (
                            <table className="w-full text-left border-collapse text-sm">
                                <thead>
                                    <tr className="text-slate-400 border-b border-slate-800">
                                        <th className="p-3">Time</th>
                                        <th className="p-3">User (Inst)</th>
                                        <th className="p-3">Query</th>
                                        <th className="p-3">Response</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {chatLogs.map(chat => (
                                        <tr key={chat.id} className="border-b border-slate-800 text-slate-300">
                                            <td className="p-3 text-slate-500 w-32">{new Date(chat.timestamp).toLocaleString()}</td>
                                            <td className="p-3 w-4">{chat.user_id} <br /><span className="text-xs text-slate-500">{chat.institution_id}</span></td>
                                            <td className="p-3 font-medium text-white w-1/4">{chat.query}</td>
                                            <td className="p-3 text-slate-400">{chat.response.substring(0, 100)}...</td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        )}
                    </div>
                )}
            </main>
        </div>
    );
}
