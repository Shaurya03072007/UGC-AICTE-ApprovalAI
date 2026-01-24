import { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { ShieldCheck, School, Lock } from 'lucide-react';

export default function Login() {
    const { login } = useAuth();
    const navigate = useNavigate();

    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');

    const handleLogin = async (e) => {
        e.preventDefault();
        const role = await login(email, password);
        if (role) {
            if (role === 'ADMIN') navigate('/admin');
            else if (role === 'AUTHORITY') navigate('/authority');
            else navigate('/dashboard');
        }
    };

    return (
        <div className="min-h-screen bg-midnight-950 flex items-center justify-center p-4 relative overflow-hidden font-sans">
            {/* Ambient Background */}
            <div className="absolute inset-0 pointer-events-none">
                <div className="absolute top-[-20%] right-[-10%] w-[600px] h-[600px] bg-accent-600/20 rounded-full blur-[100px] opacity-40"></div>
                <div className="absolute bottom-[-20%] left-[-10%] w-[600px] h-[600px] bg-emerald-600/10 rounded-full blur-[100px] opacity-40"></div>
                <div className="absolute inset-0 bg-[url('https://grainy-gradients.vercel.app/noise.svg')] opacity-20 brightness-100 contrast-150"></div>
            </div>

            <motion.div
                initial={{ opacity: 0, y: 30, scale: 0.95 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                transition={{ duration: 0.5, ease: "easeOut" }}
                className="glass-card p-10 w-full max-w-md relative z-10 border-white/10 shadow-2xl"
            >
                <div className="flex flex-col items-center mb-10">
                    <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-accent-500 to-accent-600 flex items-center justify-center shadow-lg shadow-accent-500/30 mb-6 shrink-0">
                        <ShieldCheck size={32} className="text-white" />
                    </div>
                    <h1 className="text-3xl font-display font-bold text-center text-white mb-2 tracking-tight">
                        Regulatory System
                    </h1>
                    <p className="text-slate-400 text-center text-sm font-medium tracking-wide uppercase">
                        Secure Governance Identity
                    </p>
                </div>

                <form onSubmit={handleLogin} className="space-y-6">
                    <div className="space-y-2">
                        <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider ml-1">Email Access</label>
                        <div className="relative group">
                            <input
                                type="text"
                                required
                                value={email}
                                onChange={(e) => setEmail(e.target.value)}
                                className="w-full bg-midnight-900/50 border border-white/10 rounded-xl px-4 py-3.5 text-white placeholder-slate-600 focus:ring-2 focus:ring-accent-500/50 focus:border-accent-500/50 outline-none transition-all group-hover:border-white/20"
                                placeholder="user@domain.edu"
                            />
                        </div>
                    </div>

                    <div className="space-y-2">
                        <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider ml-1">Secure Password</label>
                        <div className="relative group">
                            <input
                                type="password"
                                required
                                value={password}
                                onChange={(e) => setPassword(e.target.value)}
                                className="w-full bg-midnight-900/50 border border-white/10 rounded-xl px-4 py-3.5 text-white placeholder-slate-600 focus:ring-2 focus:ring-accent-500/50 focus:border-accent-500/50 outline-none transition-all group-hover:border-white/20"
                                placeholder="••••••••"
                            />
                        </div>
                    </div>

                    <button
                        type="submit"
                        className="w-full bg-gradient-to-r from-accent-600 to-accent-500 text-white font-bold py-4 rounded-xl hover:shadow-lg hover:shadow-accent-500/25 hover:scale-[1.02] active:scale-[0.98] transition-all duration-200 mt-4"
                    >
                        Authenticate to System
                    </button>

                    <div className="text-center mt-6 border-t border-white/5 pt-6">
                        <p className="text-xs text-slate-500 mb-3">Not registered yet?</p>
                        <button type="button" onClick={() => navigate('/register')} className="text-accent-glow text-sm font-medium hover:text-white transition-colors">
                            Apply for Institution Account
                        </button>
                    </div>
                </form>

                <div className="mt-8 text-center flex items-center justify-center gap-2 text-[10px] text-slate-600 font-mono uppercase tracking-widest opacity-60">
                    <Lock size={10} />
                    <span>256-Bit Encrypted Connection</span>
                </div>
            </motion.div>
        </div>
    );
}
