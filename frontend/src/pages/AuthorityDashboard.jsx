import { useEffect, useState } from 'react';
import axios from 'axios';
import { useAuth } from '../context/AuthContext';
import { Lock, Unlock, Upload, Search, AlertCircle } from 'lucide-react';

export default function AuthorityDashboard() {
    const { user, API_URL } = useAuth();
    const [queue, setQueue] = useState([]);
    const [refresh, setRefresh] = useState(0);

    useEffect(() => {
        const fetchQueue = async () => {
            try {
                const res = await axios.get(`${API_URL}/api/authority/queue`, {
                    headers: { Authorization: `Bearer ${user.token}` }
                });
                setQueue(res.data);
            } catch (err) {
                console.error(err);
            }
        };
        fetchQueue();
    }, [user, refresh]);

    const handleLock = async (instId, action) => {
        try {
            if (action === 'LOCK') {
                await axios.post(`${API_URL}/api/authority/lock/${instId}`, {}, {
                    headers: { Authorization: `Bearer ${user.token}` }
                });
            } else {
                await axios.post(`${API_URL}/api/authority/unlock/${instId}`, {}, {
                    headers: { Authorization: `Bearer ${user.token}` }
                });
            }
            setRefresh(r => r + 1);
        } catch (err) {
            alert(err.response?.data?.detail || "Action failed");
        }
    };

    return (
        <div className="min-h-screen bg-slate-950 text-slate-200">
            <header className="bg-slate-900 border-b border-slate-800 p-6 flex justify-between items-center">
                <div>
                    <h1 className="text-2xl font-bold text-white">Authority Control Center</h1>
                    <p className="text-sm text-slate-500">Government Oversight Interface</p>
                </div>
                <div className="bg-amber-900/10 border border-amber-900/30 text-amber-500 px-4 py-2 rounded-lg flex items-center gap-2">
                    <Lock size={16} /> Restricted Access Logged
                </div>
            </header>

            <main className="p-8 max-w-7xl mx-auto">
                <div className="bg-slate-900 border border-slate-800 rounded-xl overflow-hidden">
                    <div className="p-6 border-b border-slate-800 flex justify-between items-center">
                        <h2 className="font-semibold text-lg">Evaluation Queue</h2>
                        <button className="bg-blue-600 hover:bg-blue-500 text-white px-4 py-2 rounded flex items-center gap-2 text-sm">
                            <Upload size={16} /> Upload New Data
                        </button>
                    </div>

                    <table className="w-full text-left text-sm">
                        <thead className="bg-slate-800 text-slate-400">
                            <tr>
                                <th className="p-4">Institution ID</th>
                                <th className="p-4">Data Status</th>
                                <th className="p-4">Evaluation Lock</th>
                                <th className="p-4">Locked By</th>
                                <th className="p-4 text-right">Actions</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-800">
                            {queue.map(inst => (
                                <tr key={inst.institution_id} className="hover:bg-slate-800/50">
                                    <td className="p-4 font-mono">{inst.institution_id}</td>
                                    <td className="p-4">
                                        {inst.has_data ?
                                            <span className="text-emerald-400 flex items-center gap-1"><span className="w-2 h-2 rounded-full bg-emerald-500"></span> Available</span> :
                                            <span className="text-slate-500">Missing</span>
                                        }
                                    </td>
                                    <td className="p-4">
                                        {inst.is_locked ?
                                            <span className="bg-red-500/10 text-red-400 px-2 py-1 rounded text-xs border border-red-500/20">LOCKED</span> :
                                            <span className="bg-green-500/10 text-green-400 px-2 py-1 rounded text-xs border border-green-500/20">OPEN</span>
                                        }
                                    </td>
                                    <td className="p-4 text-slate-400">{inst.locked_by || '-'}</td>
                                    <td className="p-4 text-right">
                                        {inst.is_locked ? (
                                            <button
                                                onClick={() => handleLock(inst.institution_id, 'UNLOCK')}
                                                className="text-slate-400 hover:text-white flex items-center gap-1 ml-auto"
                                                title="Release Lock"
                                            >
                                                <Unlock size={16} /> Release
                                            </button>
                                        ) : (
                                            <button
                                                onClick={() => handleLock(inst.institution_id, 'LOCK')}
                                                className="bg-slate-800 hover:bg-blue-600 text-white px-3 py-1.5 rounded transition-colors flex items-center gap-2 ml-auto"
                                            >
                                                <Lock size={14} /> Evaluate
                                            </button>
                                        )}
                                    </td>
                                </tr>
                            ))}
                            {queue.length === 0 && (
                                <tr>
                                    <td colSpan={5} className="p-8 text-center text-slate-500">No institutions found in data directory.</td>
                                </tr>
                            )}
                        </tbody>
                    </table>
                </div>
            </main>
        </div>
    );
}
