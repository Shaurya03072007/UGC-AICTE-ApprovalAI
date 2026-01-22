import { useEffect, useState } from 'react';
import axios from 'axios';
import { useAuth } from '../context/AuthContext';
import { Shield, UserPlus, CheckCircle, Clock } from 'lucide-react';

export default function AdminDashboard() {
    const { user, API_URL } = useAuth();
    const [pending, setPending] = useState([]);

    // Create Authority Form State
    const [authEmail, setAuthEmail] = useState('');
    const [authPass, setAuthPass] = useState('');

    useEffect(() => {
        fetchPending();
    }, []);

    const fetchPending = async () => {
        try {
            const res = await axios.get(`${API_URL}/auth/pending-approvals`, {
                headers: { Authorization: `Bearer ${user.token}` }
            });
            setPending(res.data);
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
            <header className="max-w-6xl mx-auto mb-12 flex items-center gap-4 border-b border-slate-800 pb-6">
                <div className="bg-purple-600 p-3 rounded-lg text-white">
                    <Shield size={32} />
                </div>
                <div>
                    <h1 className="text-3xl font-bold text-white">System Administrator</h1>
                    <p className="text-slate-400">User Management & Security</p>
                </div>
            </header>

            <main className="max-w-6xl mx-auto grid grid-cols-1 md:grid-cols-2 gap-8">
                {/* Create Authority Section */}
                <div className="bg-slate-900 border border-slate-800 p-6 rounded-xl">
                    <h2 className="text-xl font-semibold text-white mb-6 flex items-center gap-2">
                        <UserPlus size={20} className="text-purple-400" /> Onboard Authority
                    </h2>
                    <form onSubmit={handleCreateAuthority} className="space-y-4">
                        <input
                            type="email"
                            placeholder="Authority Email"
                            required
                            value={authEmail}
                            onChange={e => setAuthEmail(e.target.value)}
                            className="w-full bg-slate-950 border border-slate-700 rounded p-3"
                        />
                        <input
                            type="password"
                            placeholder="Set Password"
                            required
                            value={authPass}
                            onChange={e => setAuthPass(e.target.value)}
                            className="w-full bg-slate-950 border border-slate-700 rounded p-3"
                        />
                        <button className="w-full bg-purple-600 hover:bg-purple-500 text-white py-2 rounded font-medium">
                            Create Authority Account
                        </button>
                    </form>
                </div>

                {/* Pending Approvals Section */}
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
                                        <div className="font-semibold text-white">{u.institution_id}</div>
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
            </main>
        </div>
    );
}
