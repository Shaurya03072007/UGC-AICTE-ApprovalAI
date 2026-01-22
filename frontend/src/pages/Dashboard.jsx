import { useEffect, useState } from 'react';
import { useAuth } from '../context/AuthContext';
import axios from 'axios';
import { motion } from 'framer-motion';
import { AlertTriangle, CheckCircle, FileText, MessageSquare, AlertCircle } from 'lucide-react';
import ExplanationView from '../components/ExplanationView';
import Chatbot from '../components/Chatbot';
import ComplaintModal from '../components/ComplaintModal';
import FileUpload from '../components/FileUpload';

export default function Dashboard() {
    const { user, API_URL } = useAuth();
    const [report, setReport] = useState(null);
    const [loading, setLoading] = useState(true);
    const [tab, setTab] = useState('REPORT'); // REPORT | CHAT
    const [isComplaintOpen, setIsComplaintOpen] = useState(false);

    const fetchReport = async () => {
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

    useEffect(() => {
        if (user) fetchReport();
    }, [user]);

    return (
        <div className="min-h-screen bg-slate-950 text-slate-200 font-sans">
            {/* Header */}
            <header className="bg-slate-900 border-b border-slate-800 p-6 flex justify-between items-center">
                <div>
                    <h1 className="text-2xl font-bold text-white tracking-tight">Regulatory Dashboard</h1>
                    <p className="text-sm text-slate-500 font-mono">ID: {user.institution_id}</p>
                </div>
                <div className="flex gap-4">
                    <button
                        onClick={() => setTab('REPORT')}
                        className={`px-4 py-2 rounded-lg flex items-center gap-2 ${tab === 'REPORT' ? 'bg-blue-600 text-white' : 'hover:bg-slate-800'}`}
                    >
                        <FileText size={18} /> Assessment
                    </button>
                    <button
                        onClick={() => setTab('CHAT')}
                        className={`px-4 py-2 rounded-lg flex items-center gap-2 ${tab === 'CHAT' ? 'bg-emerald-600 text-white' : 'hover:bg-slate-800'}`}
                    >
                        <MessageSquare size={18} /> Compliance Bot
                    </button>
                </div>
            </header>

            <main className="p-8 max-w-7xl mx-auto">
                <FileUpload onUploadSuccess={fetchReport} />

                {loading ? (
                    <div className="p-8 text-white">Loading Regulatory Assessment...</div>
                ) : !report ? (
                    <div className="p-8 text-white">No data available for {user.institution_id}. Please upload data.</div>
                ) : tab === 'REPORT' ? (
                    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
                        {/* Status Badge */}
                        <div className="mb-12 flex justify-center">
                            <div className={`
                                px-8 py-4 rounded-2xl border-2 flex items-center gap-4 text-3xl font-bold shadow-2xl
                                ${report.decision === 'APPROVED' ? 'border-green-500 bg-green-500/10 text-green-400' : ''}
                                ${report.decision === 'CONDITIONAL' ? 'border-amber-500 bg-amber-500/10 text-amber-400' : ''}
                                ${report.decision === 'REJECTED' ? 'border-red-500 bg-red-500/10 text-red-400' : ''}
                            `}>
                                {report.decision === 'APPROVED' && <CheckCircle size={40} />}
                                {report.decision === 'CONDITIONAL' && <AlertTriangle size={40} />}
                                {report.decision === 'REJECTED' && <AlertTriangle size={40} />}
                                {report.decision}
                            </div>
                        </div>

                        <ExplanationView explanation={report.explanation} decision={report.decision} />
                    </motion.div>
                ) : (
                    <Chatbot />
                )}
            </main>
        </div>
    );
}
