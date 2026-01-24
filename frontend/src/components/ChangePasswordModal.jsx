import { useState } from 'react';
import axios from 'axios';
import { X, Lock, CheckCircle } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

export default function ChangePasswordModal({ onClose }) {
    const { user, API_URL } = useAuth();
    const [currentPass, setCurrentPass] = useState('');
    const [newPass, setNewPass] = useState('');
    const [confirmPass, setConfirmPass] = useState('');
    const [status, setStatus] = useState(null); // success | error | loading

    const handleSubmit = async (e) => {
        e.preventDefault();
        setStatus('loading');

        if (newPass !== confirmPass) {
            setStatus('Mismatch in new passwords.');
            return;
        }

        try {
            await axios.post(`${API_URL}/auth/reset-password`, {
                current_password: currentPass,
                new_password: newPass
            }, {
                headers: { Authorization: `Bearer ${user.token}` }
            });
            setStatus('success');
            setTimeout(onClose, 2000);
        } catch (err) {
            setStatus(err.response?.data?.detail || "Failed to update password.");
        }
    };

    return (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center p-4 z-[999]">
            <div className="bg-slate-900 border border-slate-700 rounded-xl w-full max-w-sm p-6 shadow-2xl">
                <div className="flex justify-between items-center mb-6">
                    <h3 className="text-xl font-bold text-white flex items-center gap-2">
                        <Lock size={20} className="text-amber-400" /> Change Password
                    </h3>
                    <button onClick={onClose} className="text-slate-400 hover:text-white">
                        <X size={24} />
                    </button>
                </div>

                {status === 'success' ? (
                    <div className="text-center py-8">
                        <CheckCircle size={48} className="text-emerald-500 mx-auto mb-4" />
                        <p className="text-emerald-400 font-medium">Password Updated!</p>
                    </div>
                ) : (
                    <form onSubmit={handleSubmit} className="space-y-4">
                        <div>
                            <label className="block text-sm font-medium text-slate-400 mb-1">Current Password</label>
                            <input
                                type="password"
                                required
                                value={currentPass}
                                onChange={e => setCurrentPass(e.target.value)}
                                className="w-full bg-slate-800 border border-slate-700 rounded p-2 text-white outline-none focus:border-amber-500"
                            />
                        </div>
                        <div>
                            <label className="block text-sm font-medium text-slate-400 mb-1">New Password</label>
                            <input
                                type="password"
                                required
                                value={newPass}
                                onChange={e => setNewPass(e.target.value)}
                                className="w-full bg-slate-800 border border-slate-700 rounded p-2 text-white outline-none focus:border-amber-500"
                            />
                        </div>
                        <div>
                            <label className="block text-sm font-medium text-slate-400 mb-1">Confirm New Password</label>
                            <input
                                type="password"
                                required
                                value={confirmPass}
                                onChange={e => setConfirmPass(e.target.value)}
                                className="w-full bg-slate-800 border border-slate-700 rounded p-2 text-white outline-none focus:border-amber-500"
                            />
                        </div>

                        {status && status !== 'loading' && (
                            <div className="text-red-400 text-sm bg-red-900/20 p-2 rounded border border-red-900/50">
                                {status}
                            </div>
                        )}

                        <button
                            type="submit"
                            disabled={status === 'loading'}
                            className="w-full bg-amber-600 hover:bg-amber-500 text-white py-2 rounded font-medium disabled:opacity-50"
                        >
                            {status === 'loading' ? 'Updating...' : 'Update Password'}
                        </button>
                    </form>
                )}
            </div>
        </div>
    );
}
