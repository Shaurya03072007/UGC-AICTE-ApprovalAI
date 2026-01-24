import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import { useAuth } from '../context/AuthContext';
import { motion } from 'framer-motion';
import { School, ArrowRight } from 'lucide-react';

export default function Register() {
    const { API_URL } = useAuth();
    const navigate = useNavigate();

    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [instId, setInstId] = useState('');
    const [loading, setLoading] = useState(false);

    const handleRegister = async (e) => {
        e.preventDefault();
        setLoading(true);
        try {
            await axios.post(`${API_URL}/auth/register`, null, {
                params: { email, password, institution_id: instId }
            });
            alert("Registration Successful! Please wait for Administrator approval before logging in.");
            navigate('/login');
        } catch (err) {
            alert(err.response?.data?.detail || "Registration failed");
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="min-h-screen bg-midnight-950 flex items-center justify-center p-4 relative overflow-hidden font-sans">
            {/* Ambient Background */}
            <div className="absolute inset-0 pointer-events-none">
                <div className="absolute top-[-20%] left-[-10%] w-[600px] h-[600px] bg-accent-600/20 rounded-full blur-[100px] opacity-40"></div>
                <div className="absolute bottom-[-20%] right-[-10%] w-[600px] h-[600px] bg-emerald-600/10 rounded-full blur-[100px] opacity-40"></div>
                <div className="absolute inset-0 bg-[url('https://grainy-gradients.vercel.app/noise.svg')] opacity-20 brightness-100 contrast-150"></div>
            </div>

            <motion.div
                initial={{ opacity: 0, y: 30, scale: 0.95 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                transition={{ duration: 0.5, ease: "easeOut" }}
                className="glass-card p-10 w-full max-w-md relative z-10 border-white/10 shadow-2xl"
            >
                <div className="flex flex-col items-center mb-8">
                    <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-emerald-500 to-emerald-600 flex items-center justify-center shadow-lg shadow-emerald-500/30 mb-6 shrink-0">
                        <School size={32} className="text-white" />
                    </div>
                    <h1 className="text-2xl font-display font-bold text-center text-white mb-2 tracking-tight">
                        Institution Registration
                    </h1>
                    <p className="text-slate-400 text-center text-sm font-medium tracking-wide">
                        Apply for Regulatory Assessment
                    </p>
                </div>

                <form onSubmit={handleRegister} className="space-y-5">
                    <div className="space-y-2">
                        <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider ml-1">Official Email</label>
                        <input
                            type="email"
                            required
                            value={email}
                            onChange={(e) => setEmail(e.target.value)}
                            className="w-full bg-midnight-900/50 border border-white/10 rounded-xl px-4 py-3.5 text-white placeholder-slate-600 focus:ring-2 focus:ring-emerald-500/50 focus:border-emerald-500/50 outline-none transition-all hover:border-white/20"
                            placeholder="admin@college.edu"
                        />
                    </div>

                    <div className="space-y-2">
                        <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider ml-1">Secure Password</label>
                        <input
                            type="password"
                            required
                            value={password}
                            onChange={(e) => setPassword(e.target.value)}
                            className="w-full bg-midnight-900/50 border border-white/10 rounded-xl px-4 py-3.5 text-white placeholder-slate-600 focus:ring-2 focus:ring-emerald-500/50 focus:border-emerald-500/50 outline-none transition-all hover:border-white/20"
                            placeholder="••••••••"
                        />
                    </div>

                    <div className="space-y-2">
                        <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider ml-1">Institution ID (AISHE Code)</label>
                        <input
                            type="text"
                            required
                            value={instId}
                            onChange={(e) => setInstId(e.target.value)}
                            className="w-full bg-midnight-900/50 border border-white/10 rounded-xl px-4 py-3.5 text-white placeholder-slate-600 focus:ring-2 focus:ring-emerald-500/50 focus:border-emerald-500/50 outline-none transition-all hover:border-white/20"
                            placeholder="e.g. C-123456"
                        />
                    </div>

                    <button
                        type="submit"
                        disabled={loading}
                        className="w-full bg-gradient-to-r from-emerald-600 to-emerald-500 text-white font-bold py-4 rounded-xl hover:shadow-lg hover:shadow-emerald-500/25 hover:scale-[1.02] active:scale-[0.98] transition-all duration-200 mt-2"
                    >
                        {loading ? 'Submitting Application...' : 'Submit Registration'}
                    </button>

                    <div className="text-center mt-6">
                        <button type="button" onClick={() => navigate('/login')} className="text-sm text-slate-400 hover:text-white flex items-center justify-center gap-2 mx-auto transition-colors group">
                            Already have an account? <span className="text-emerald-400 group-hover:underline">Login</span>
                        </button>
                    </div>
                </form>
            </motion.div>
        </div>
    );
}
