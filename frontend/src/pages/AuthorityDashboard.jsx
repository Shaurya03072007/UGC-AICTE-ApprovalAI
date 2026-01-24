import React, { useEffect, useState } from 'react';
import axios from 'axios';
import { useAuth } from '../context/AuthContext';
import { Lock, Unlock, Upload, Search, AlertCircle, X, ChevronDown, ChevronUp } from 'lucide-react';
import ExplanationView from '../components/ExplanationView';
import ChangePasswordModal from '../components/ChangePasswordModal';

export default function AuthorityDashboard() {
    const { user, API_URL } = useAuth();
    const [queue, setQueue] = useState([]);
    const [appeals, setAppeals] = useState([]);
    const [refresh, setRefresh] = useState(0);
    const [showPasswordModal, setShowPasswordModal] = useState(false);
    const [activeTab, setActiveTab] = useState('QUEUE'); // QUEUE | APPEALS

    // Upload State
    const [showUploadModal, setShowUploadModal] = useState(false);
    const [uploading, setUploading] = useState(false);
    const [uploadData, setUploadData] = useState({
        institution_id: '',
        file: null
    });

    // Expansion State
    const [expandedId, setExpandedId] = useState(null);
    const [expandedReport, setExpandedReport] = useState(null);
    const [loadingReport, setLoadingReport] = useState(false);
    const [reportError, setReportError] = useState(null);

    // Missing State Re-added
    const [instChats, setInstChats] = useState([]);
    const [overrideData, setOverrideData] = useState({ status: 'APPROVED', justification: '' });

    useEffect(() => {
        const fetchData = async () => {
            try {
                // Fetch Queue
                const res = await axios.get(`${API_URL}/api/authority/queue`, {
                    headers: { Authorization: `Bearer ${user.token}` }
                });
                setQueue(res.data);

                // Fetch Appeals
                const appealsRes = await axios.get(`${API_URL}/api/appeals/`, {
                    headers: { Authorization: `Bearer ${user.token}` }
                });
                setAppeals(appealsRes.data);
            } catch (err) {
                console.error(err);
            }
        };
        fetchData();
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

    const toggleExpand = async (instId) => {
        if (expandedId === instId) {
            setExpandedId(null);
            setExpandedReport(null);
            return;
        }

        setExpandedId(instId);
        setLoadingReport(true);
        setReportError(null);
        setExpandedReport(null);

        try {
            // 1. Fetch Report
            const res = await axios.get(`${API_URL}/api/institutions/${instId}/report`, {
                headers: { Authorization: `Bearer ${user.token}` }
            });
            setExpandedReport(res.data);

            // 2. Fetch Chat Logs
            const chatRes = await axios.get(`${API_URL}/api/authority/logs/${instId}`, {
                headers: { Authorization: `Bearer ${user.token}` }
            });
            setInstChats(chatRes.data);

        } catch (err) {
            console.error(err);
            setReportError(err.response?.data?.detail || "Error: Unable to reach decision engine.");
        } finally {
            setLoadingReport(false);
        }
    };

    const handleOverride = async (e, year, branch) => {
        e.preventDefault();
        try {
            await axios.post(`${API_URL}/api/authority/override-status`, {
                institution_id: expandedId,
                year: year,
                branch: branch,
                new_status: overrideData.status,
                justification: overrideData.justification
            }, {
                headers: { Authorization: `Bearer ${user.token}` }
            });
            alert("Status Overridden & Logged.");
            toggleExpand(expandedId); // Refresh
        } catch (err) { alert("Override Failed"); }
    };

    const handleAppealResolution = async (appealId, status) => {
        const notes = prompt("Enter resolution notes (optional):", status === 'APPROVED' ? "Appeal Accepted. Re-verification granted." : "Appeal Rejected.");
        if (notes === null) return;

        try {
            await axios.post(`${API_URL}/api/appeals/${appealId}/resolve`, {
                status: status,
                resolution_notes: notes
            }, {
                headers: { Authorization: `Bearer ${user.token}` }
            });
            alert(`Appeal ${status}`);
            setRefresh(r => r + 1);
        } catch (err) {
            console.error(err);
            alert("Failed to resolve appeal");
        }
    };

    const handleUpload = async (e) => {
        e.preventDefault();
        if (!uploadData.institution_id || !uploadData.file) {
            alert("Please select both an institution and a file.");
            return;
        }

        const formData = new FormData();
        formData.append('institution_id', uploadData.institution_id);
        formData.append('file', uploadData.file);

        setUploading(true);
        try {
            await axios.post(`${API_URL}/api/ingest/upload`, formData, {
                headers: {
                    Authorization: `Bearer ${user.token}`,
                    'Content-Type': 'multipart/form-data'
                }
            });
            alert("Upload successful!");
            setShowUploadModal(false);
            setUploadData({ institution_id: '', file: null });
            setRefresh(r => r + 1); // Refresh list to show 'Available' status
        } catch (err) {
            console.error(err);
            const msg = err.response?.data?.detail || err.message || "Upload failed";
            alert(`Error: ${msg}`);
        } finally {
            setUploading(false);
        }
    };

    return (
        <div className="min-h-screen bg-slate-950 text-slate-200">
            <header className="bg-slate-900 border-b border-slate-800 p-6 flex justify-between items-center">
                <div>
                    <h1 className="text-2xl font-bold text-white">Authority Control Center</h1>
                    <p className="text-sm text-slate-500">Government Oversight Interface</p>
                </div>

                <div className="flex bg-slate-900 p-1 rounded-lg border border-slate-700 mx-4">
                    <button
                        onClick={() => setActiveTab('QUEUE')}
                        className={`px-4 py-1.5 rounded text-sm transition-colors ${activeTab === 'QUEUE' ? 'bg-slate-700 text-white' : 'text-slate-400 hover:text-white'}`}
                    >
                        Evaluation Queue
                    </button>
                    <button
                        onClick={() => setActiveTab('APPEALS')}
                        className={`px-4 py-1.5 rounded text-sm transition-colors ${activeTab === 'APPEALS' ? 'bg-slate-700 text-white' : 'text-slate-400 hover:text-white'}`}
                    >
                        Appeals ({appeals.filter(a => a.status === 'PENDING').length})
                    </button>
                </div>

                <div className="flex items-center gap-4">
                    <button
                        onClick={() => setShowPasswordModal(true)}
                        className="px-4 py-2 text-sm text-slate-400 hover:text-white transition-colors"
                    >
                        Reset Password
                    </button>
                    <div className="bg-amber-900/10 border border-amber-900/30 text-amber-500 px-4 py-2 rounded-lg flex items-center gap-2">
                        <Lock size={16} /> Restricted Access Logged
                    </div>
                </div>
            </header>

            <main className="p-8 max-w-7xl mx-auto">
                {activeTab === 'QUEUE' ? (
                    <div className="bg-slate-900 border border-slate-800 rounded-xl overflow-hidden">
                        <div className="p-6 border-b border-slate-800 flex justify-between items-center">
                            <h2 className="font-semibold text-lg">Evaluation Queue</h2>
                            <button
                                onClick={() => setShowUploadModal(true)}
                                className="bg-blue-600 hover:bg-blue-500 text-white px-4 py-2 rounded flex items-center gap-2 text-sm"
                            >
                                <Upload size={16} /> Upload New Data
                            </button>
                        </div>

                        <table className="w-full text-left text-sm">
                            <thead className="bg-slate-800 text-slate-400">
                                <tr>
                                    <th className="p-4 w-12"></th>
                                    <th className="p-4">Institution ID</th>
                                    <th className="p-4">Data Status</th>
                                    <th className="p-4">Evaluation Lock</th>
                                    <th className="p-4">Locked By</th>
                                    <th className="p-4 text-right">Actions</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-slate-800">
                                {queue.map(inst => {
                                    const isLockedByMe = inst.locked_by === user.email;
                                    const isLockedByOther = inst.is_locked && !isLockedByMe;

                                    return (
                                        <React.Fragment key={inst.institution_id}>
                                            <tr className={`transition-colors border-b border-slate-800 ${expandedId === inst.institution_id ? 'bg-slate-800/30' : ''} ${isLockedByOther ? 'opacity-40 bg-slate-950 pointer-events-none grayscale' : 'hover:bg-slate-800/50'}`}>
                                                <td className="p-4">
                                                    {/* Arrow ONLY if Locked by Me */}
                                                    {inst.has_data && isLockedByMe ? (
                                                        <button
                                                            onClick={() => toggleExpand(inst.institution_id)}
                                                            className="text-slate-400 hover:text-white transition-colors"
                                                            title="View Detailed Report"
                                                        >
                                                            {expandedId === inst.institution_id ? <ChevronUp size={20} /> : <ChevronDown size={20} />}
                                                        </button>
                                                    ) : (
                                                        <span className="w-5 h-5 block"></span> /* Spacer */
                                                    )}
                                                </td>
                                                <td className="p-4 font-mono text-slate-300">{inst.institution_id}</td>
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
                                                <td className="p-4 text-slate-400 text-xs">{inst.locked_by || '-'}</td>
                                                <td className="p-4 text-right">
                                                    {isLockedByOther ? (
                                                        <span className="text-slate-600 italic text-xs flex justify-end gap-1 items-center">
                                                            <Lock size={12} /> Locked
                                                        </span>
                                                    ) : isLockedByMe ? (
                                                        <button
                                                            onClick={() => handleLock(inst.institution_id, 'UNLOCK')}
                                                            className="text-slate-400 hover:text-white flex items-center gap-1 ml-auto text-sm"
                                                            title="Release Lock"
                                                        >
                                                            <Unlock size={14} /> Release
                                                        </button>
                                                    ) : (
                                                        <button
                                                            onClick={() => handleLock(inst.institution_id, 'LOCK')}
                                                            className="bg-blue-600 hover:bg-blue-500 text-white px-3 py-1.5 rounded transition-colors flex items-center gap-2 ml-auto text-sm"
                                                        >
                                                            <Lock size={14} /> Evaluate
                                                        </button>
                                                    )}
                                                </td>
                                            </tr>
                                            {expandedId === inst.institution_id && (
                                                <tr className="bg-slate-900/50">
                                                    <td colSpan={6} className="p-8 border-b border-slate-800 shadow-inner">
                                                        {loadingReport ? (
                                                            <div className="flex items-center justify-center py-8 text-blue-400 gap-2">
                                                                <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-blue-400"></div>
                                                                Fetching Decision Engine Report...
                                                            </div>
                                                        ) : reportError ? (
                                                            <div className="bg-red-950/20 text-red-400 p-4 rounded border border-red-900/50 flex items-center gap-3">
                                                                <AlertCircle size={24} />
                                                                <div>
                                                                    <div className="font-bold">Retrieval Failed</div>
                                                                    <div className="text-sm">{reportError}</div>
                                                                </div>
                                                            </div>
                                                        ) : expandedReport && (
                                                            <div>
                                                                <div className="mb-6 flex items-center justify-between">
                                                                    <h3 className="text-xl font-bold text-white flex items-center gap-2">
                                                                        <Search className="text-blue-500" />
                                                                        Detailed Regulatory Assessment
                                                                    </h3>
                                                                    <div className={`px-4 py-1 rounded text-sm font-bold border ${decodedDecisionColor(expandedReport.decision)}`}>
                                                                        {expandedReport.decision}
                                                                    </div>
                                                                </div>
                                                                <ExplanationView explanation={expandedReport.explanation} decision={expandedReport.decision} />

                                                                {/* Status Override Section */}
                                                                <div className="mt-8 bg-slate-950 p-4 rounded border border-slate-700">
                                                                    <h4 className="text-white font-semibold mb-3">Admin Override Control</h4>
                                                                    <form onSubmit={(e) => handleOverride(e, expandedReport.year, expandedReport.branch)} className="flex flex-col md:flex-row gap-3 items-end">
                                                                        <div className="flex-1 w-full">
                                                                            <label className="text-xs text-slate-400">New Status</label>
                                                                            <select
                                                                                className="w-full bg-slate-900 border border-slate-700 rounded p-2 text-sm"
                                                                                value={overrideData.status}
                                                                                onChange={e => setOverrideData({ ...overrideData, status: e.target.value })}
                                                                            >
                                                                                <option value="APPROVED">APPROVED</option>
                                                                                <option value="CONDITIONAL">CONDITIONAL</option>
                                                                                <option value="REJECTED">REJECTED</option>
                                                                            </select>
                                                                        </div>
                                                                        <div className="flex-[3] w-full">
                                                                            <label className="text-xs text-slate-400">Justification (Required for Audit Log)</label>
                                                                            <input
                                                                                type="text"
                                                                                required
                                                                                placeholder="Why are you changing this status?"
                                                                                className="w-full bg-slate-900 border border-slate-700 rounded p-2 text-sm"
                                                                                value={overrideData.justification}
                                                                                onChange={e => setOverrideData({ ...overrideData, justification: e.target.value })}
                                                                            />
                                                                        </div>
                                                                        <button className="bg-amber-600 hover:bg-amber-500 text-white px-4 py-2 rounded text-sm font-medium">
                                                                            Apply Override
                                                                        </button>
                                                                    </form>
                                                                </div>

                                                                {/* Institution Chat History */}
                                                                <div className="mt-8">
                                                                    <h4 className="text-white font-semibold mb-3 flex items-center gap-2">
                                                                        <Search size={16} className="text-purple-400" /> Recent Communication Log
                                                                    </h4>
                                                                    {instChats.length === 0 ? (
                                                                        <div className="text-slate-500 text-sm italic">No chat history available for this institution.</div>
                                                                    ) : (
                                                                        <div className="space-y-3 max-h-60 overflow-y-auto pr-2">
                                                                            {instChats.map(chat => (
                                                                                <div key={chat.id} className="bg-slate-950 p-3 rounded border border-slate-800 text-sm">
                                                                                    <div className="flex justify-between text-xs text-slate-500 mb-1">
                                                                                        <span>User: {chat.user_id || 'Unknown'}</span>
                                                                                        <span>{new Date(chat.timestamp).toLocaleString()}</span>
                                                                                    </div>
                                                                                    <div className="text-slate-300 font-medium mb-1">Q: {chat.query}</div>
                                                                                    <div className="text-slate-400 pl-2 border-l-2 border-slate-700">A: {chat.response}</div>
                                                                                </div>
                                                                            ))}
                                                                        </div>
                                                                    )}
                                                                </div>
                                                            </div>
                                                        )}
                                                    </td>
                                                </tr>
                                            )}
                                        </React.Fragment>
                                    );
                                })}
                                {queue.length === 0 && (
                                    <tr>
                                        <td colSpan={6} className="p-8 text-center text-slate-500">No institutions found in data directory.</td>
                                    </tr>
                                )}
                            </tbody>
                        </table>
                    </div>
                ) : (
                    <div className="space-y-4">
                        <h2 className="text-2xl font-bold mb-6">Re-verification Appeals</h2>
                        {appeals.length === 0 ? (
                            <div className="p-12 text-center text-slate-500 border border-slate-800 rounded-xl bg-slate-900">
                                No appeals found.
                            </div>
                        ) : (
                            <div className="grid gap-4">
                                {appeals.map(appeal => (
                                    <div key={appeal.id} className="bg-slate-900 border border-slate-800 rounded-xl p-6">
                                        <div className="flex justify-between items-start mb-4">
                                            <div>
                                                <h3 className="text-lg font-bold text-white flex items-center gap-2">
                                                    Institution: {appeal.institution_id}
                                                    {appeal.status === 'PENDING' ? (
                                                        <span className="bg-amber-500/10 text-amber-400 text-xs px-2 py-1 rounded border border-amber-500/20">PENDING REVIEW</span>
                                                    ) : (
                                                        <span className={`text-xs px-2 py-1 rounded border ${appeal.status === 'APPROVED' ? 'bg-green-500/10 text-green-400 border-green-500/20' : 'bg-red-500/10 text-red-400 border-red-500/20'}`}>
                                                            {appeal.status}
                                                        </span>
                                                    )}
                                                </h3>
                                                <p className="text-xs text-slate-500">{new Date(appeal.timestamp).toLocaleString()}</p>
                                            </div>
                                            {appeal.status === 'PENDING' && (
                                                <div className="flex gap-2">
                                                    <button
                                                        onClick={() => handleAppealResolution(appeal.id, 'REJECTED')}
                                                        className="px-4 py-2 bg-slate-800 hover:bg-slate-700 text-red-400 border border-slate-700 rounded text-sm transition-colors"
                                                    >
                                                        Reject
                                                    </button>
                                                    <button
                                                        onClick={() => handleAppealResolution(appeal.id, 'APPROVED')}
                                                        className="px-4 py-2 bg-blue-600 hover:bg-blue-500 text-white rounded text-sm transition-colors"
                                                    >
                                                        Accept & Re-verify
                                                    </button>
                                                </div>
                                            )}
                                        </div>

                                        <div className="bg-slate-950 p-4 rounded border border-slate-800 text-slate-300 text-sm leading-relaxed mb-4">
                                            {appeal.appeal_text}
                                        </div>

                                        {appeal.resolution_notes && (
                                            <div className="bg-slate-800/50 p-4 rounded text-sm">
                                                <span className="text-slate-400 font-semibold">Resolution Notes: </span>
                                                <span className="text-white">{appeal.resolution_notes}</span>
                                            </div>
                                        )}
                                    </div>
                                ))}
                            </div>
                        )}
                    </div>
                )}
            </main>

            {/* Upload Modal */}
            {showUploadModal && (
                <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center p-4 z-50">
                    <div className="bg-slate-900 border border-slate-700 rounded-xl w-full max-w-md p-6 shadow-2xl">
                        <div className="flex justify-between items-center mb-6">
                            <h3 className="text-xl font-bold text-white">Upload Institution Data</h3>
                            <button onClick={() => setShowUploadModal(false)} className="text-slate-400 hover:text-white">
                                <X size={24} />
                            </button>
                        </div>

                        <form onSubmit={handleUpload} className="space-y-4">
                            <div>
                                <label className="block text-sm font-medium text-slate-400 mb-1">Target Institution</label>
                                <select
                                    className="w-full bg-slate-800 border border-slate-700 rounded p-2 text-white outline-none focus:border-blue-500"
                                    value={uploadData.institution_id}
                                    onChange={(e) => setUploadData({ ...uploadData, institution_id: e.target.value })}
                                    required
                                >
                                    <option value="">Select Institution...</option>
                                    {queue.filter(i => i.is_locked).map(inst => (
                                        <option key={inst.institution_id} value={inst.institution_id}>
                                            {inst.institution_id} - {inst.email}
                                        </option>
                                    ))}
                                </select>
                            </div>

                            <div>
                                <label className="block text-sm font-medium text-slate-400 mb-1">CSV Data File</label>
                                <div className="border-2 border-dashed border-slate-700 rounded-lg p-8 text-center hover:border-blue-500 hover:bg-slate-800/50 transition-colors cursor-pointer relative">
                                    <input
                                        type="file"
                                        accept=".csv"
                                        className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
                                        onChange={(e) => setUploadData({ ...uploadData, file: e.target.files[0] })}
                                        required
                                    />
                                    {uploadData.file ? (
                                        <div className="text-blue-400 font-medium break-all">
                                            {uploadData.file.name}
                                        </div>
                                    ) : (
                                        <div className="text-slate-500">
                                            <Upload className="mx-auto mb-2 opacity-50" size={24} />
                                            <span className="text-sm">Click to select CSV file</span>
                                        </div>
                                    )}
                                </div>
                            </div>

                            <div className="pt-4 flex gap-3">
                                <button
                                    type="button"
                                    onClick={() => setShowUploadModal(false)}
                                    className="flex-1 px-4 py-2 bg-slate-800 hover:bg-slate-700 text-white rounded transition-colors"
                                >
                                    Cancel
                                </button>
                                <button
                                    type="submit"
                                    disabled={uploading}
                                    className="flex-1 px-4 py-2 bg-blue-600 hover:bg-blue-500 text-white rounded transition-colors disabled:opacity-50 flex justify-center items-center gap-2"
                                >
                                    {uploading ? 'Uploading...' : 'Upload Data'}
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}

            {showPasswordModal && <ChangePasswordModal onClose={() => setShowPasswordModal(false)} />}
        </div >
    );
}

function decodedDecisionColor(decision) {
    switch (decision) {
        case 'APPROVED': return 'bg-green-500/10 text-green-400 border-green-500/20';
        case 'CONDITIONAL': return 'bg-amber-500/10 text-amber-400 border-amber-500/20';
        case 'REJECTED': return 'bg-red-500/10 text-red-400 border-red-500/20';
        default: return 'text-slate-400 border-slate-700';
    }
}
