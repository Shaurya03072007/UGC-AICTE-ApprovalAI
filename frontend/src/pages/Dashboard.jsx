import { useEffect, useState } from 'react';
import { useAuth } from '../context/AuthContext';
import axios from 'axios';
import { motion } from 'framer-motion';
import { AlertTriangle, CheckCircle, FileText, MessageSquare, AlertCircle } from 'lucide-react';
import ExplanationView from '../components/ExplanationView';
import Chatbot from '../components/Chatbot';
import ComplaintModal from '../components/ComplaintModal';

import ChangePasswordModal from '../components/ChangePasswordModal';
import AppealModal from '../components/AppealModal';

export default function Dashboard() {
    const { user, API_URL } = useAuth();
    const [report, setReport] = useState(null);
    const [loading, setLoading] = useState(true);
    const [tab, setTab] = useState('REPORT'); // REPORT | CHAT
    const [showPasswordModal, setShowPasswordModal] = useState(false);
    const [showAppealModal, setShowAppealModal] = useState(false);

    useEffect(() => {
        const fetchReport = async () => {
            // Prevent 403/404 if ID is missing
            if (!user?.institution_id) {
                setLoading(false);
                return;
            }

            try {
                const res = await axios.get(`${API_URL}/api/institutions/${user.institution_id}/report`, {
                    headers: { Authorization: `Bearer ${user.token}` }
                });
                setReport(res.data);
            } catch (err) {
                console.error(err);
            } finally {
                setLoading(false);
            }
        };
        fetchReport();
    }, [user]);

    if (loading) return <div className="p-8 text-white">Loading Regulatory Assessment...</div>;
    if (!report) return <div className="p-8 text-white">No data available for {user.institution_id}.</div>;

    return (
        <div className="min-h-screen bg-midnight-950 font-sans text-slate-200">
            {/* Ambient Background */}
            <div className="fixed inset-0 pointer-events-none z-0">
                <div className="absolute top-0 inset-x-0 h-px bg-gradient-to-r from-transparent via-white/10 to-transparent"></div>
                <div className="absolute top-[-20%] right-[-10%] w-[500px] h-[500px] bg-accent-600/10 rounded-full blur-3xl opacity-50"></div>
                <div className="absolute bottom-[-20%] left-[-10%] w-[500px] h-[500px] bg-emerald-600/5 rounded-full blur-3xl opacity-50"></div>
            </div>

            {/* Header */}
            <header className="relative z-10 bg-midnight-900/80 backdrop-blur-xl border-b border-white/5 sticky top-0">
                <div className="max-w-7xl mx-auto px-6 h-20 flex justify-between items-center">
                    <div className="flex items-center gap-4">
                        <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-accent-500 to-accent-600 flex items-center justify-center shadow-lg shadow-accent-500/20">
                            <span className="font-display font-bold text-white text-xl">R</span>
                        </div>
                        <div>
                            <h1 className="text-xl font-display font-bold text-white tracking-tight">Regulatory Dashboard</h1>
                            <p className="text-xs text-slate-500 font-mono tracking-wider uppercase">ID: {user.institution_id}</p>
                        </div>
                    </div>
                    <div className="flex gap-4">
                        <button
                            onClick={() => setShowPasswordModal(true)}
                            className="px-4 py-2 rounded-lg text-slate-400 hover:text-white hover:bg-white/5 transition-all text-sm font-medium"
                        >
                            Reset Password
                        </button>
                        <div className="h-8 w-px bg-white/10 self-center mx-2"></div>
                        <button
                            onClick={() => setTab('REPORT')}
                            className={`px-5 py-2.5 rounded-xl flex items-center gap-2 transition-all font-medium ${tab === 'REPORT'
                                ? 'bg-accent-600 text-white shadow-lg shadow-accent-500/20 ring-1 ring-white/10'
                                : 'text-slate-400 hover:text-white hover:bg-white/5'
                                }`}
                        >
                            <FileText size={18} /> Assessment
                        </button>
                        <button
                            onClick={() => setTab('CHAT')}
                            className={`px-5 py-2.5 rounded-xl flex items-center gap-2 transition-all font-medium ${tab === 'CHAT'
                                ? 'bg-emerald-600 text-white shadow-lg shadow-emerald-500/20 ring-1 ring-white/10'
                                : 'text-slate-400 hover:text-white hover:bg-white/5'
                                }`}
                        >
                            <MessageSquare size={18} /> Compliance Bot
                        </button>
                    </div>
                </div>
            </header>

            <main className="relative z-10 p-6 md:p-10 max-w-7xl mx-auto">
                {tab === 'REPORT' ? (
                    <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}>
                        {/* Status Badge */}
                        <div className="mb-12 flex flex-col items-center gap-6 relative z-10">
                            <div className={`
                                px-10 py-6 rounded-2xl border flex items-center gap-6 text-3xl font-display font-bold shadow-2xl backdrop-blur-xl relative overflow-hidden group
                                ${report.decision === 'APPROVED' ? 'border-emerald-500/30 bg-emerald-950/20 text-emerald-400' : ''}
                                ${report.decision === 'CONDITIONAL' ? 'border-amber-500/30 bg-amber-950/20 text-amber-400' : ''}
                                ${report.decision === 'REJECTED' ? 'border-red-500/30 bg-red-950/20 text-red-400' : ''}
                            `}>
                                <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/5 to-transparent translate-x-[-100%] group-hover:translate-x-[100%] transition-transform duration-1000 pointer-events-none"></div>
                                {report.decision === 'APPROVED' && <CheckCircle size={48} className="drop-shadow-[0_0_15px_rgba(16,185,129,0.5)]" />}
                                {report.decision === 'CONDITIONAL' && <AlertTriangle size={48} className="drop-shadow-[0_0_15px_rgba(245,158,11,0.5)]" />}
                                {report.decision === 'REJECTED' && <AlertTriangle size={48} className="drop-shadow-[0_0_15px_rgba(239,68,68,0.5)]" />}
                                <span className="tracking-wide drop-shadow-md">{report.decision}</span>
                            </div>

                            {report.decision !== 'APPROVED' && (
                                <motion.div
                                    initial={{ opacity: 0, y: -10 }}
                                    animate={{ opacity: 1, y: 0 }}
                                    transition={{ delay: 0.2 }}
                                >
                                    <button
                                        onClick={() => setShowAppealModal(true)}
                                        className="glass-button px-6 py-2.5 rounded-full text-sm font-medium flex items-center gap-2 shadow-lg shadow-black/20"
                                    >
                                        <AlertTriangle size={16} /> Request Re-verification
                                    </button>
                                </motion.div>
                            )}
                        </div>

                        <ExplanationView explanation={report.explanation} decision={report.decision} />
                    </motion.div>
                ) : (
                    <div className="glass-card min-h-[600px] overflow-hidden">
                        <Chatbot />
                    </div>
                )}
            </main>
            {showPasswordModal && <ChangePasswordModal onClose={() => setShowPasswordModal(false)} />}
            {showAppealModal && <AppealModal onClose={() => setShowAppealModal(false)} report={report} />}
        </div>
    );
}
