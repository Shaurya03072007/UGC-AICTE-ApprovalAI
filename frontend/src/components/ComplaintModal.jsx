import { useState } from 'react';
import axios from 'axios';
import { useAuth } from '../context/AuthContext';
import { X, AlertCircle } from 'lucide-react';

export default function ComplaintModal({ isOpen, onClose }) {
    const { user, API_URL } = useAuth();
    const [desc, setDesc] = useState('');
    const [loading, setLoading] = useState(false);
    const [success, setSuccess] = useState(false);

    if (!isOpen) return null;

    const handleSubmit = async (e) => {
        e.preventDefault();
        setLoading(true);
        try {
            await axios.post(`${API_URL}/api/complaints/`, {
                description: desc,
                related_metric: "General"
            }, {
                headers: { Authorization: `Bearer ${user.token}` }
            });
            setSuccess(true);
            setTimeout(() => {
                setSuccess(false);
                setDesc('');
                onClose();
            }, 2000);
        } catch (err) {
            alert("Failed to submit complaint");
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-50">
            <div className="bg-slate-900 border border-slate-700 rounded-xl w-full max-w-md p-6 relative shadow-2xl">
                <button onClick={onClose} className="absolute top-4 right-4 text-slate-400 hover:text-white">
                    <X size={20} />
                </button>

                <h2 className="text-xl font-bold text-white mb-2 flex items-center gap-2">
                    <AlertCircle className="text-amber-500" /> Raise Formal Complaint
                </h2>
                <p className="text-slate-400 text-sm mb-6">
                    This will be escalated to the Central Authority Review Queue.
                </p>

                {success ? (
                    <div className="bg-green-500/10 text-green-400 p-4 rounded text-center">
                        Complaint Registered Successfully.
                    </div>
                ) : (
                    <form onSubmit={handleSubmit} className="space-y-4">
                        <div>
                            <label className="block text-sm text-slate-300 mb-1">Description of Issue</label>
                            <textarea
                                required
                                value={desc}
                                onChange={(e) => setDesc(e.target.value)}
                                className="w-full bg-slate-950 border border-slate-800 rounded-lg p-3 text-white h-32 focus:ring-2 focus:ring-amber-500 outline-none"
                                placeholder="Explain why the score is incorrect..."
                            />
                        </div>
                        <button
                            type="submit"
                            disabled={loading}
                            className="w-full bg-amber-600 hover:bg-amber-500 text-white font-semibold py-3 rounded-lg transition-colors"
                        >
                            {loading ? 'Submitting...' : 'Submit Complaint'}
                        </button>
                    </form>
                )}
            </div>
        </div>
    );
}
