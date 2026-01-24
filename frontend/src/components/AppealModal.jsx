import { useState } from 'react';
import axios from 'axios';
import { X, Send, AlertTriangle } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

export default function AppealModal({ onClose, report }) {
    const { user, API_URL } = useAuth();
    const [appealText, setAppealText] = useState('');
    const [status, setStatus] = useState(null);

    const handleSubmit = async (e) => {
        e.preventDefault();
        setStatus('loading');
        try {
            await axios.post(`${API_URL}/api/appeals/`, {
                appeal_text: appealText
            }, {
                headers: { Authorization: `Bearer ${user.token}` }
            });
            setStatus('success');
            setTimeout(onClose, 2000);
        } catch (err) {
            console.error(err);
            setStatus(err.response?.data?.detail || "Failed to submit appeal.");
        }
    };

    return (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center p-4 z-[999]">
            <div className="bg-slate-900 border border-slate-700 rounded-xl w-full max-w-lg p-6 shadow-2xl">
                <div className="flex justify-between items-center mb-6">
                    <h3 className="text-xl font-bold text-white flex items-center gap-2">
                        <AlertTriangle size={20} className="text-amber-400" /> Request Re-verification
                    </h3>
                    <button onClick={onClose} className="text-slate-400 hover:text-white">
                        <X size={24} />
                    </button>
                </div>

                {status === 'success' ? (
                    <div className="text-center py-12">
                        <div className="w-16 h-16 bg-emerald-500/10 rounded-full flex items-center justify-center mx-auto mb-4">
                            <Send size={32} className="text-emerald-500" />
                        </div>
                        <h4 className="text-lg font-bold text-white mb-2">Appeal Submitted</h4>
                        <p className="text-slate-400">The authority has been notified. They will review your case shortly.</p>
                    </div>
                ) : (
                    <form onSubmit={handleSubmit} className="space-y-4">
                        <div className="bg-slate-950 p-4 rounded border border-slate-800 text-sm text-slate-300">
                            <strong>Current Status:</strong> <span className={report?.decision === 'REJECTED' ? 'text-red-400' : 'text-amber-400'}>{report?.decision}</span>
                            <br />
                            Please explain why this status is incorrect or what changes you have made.
                        </div>

                        <div>
                            <label className="block text-sm font-medium text-slate-400 mb-1">Detailed Explanation</label>
                            <textarea
                                required
                                rows={6}
                                value={appealText}
                                onChange={e => setAppealText(e.target.value)}
                                placeholder="E.g., We have hired 5 new PhD faculty members since the last report..."
                                className="w-full bg-slate-800 border border-slate-700 rounded p-3 text-white outline-none focus:border-blue-500 text-sm leading-relaxed"
                            />
                        </div>

                        {status && status !== 'loading' && (
                            <div className="text-red-400 text-sm bg-red-900/20 p-2 rounded border border-red-900/50">
                                {status}
                            </div>
                        )}

                        <div className="flex justify-end gap-3 pt-4">
                            <button
                                type="button"
                                onClick={onClose}
                                className="px-4 py-2 text-slate-400 hover:text-white transition-colors"
                            >
                                Cancel
                            </button>
                            <button
                                type="submit"
                                disabled={status === 'loading'}
                                className="bg-blue-600 hover:bg-blue-500 text-white px-6 py-2 rounded font-medium disabled:opacity-50 flex items-center gap-2"
                            >
                                {status === 'loading' ? 'Submitting...' : 'Submit Appeal'} <Send size={16} />
                            </button>
                        </div>
                    </form>
                )}
            </div>
        </div>
    );
}
